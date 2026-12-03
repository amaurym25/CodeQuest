"use client";
import { useEffect, useState } from "react";
import type { Path } from "@/content/types";
import { getProjectTracks, getProjectTrack } from "@/content/projects";
import { getLocalChoices, syncChoices, setProjectChoice, type ChoiceMap } from "@/lib/projects";
import { key, type ProgressMap } from "@/lib/progress";

/**
 * "Choose your project" picker + milestone map for a path page.
 * The choice is framing only: it never touches progress/XP/certificates
 * (those are per-path), and it can be changed at any time.
 */
export default function ProjectPicker({ path, progress }: { path: Path; progress: ProgressMap }) {
  const tracks = getProjectTracks(path.id);
  const [choices, setChoices] = useState<ChoiceMap>({});
  useEffect(() => {
    setChoices(getLocalChoices());
    syncChoices().then(setChoices).catch(() => {});
  }, []);
  if (tracks.length === 0) return null;
  const chosen = getProjectTrack(path.id, choices[path.id]);

  async function choose(projectId: string) {
    setChoices(await setProjectChoice(path.id, projectId));
  }

  const moduleDone = (moduleId: string) => {
    const mod = path.modules.find((m) => m.id === moduleId);
    if (!mod || mod.lessons.length === 0) return false;
    return mod.lessons.every((l) => progress[key(path.id, l.id)]?.completed);
  };
  const moduleStarted = (moduleId: string) => {
    const mod = path.modules.find((m) => m.id === moduleId);
    return Boolean(mod?.lessons.some((l) => progress[key(path.id, l.id)]?.completed));
  };

  return (
    <section style={{ marginTop: 24 }}>
      <h2 style={{ marginBottom: 4 }}>Choose your project</h2>
      <p className="muted" style={{ marginTop: 0, maxWidth: 760 }}>
        Every lesson and exercise in this path is the same whichever project you pick — the project is
        what you&apos;re building toward. Mini-project and capstone lessons show a brief for your
        chosen project, and the milestone map below tracks it module by module. You can switch at any
        time: progress, XP and certificates are per-path and are never affected.
      </p>
      <div className="grid">
        {tracks.map((t) => {
          const isChosen = chosen?.id === t.id;
          return (
            <div key={t.id} className="card" style={isChosen ? { borderColor: "var(--primary)", borderWidth: 2 } : undefined}>
              <div>
                <span className="tag">{t.difficulty}</span>
                {isChosen && <span className="tag company" style={{ marginLeft: 6 }}>Your project</span>}
              </div>
              <h3 style={{ margin: "8px 0 6px" }}>{t.name}</h3>
              <p style={{ margin: "0 0 8px" }}>{t.pitch}</p>
              <p className="muted" style={{ fontSize: 13 }}>
                <strong>What you&apos;ll ship:</strong> {t.deliverable}
              </p>
              <button
                type="button"
                className={isChosen ? "btn secondary" : "btn"}
                onClick={() => choose(t.id)}
                disabled={isChosen}
              >
                {isChosen ? "Selected" : chosen ? "Switch to this project" : "Build this project"}
              </button>
            </div>
          );
        })}
      </div>

      {chosen && (
        <div className="card" style={{ marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>Your project milestones — {chosen.name}</h3>
          <ol style={{ marginBottom: 0, paddingLeft: 20 }}>
            {chosen.milestones.map((ms) => {
              const mod = path.modules.find((m) => m.id === ms.moduleId);
              const done = moduleDone(ms.moduleId);
              const started = !done && moduleStarted(ms.moduleId);
              return (
                <li key={ms.moduleId} style={{ marginBottom: 8 }}>
                  <span aria-hidden="true" style={{ fontWeight: 700 }}>{done ? "✓ " : started ? "→ " : "○ "}</span>
                  <strong>{mod ? mod.title : ms.moduleId}</strong>
                  {done ? " — complete" : started ? " — in progress" : ""}:{" "}
                  <span className="muted">{ms.text}</span>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </section>
  );
}
