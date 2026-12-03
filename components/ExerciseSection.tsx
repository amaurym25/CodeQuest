"use client";
import { useEffect, useRef, useState } from "react";
import type { CodeLanguage, Lesson } from "@/content/types";
import {
  LANGUAGE_LABEL,
  exerciseFor,
  getPreferredLanguage,
  originalLanguage,
  setPreferredLanguage,
  switchableLanguages,
} from "@/lib/languages";
import CodeChecker from "./CodeChecker";
import Markdown from "./Markdown";
import TutorPanel from "./TutorPanel";

const BUFFER_KEY = "codequest-lesson-code-v1";

type BufferMap = Record<string, Partial<Record<CodeLanguage, string>>>;

function loadBuffers(): BufferMap {
  try {
    return JSON.parse(localStorage.getItem(BUFFER_KEY) || "{}") as BufferMap;
  } catch {
    return {};
  }
}

function saveBuffer(pathId: string, lessonId: string, lang: CodeLanguage, code: string) {
  try {
    const all = loadBuffers();
    const k = `${pathId}/${lessonId}`;
    all[k] = { ...(all[k] ?? {}), [lang]: code };
    localStorage.setItem(BUFFER_KEY, JSON.stringify(all));
  } catch { /* storage unavailable */ }
}

/**
 * The lesson's reading + exercise experience. Owns the coding-language
 * picker: when a lesson offers more than one language, switching swaps the
 * body's translated code examples, the exercise starter, and the checker
 * language. Each language keeps its own code buffer (in state and in
 * localStorage), so switching never wipes work in the other language.
 * Passing the exercise in ANY language completes the same lesson — progress
 * is keyed by lesson, not language, so XP is awarded exactly once.
 */
export default function ExerciseSection({ lesson, pathId }: { lesson: Lesson; pathId: string }) {
  const langs = switchableLanguages(lesson);
  const orig = originalLanguage(lesson);
  const defaultLang: CodeLanguage = orig === "python" || orig === "javascript" ? orig : "python";
  const [lang, setLang] = useState<CodeLanguage>(defaultLang);
  const [buffers, setBuffers] = useState<Partial<Record<CodeLanguage, string>>>({});
  const codeRef = useRef("");
  codeRef.current = buffers[lang] ?? exerciseFor(lesson, lang).exercise.starterCode;

  // On mount, restore the learner's preferred language (if this lesson
  // offers it) and any saved per-language buffers for this lesson.
  useEffect(() => {
    const pref = getPreferredLanguage();
    if (pref && langs.includes(pref)) setLang(pref);
    const saved = loadBuffers()[`${pathId}/${lesson.id}`];
    if (saved) setBuffers(saved);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!lesson.exercise) return null;

  const { language, exercise } = exerciseFor(lesson, lang);
  const code = buffers[lang] ?? exercise.starterCode;

  function choose(next: CodeLanguage) {
    setLang(next);
    setPreferredLanguage(next);
  }

  function handleCode(v: string) {
    setBuffers((b) => ({ ...b, [lang]: v }));
    saveBuffer(pathId, lesson.id, lang, v);
  }

  const fenceOverrides =
    lang !== defaultLang && lesson.bodyVariants?.[lang]
      ? Object.fromEntries(
          Object.entries(lesson.bodyVariants[lang]!.fences).map(([k, v]) => [Number(k), v])
        )
      : undefined;

  return (
    <div>
      {langs.length > 1 && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", margin: "14px 0 4px" }}>
          <span className="muted" style={{ fontSize: 14 }}>Code examples &amp; exercise in:</span>
          {langs.map((l) => (
            <button
              key={l}
              type="button"
              className={`btn ${lang === l ? "" : "secondary"} small`}
              onClick={() => choose(l)}
            >
              {LANGUAGE_LABEL[l]}
            </button>
          ))}
        </div>
      )}
      <Markdown
        text={lesson.body}
        fenceOverrides={fenceOverrides}
        variantLang={lang !== defaultLang ? lang : undefined}
      />
      <h2>Your turn: build it</h2>
      <CodeChecker
        key={language}
        language={language}
        exercise={exercise}
        pathId={pathId}
        lessonId={lesson.id}
        code={code}
        onCodeChange={handleCode}
      />
      <TutorPanel
        lessonTitle={lesson.title}
        objectives={lesson.objectives}
        summary={lesson.summary}
        getCode={() => codeRef.current}
      />
    </div>
  );
}
