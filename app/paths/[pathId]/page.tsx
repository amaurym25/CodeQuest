"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { getPath } from "@/lib/curriculum";
import { getLocalProgress, syncProgress, key, type ProgressMap } from "@/lib/progress";
import ProjectPicker from "@/components/ProjectPicker";

export default function PathPage({ params }: { params: Promise<{ pathId: string }> }) {
  const { pathId } = use(params);
  const path = getPath(pathId);
  const [progress, setProgress] = useState<ProgressMap>({});
  useEffect(() => {
    setProgress(getLocalProgress());
    syncProgress().then(setProgress).catch(() => {});
  }, []);
  if (!path) return <p>Path not found.</p>;
  const total = path.modules.reduce((n, m) => n + m.lessons.length, 0);
  const done = path.modules.flatMap((m) => m.lessons).filter((l) => progress[key(path.id, l.id)]?.completed).length;

  return (
    <div>
      <p className="muted"><Link href="/">← All paths</Link></p>
      <h1>{path.title}</h1>
      <p style={{ maxWidth: 760 }}>{path.description}</p>
      <p className="muted">{done}/{total} lessons complete</p>
      <div className="progress-outer" style={{ maxWidth: 480 }}>
        <div className="progress-inner" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
      </div>

      <ProjectPicker path={path} progress={progress} />

      <div className="card" style={{ marginTop: 20 }}>
        <h3 style={{ marginTop: 0 }}>How this path connects (concept map)</h3>
        <p className="muted" style={{ marginTop: 0 }}>
          Each module feeds the next; the capstone assembles all of them. You are never putting pieces
          together blindly — every lesson page shows exactly what it builds on and what it unlocks.
        </p>
        <ol style={{ marginBottom: 0 }}>
          {path.modules.map((m, i) => (
            <li key={m.id} style={{ marginBottom: 6 }}>
              <strong>{m.title}</strong>
              {i < path.modules.length - 1 ? " →" : " →"} <span className="muted">{m.summary}</span>
            </li>
          ))}
          <li><strong>Capstone: {path.capstoneTitle}</strong> — <span className="muted">{path.capstoneDescription}</span></li>
        </ol>
      </div>

      {path.modules.map((mod) => (
        <section key={mod.id}>
          <h2>{mod.title}</h2>
          <p className="muted">{mod.summary}</p>
          {mod.lessons.map((lesson) => {
            const isDone = progress[key(path.id, lesson.id)]?.completed;
            return (
              <Link key={lesson.id} href={`/paths/${path.id}/lessons/${lesson.id}`} className="lesson-row">
                <span>
                  {lesson.title}
                  {lesson.isCapstone && <span className="tag company" style={{ marginLeft: 8 }}>Capstone</span>}
                  {lesson.isProject && !lesson.isCapstone && <span className="tag" style={{ marginLeft: 8 }}>Mini project</span>}
                  <span className="muted" style={{ display: "block", fontSize: 13 }}>{lesson.summary}</span>
                </span>
                <span className={isDone ? "done-badge" : "todo-badge"}>{isDone ? "✓ Complete" : `${lesson.minutes} min`}</span>
              </Link>
            );
          })}
        </section>
      ))}
    </div>
  );
}
