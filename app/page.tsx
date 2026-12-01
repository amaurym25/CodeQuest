"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PATHS, allLessons } from "@/lib/curriculum";
import { getLocalProgress, syncProgress, key, type ProgressMap } from "@/lib/progress";

export default function Home() {
  const [progress, setProgress] = useState<ProgressMap>({});
  useEffect(() => {
    setProgress(getLocalProgress());
    syncProgress().then(setProgress).catch(() => {});
  }, []);

  const core = PATHS.filter((p) => p.kind === "core");
  const security = PATHS.filter((p) => p.kind === "security");
  const companies = PATHS.filter((p) => p.kind === "company");

  const card = (p: (typeof PATHS)[number]) => {
    const lessons = allLessons(p);
    const done = lessons.filter((l) => progress[key(p.id, l.id)]?.completed).length;
    return (
      <Link key={p.id} href={`/paths/${p.id}`} className="card path-card">
        <div>
          {p.kind === "company" && <span className="tag company">{p.company} track</span>}
          {p.kind === "security" && <span className="tag company">Security</span>}
          {p.kind === "core" && <span className="tag">Core path</span>}
          <span className="tag">{lessons.length} lessons</span>
        </div>
        <h3>{p.title}</h3>
        <p className="muted">{p.tagline}</p>
        <div className="progress-outer" aria-label={`${done} of ${lessons.length} lessons complete`}>
          <div className="progress-inner" style={{ width: `${lessons.length ? (done / lessons.length) * 100 : 0}%` }} />
        </div>
        <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>
          {done}/{lessons.length} complete · Capstone: {p.capstoneTitle}
        </p>
      </Link>
    );
  };

  return (
    <div>
      <section className="hero">
        <div className="kicker">Learn by building</div>
        <h1>CodeQuest</h1>
        <p style={{ fontSize: 18, maxWidth: 720 }}>
          An Odin-Project-style platform that teaches software engineering, data engineering, and
          cybersecurity from scratch — plus full tracks re-based on the systems at IBM, Google, Meta,
          Microsoft, and SpaceX. Every lesson connects to the ones around it, every exercise is checked
          by real automated tests, and mini projects stack into a capstone you can show an interviewer.
        </p>
        <p className="muted">New to all of this? Start with the <Link href="/basics">Basics tab</Link> — every topic explained in plain, simple terms.</p>
      </section>

      <h2>Core paths</h2>
      <div className="grid">{core.map(card)}</div>

      <h2>Cybersecurity</h2>
      <div className="grid">{security.map(card)}</div>

      <h2>Company tracks — internship preparation</h2>
      <p className="muted">The same full arc, taught through each company&apos;s real systems and interview style.</p>
      <div className="grid">{companies.map(card)}</div>

      <h2>Keep sharpening</h2>
      <div className="grid">
        <Link href="/practice" className="card path-card">
          <h3>Practice Arena</h3>
          <p className="muted">LeetCode-style problems tagged by topic and company, checked by automated tests, each with help links and the hints-only tutor.</p>
        </Link>
        <Link href="/lab" className="card path-card">
          <h3>Code Lab</h3>
          <p className="muted">A free-form compiler/runner for JavaScript, Python, and SQL, a step-through debugger trace for Python, and per-language saved snippets.</p>
        </Link>
        <Link href="/resources" className="card path-card">
          <h3>Resources</h3>
          <p className="muted">Official docs, tutorials, and references for every topic taught — organized per path.</p>
        </Link>
      </div>
    </div>
  );
}
