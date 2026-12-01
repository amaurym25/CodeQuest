"use client";
import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { PATHS, allLessons } from "@/lib/curriculum";
import { getLocalProgress, syncProgress, key, type ProgressMap } from "@/lib/progress";

/** Cosmic pastel accent per path — used as a chunky top border + tinted chip. */
const PATH_ACCENTS: Record<string, string> = {
  "software-engineering": "#6c5ce7", // violet
  "data-engineering": "#4a90d9",     // cosmic blue
  "cybersecurity": "#9d7bea",        // lavender
  "ibm": "#8fa2f5",                  // periwinkle
  "google": "#2ec4a6",               // teal mint
  "meta": "#ef6fb0",                 // nebula pink
  "microsoft": "#38b6c9",           // teal
  "spacex": "#5a4bd1",               // indigo
};
const FALLBACK_ACCENTS = ["#6c5ce7", "#4a90d9", "#2ec4a6", "#9d7bea", "#ef6fb0"];

/** Tiny four-point star used as hero decoration. */
function Sparkle({ size, color, style }: { size: number; color: string; style: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} style={style} aria-hidden="true">
      <path d="M12 1.8l2.4 7.1 7.1 2.4-7.1 2.4L12 20.8l-2.4-7.1-7.1-2.4 7.1-2.4L12 1.8z" />
    </svg>
  );
}
function accentFor(id: string, i = 0): string {
  return PATH_ACCENTS[id] ?? FALLBACK_ACCENTS[i % FALLBACK_ACCENTS.length];
}

export default function Home() {
  const [progress, setProgress] = useState<ProgressMap>({});
  useEffect(() => {
    setProgress(getLocalProgress());
    syncProgress().then(setProgress).catch(() => {});
  }, []);

  const core = PATHS.filter((p) => p.kind === "core");
  const security = PATHS.filter((p) => p.kind === "security");
  const companies = PATHS.filter((p) => p.kind === "company");

  const card = (p: (typeof PATHS)[number], i = 0) => {
    const lessons = allLessons(p);
    const done = lessons.filter((l) => progress[key(p.id, l.id)]?.completed).length;
    const accent = accentFor(p.id, i);
    return (
      <Link key={p.id} href={`/paths/${p.id}`} className="card path-card" style={{ borderTop: `7px solid ${accent}` }}>
        <div>
          {p.kind === "company" && <span className="tag company">{p.company} track</span>}
          {p.kind === "security" && <span className="tag company">Security</span>}
          {p.kind === "core" && <span className="tag">Core path</span>}
          <span className="tag" style={{ background: `${accent}26`, borderColor: `${accent}66`, color: "var(--text)" }}>{lessons.length} lessons</span>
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
        <div className="hero-stars" aria-hidden="true">
          <Sparkle size={22} color="#6c5ce7" style={{ top: 16, right: "10%", opacity: .65 }} />
          <Sparkle size={14} color="#ef6fb0" style={{ top: 74, right: "26%", opacity: .55 }} />
          <Sparkle size={12} color="#4a90d9" style={{ top: 10, right: "42%", opacity: .5 }} />
          <Sparkle size={16} color="#9d7bea" style={{ bottom: 14, right: "6%", opacity: .45 }} />
          <Sparkle size={10} color="#2ec4a6" style={{ bottom: 26, right: "34%", opacity: .5 }} />
        </div>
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
        <Link href="/practice" className="card path-card" style={{ borderTop: "7px solid #2ec4a6" }}>
          <h3>Practice Arena</h3>
          <p className="muted">LeetCode-style problems tagged by topic and company, checked by automated tests, each with help links and the hints-only tutor.</p>
        </Link>
        <Link href="/lab" className="card path-card" style={{ borderTop: "7px solid #4a90d9" }}>
          <h3>Code Lab</h3>
          <p className="muted">A free-form compiler/runner for JavaScript, Python, and SQL, a step-through debugger trace for Python, and per-language saved snippets.</p>
        </Link>
        <Link href="/resources" className="card path-card" style={{ borderTop: "7px solid #9d7bea" }}>
          <h3>Resources</h3>
          <p className="muted">Official docs, tutorials, and references for every topic taught — organized per path.</p>
        </Link>
      </div>
    </div>
  );
}
