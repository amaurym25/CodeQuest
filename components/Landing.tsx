import Link from "next/link";
import type { CSSProperties } from "react";
import { PATHS, allLessons, TOTAL_LESSONS } from "@/lib/curriculum";
import practice from "@/content/practice.json";
import { accentFor } from "./Dashboard";

function Sparkle({ size, color, style }: { size: number; color: string; style: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} style={style} aria-hidden="true">
      <path d="M12 1.8l2.4 7.1 7.1 2.4-7.1 2.4L12 20.8l-2.4-7.1-7.1-2.4 7.1-2.4L12 1.8z" />
    </svg>
  );
}

const HOW_IT_WORKS = [
  {
    title: "Learn path by path",
    body: "Structured paths take you from your first line of code to a capstone project — and every lesson shows what it builds on and what it unlocks, so you're never putting pieces together blindly.",
    accent: "#6c5ce7",
  },
  {
    title: "Checked instantly",
    body: "Every exercise is graded by real automated tests the moment you submit. Quizzes at the end of lessons check the ideas, not just the code.",
    accent: "#4a90d9",
  },
  {
    title: "A tutor that hints, never tells",
    body: "Stuck? The built-in tutor knows the lesson and your code — and it only gives hints and guiding questions. You always write the solution yourself.",
    accent: "#ef6fb0",
  },
  {
    title: "Practice like it's the interview",
    body: "A LeetCode-style arena with problems tagged by topic and company, plus spaced-repetition flashcards that keep old lessons fresh.",
    accent: "#2ec4a6",
  },
];

export default function Landing() {
  return (
    <div>
      <section className="hero landing-hero">
        <div className="hero-stars" aria-hidden="true">
          <Sparkle size={22} color="#6c5ce7" style={{ top: 16, right: "10%", opacity: .65 }} />
          <Sparkle size={14} color="#ef6fb0" style={{ top: 74, right: "26%", opacity: .55 }} />
          <Sparkle size={12} color="#4a90d9" style={{ top: 10, right: "42%", opacity: .5 }} />
          <Sparkle size={16} color="#9d7bea" style={{ bottom: 14, right: "6%", opacity: .45 }} />
          <Sparkle size={10} color="#2ec4a6" style={{ bottom: 26, right: "34%", opacity: .5 }} />
        </div>
        <div className="kicker">Learn by building</div>
        <h1>CodeQuest</h1>
        <p style={{ fontSize: 19, maxWidth: 720 }}>
          Learn to code the way working engineers learn: one connected lesson at a time, with every
          exercise checked by real tests. Full language courses in Java, Python, JavaScript, C++, and SQL;
          software engineering, data engineering, and cybersecurity from scratch — plus full tracks based
          on the systems at IBM, Google, Meta, Microsoft, and SpaceX.
        </p>
        <div className="landing-cta">
          <Link href="/signup" className="btnlike big">Start free — create your account</Link>
          <Link href="/basics" className="btnlike secondary">New to coding? Start with the Basics</Link>
        </div>
        <div className="landing-stats">
          <span><strong>{PATHS.length}</strong> paths</span>
          <span><strong>{TOTAL_LESSONS}</strong> lessons</span>
          <span><strong>{(practice as unknown[]).length}</strong> practice problems</span>
          <span><strong>Free</strong> to learn</span>
        </div>
      </section>

      <h2>How it works</h2>
      <div className="grid">
        {HOW_IT_WORKS.map((s) => (
          <div key={s.title} className="card path-card" style={{ borderTop: `7px solid ${s.accent}` }}>
            <h3 style={{ marginTop: 0 }}>{s.title}</h3>
            <p className="muted" style={{ marginBottom: 0 }}>{s.body}</p>
          </div>
        ))}
      </div>

      <h2>Language courses</h2>
      <p className="muted">Just want to learn a language? Each course teaches one language start to finish — syntax, data structures, OOP, and a capstone program.</p>
      <div className="grid">
        {PATHS.filter((p) => p.kind === "language").map((p, i) => (
          <Link key={p.id} href={`/paths/${p.id}`} className="card path-card" style={{ borderTop: `7px solid ${accentFor(p.id, i)}` }}>
            <div>
              <span className="tag">Language course</span>
              <span className="tag">{allLessons(p).length} lessons</span>
            </div>
            <h3>{p.title}</h3>
            <p className="muted">{p.tagline}</p>
            <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>Capstone: {p.capstoneTitle}</p>
          </Link>
        ))}
      </div>

      <h2>Pick your path</h2>
      <p className="muted">Every path ends in a capstone you can show an interviewer — and a certificate when you finish.</p>
      <div className="grid">
        {PATHS.filter((p) => p.kind !== "language").map((p, i) => (
          <Link key={p.id} href={`/paths/${p.id}`} className="card path-card" style={{ borderTop: `7px solid ${accentFor(p.id, i)}` }}>
            <div>
              {p.kind === "company" && <span className="tag company">{p.company} track</span>}
              {p.kind === "security" && <span className="tag company">Security</span>}
              {p.kind === "core" && <span className="tag">Core path</span>}
              {p.kind === "language" && <span className="tag">Language course</span>}
              <span className="tag">{allLessons(p).length} lessons</span>
            </div>
            <h3>{p.title}</h3>
            <p className="muted">{p.tagline}</p>
            <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>Capstone: {p.capstoneTitle}</p>
          </Link>
        ))}
      </div>

      <section className="card landing-bottom">
        <h2 style={{ marginTop: 0 }}>Your progress, streaks, and certificates — saved</h2>
        <p className="muted" style={{ maxWidth: 640 }}>
          Create a free account and your progress syncs across devices: daily streaks, XP, badges,
          flashcard reviews, and a verifiable certificate for every path you complete.
        </p>
        <Link href="/signup" className="btnlike big">Sign up free</Link>{" "}
        <Link href="/login" className="btnlike secondary">I already have an account</Link>
      </section>
    </div>
  );
}
