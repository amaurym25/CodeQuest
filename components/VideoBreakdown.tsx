"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Lesson, Path } from "@/content/types";
import { lessonTitleById } from "@/lib/curriculum";
import { buildVideoScript, estimatedSeconds } from "@/lib/videoScript";

/**
 * "Watch the breakdown" player: a narrated slideshow generated from the
 * lesson's own data (see lib/videoScript.ts). Narration uses the
 * browser's speechSynthesis when available; when it's unavailable or
 * muted, scenes auto-advance on an estimated reading-time timer.
 * Nothing is recorded or uploaded — it's the learner's own browser
 * voice, live. Speech is always cancelled on pause, navigation, and
 * unmount so it never talks over the learner.
 */
export default function VideoBreakdown({ lesson, path }: { lesson: Lesson; path: Path }) {
  const scenes = useMemo(
    () => buildVideoScript(lesson, path, (id) => lessonTitleById(id)),
    [lesson, path]
  );
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ttsOk = typeof window !== "undefined" && "speechSynthesis" in window;
  const scene = scenes[idx];
  const isLast = idx >= scenes.length - 1;

  const stopAll = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const advance = useCallback(() => {
    setIdx((i) => {
      if (i >= scenes.length - 1) {
        setPlaying(false);
        return i;
      }
      return i + 1;
    });
  }, [scenes.length]);

  // Drive the current scene while playing: narrate it, or time it.
  useEffect(() => {
    if (!playing) return;
    let cancelled = false;
    if (soundOn && ttsOk) {
      const utterance = new SpeechSynthesisUtterance(scene.text);
      utterance.rate = 1.02;
      utterance.onend = () => {
        if (!cancelled) advance();
      };
      utterance.onerror = () => {
        if (!cancelled) {
          timerRef.current = setTimeout(advance, estimatedSeconds(scene) * 1000);
        }
      };
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } else {
      timerRef.current = setTimeout(advance, estimatedSeconds(scene) * 1000);
    }
    return () => {
      cancelled = true;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [playing, idx, soundOn, ttsOk, scene, advance]);

  // Never leave speech running after leaving the page.
  useEffect(() => stopAll, [stopAll]);

  const togglePlay = () => {
    if (playing) {
      stopAll();
      setPlaying(false);
    } else {
      if (isLast) setIdx(0);
      setPlaying(true);
    }
  };

  const goTo = (next: number) => {
    setIdx(Math.max(0, Math.min(scenes.length - 1, next)));
  };

  return (
    <div className="card video-card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
        <strong>Watch the breakdown</strong>
        <span className="muted" style={{ fontSize: 13 }}>
          A {scenes.length}-scene narrated tour of this lesson{ttsOk ? ", voiced by your browser" : ""}.
        </span>
      </div>

      <div className="video-stage">
        <div className="kicker" style={{ color: "var(--accent-soft)" }}>{scene.label}</div>
        <p className="video-caption">{scene.text}</p>
        {scene.code && (
          <pre className="video-code"><code>{scene.code}</code></pre>
        )}
      </div>

      <div className="video-progress" aria-hidden="true">
        <div className="video-progress-fill" style={{ width: `${((idx + 1) / scenes.length) * 100}%` }} />
      </div>

      <div className="video-controls">
        <button type="button" className="btn secondary small" onClick={() => goTo(idx - 1)} disabled={idx === 0}>
          ← Prev
        </button>
        <button type="button" className="btn small" onClick={togglePlay}>
          {playing ? "❚❚ Pause" : isLast ? "↻ Replay" : "▶ Play"}
        </button>
        <button type="button" className="btn secondary small" onClick={() => goTo(idx + 1)} disabled={isLast}>
          Next →
        </button>
        <button
          type="button"
          className="btn secondary small"
          onClick={() => setSoundOn((s) => !s)}
          aria-pressed={soundOn}
          title={ttsOk ? "Toggle narration" : "Narration isn't available in this browser — scenes advance on a reading timer"}
        >
          {soundOn ? "Narration: on" : "Narration: off"}
        </button>
        <span className="muted" style={{ fontSize: 13 }}>
          Scene {idx + 1} of {scenes.length}
        </span>
      </div>
      {!ttsOk && (
        <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>
          This browser has no speech narration, so scenes advance on a reading timer instead.
        </p>
      )}
    </div>
  );
}
