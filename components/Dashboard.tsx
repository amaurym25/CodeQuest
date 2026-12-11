"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PATHS, allLessons, TOTAL_LESSONS } from "@/lib/curriculum";
import { getLocalProgress, syncProgress, key, type ProgressMap } from "@/lib/progress";
import {
  getLocalQuizResults, syncQuizResults, getLocalPracticeSolves, syncPracticeSolves,
  getLocalActivity, syncActivity, computeXp, computeStats, type QuizMap, type PracticeMap,
} from "@/lib/gamification";
import { getLocalReviewState, syncReviewState, dueCount, newCount, DECK, type ReviewMap } from "@/lib/flashcards";
import { issueCertificate, listMyCertificates, type CertRecord } from "@/lib/certificates";
import { getLocalChoices, syncChoices, type ChoiceMap } from "@/lib/projects";
import { getProjectTrack } from "@/content/projects";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";
import { ProgressRing, BadgeGrid } from "./Badges";

export const PATH_ACCENTS: Record<string, string> = {
  "software-engineering": "#6c5ce7",
  "data-engineering": "#4a90d9",
  "machine-learning": "#e2703a",
  "devops": "#38b6c9",
  "mobile": "#ef6fb0",
  "aws": "#e07b39",
  "azure": "#5b8def",
  "cybersecurity": "#9d7bea",
  "ibm": "#8fa2f5",
  "google": "#2ec4a6",
  "meta": "#ef6fb0",
  "microsoft": "#38b6c9",
  "amazon": "#f2c14e",
  "apple": "#b565d8",
  "netflix": "#e05252",
  "nvidia": "#76b900",
  "spacex": "#5a4bd1",
  "java": "#e76f00",
  "python": "#4b8bbe",
  "javascript": "#e8c832",
  "cpp": "#00599c",
  "sql": "#2f9e6e",
};
const FALLBACK_ACCENTS = ["#6c5ce7", "#4a90d9", "#2ec4a6", "#9d7bea", "#ef6fb0"];
export const accentFor = (id: string, i = 0) => PATH_ACCENTS[id] ?? FALLBACK_ACCENTS[i % FALLBACK_ACCENTS.length];

export default function Dashboard() {
  const [progress, setProgress] = useState<ProgressMap>({});
  const [quiz, setQuiz] = useState<QuizMap>({});
  const [practice, setPractice] = useState<PracticeMap>({});
  const [activity, setActivity] = useState<string[]>([]);
  const [review, setReview] = useState<ReviewMap>({});
  const [reviewsGraded, setReviewsGraded] = useState(0);
  const [certs, setCerts] = useState<CertRecord[]>([]);
  const [choices, setChoices] = useState<ChoiceMap>({});
  const [displayName, setDisplayName] = useState("CodeQuest Learner");
  const [username, setUsername] = useState<string | null>(null);
  const [claiming, setClaiming] = useState<string | null>(null);

  useEffect(() => {
    setProgress(getLocalProgress());
    setQuiz(getLocalQuizResults());
    setPractice(getLocalPracticeSolves());
    setActivity(getLocalActivity());
    setReview(getLocalReviewState());
    setChoices(getLocalChoices());
    try { setReviewsGraded(Number(localStorage.getItem("codequest-review-count-v1") || 0) || 0); } catch { /* ignore */ }
    syncProgress().then(setProgress).catch(() => {});
    syncChoices().then(setChoices).catch(() => {});
    syncQuizResults().then(setQuiz).catch(() => {});
    syncPracticeSolves().then(setPractice).catch(() => {});
    syncActivity().then(setActivity).catch(() => {});
    syncReviewState().then(setReview).catch(() => {});
    listMyCertificates().then(setCerts).catch(() => {});
    const supabase = createClient();
    if (supabase) {
      supabase.auth.getUser().then(async ({ data }) => {
        const user = data?.user;
        if (!user) return;
        if (user.email) setDisplayName(user.email.split("@")[0]);
        const { data: prof } = await supabase
          .from("profiles")
          .select("display_name, username")
          .eq("id", user.id)
          .maybeSingle();
        if (prof?.display_name) setDisplayName(prof.display_name);
        if (prof?.username) setUsername(prof.username);
      }).catch(() => {});
    }
  }, []);

  const stats = computeStats(progress, quiz, practice, activity, reviewsGraded);
  const xp = computeXp(progress, quiz, practice);
  const due = dueCount(review);
  const fresh = newCount(review);

  const started = PATHS.map((p) => {
    const lessons = allLessons(p);
    const done = lessons.filter((l) => progress[key(p.id, l.id)]?.completed).length;
    return { path: p, lessons, done };
  }).filter((s) => s.done > 0 && s.done < s.lessons.length);

  const finished = PATHS.map((p) => {
    const lessons = allLessons(p);
    const done = lessons.filter((l) => progress[key(p.id, l.id)]?.completed).length;
    return { path: p, lessons, done };
  }).filter((s) => s.lessons.length > 0 && s.done === s.lessons.length);

  async function claim(pathId: string) {
    setClaiming(pathId);
    try {
      const track = getProjectTrack(pathId, choices[pathId]);
      const cert = await issueCertificate(pathId, displayName, track?.name);
      if (cert) setCerts((cs) => [...cs.filter((c) => c.pathId !== pathId), cert]);
    } finally {
      setClaiming(null);
    }
  }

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
          {p.kind === "language" && <span className="tag">Language course</span>}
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
      <section className="dash-head">
        <div>
          <div className="kicker">Your dashboard</div>
          <h1 style={{ marginTop: 6 }}>Keep going — you&apos;re building real skills</h1>
          <p className="muted" style={{ marginBottom: 0 }}>
            {stats.lessonsDone} of {TOTAL_LESSONS} lessons complete · {stats.quizzesPassed} quizzes passed ·{" "}
            {stats.practiceSolved} practice problems solved
            {username && <> · <Link href={`/u/${username}`}>Your public profile</Link></>}
            {" · "}<Link href="/settings">Settings</Link>
          </p>
        </div>
        <div className="stat-row">
          <div className="stat-card">
            <span className="stat-num">{xp}</span>
            <span className="stat-label">XP earned</span>
          </div>
          <div className="stat-card">
            <span className="stat-num">{stats.currentStreak} <span className="stat-flame">day{stats.currentStreak === 1 ? "" : "s"}</span></span>
            <span className="stat-label">Current streak{stats.longestStreak > stats.currentStreak ? ` · best ${stats.longestStreak}` : ""}</span>
          </div>
          <div className="stat-card">
            <span className="stat-num">{due + Math.min(fresh, 10)}</span>
            <span className="stat-label">Flashcards to review</span>
          </div>
        </div>
      </section>

      {started.length > 0 && (
        <>
          <h2>Continue where you left off</h2>
          <div>
            {started.map(({ path, lessons, done }) => {
              const next = lessons.find((l) => !progress[key(path.id, l.id)]?.completed);
              if (!next) return null;
              const track = getProjectTrack(path.id, choices[path.id]);
              return (
                <Link key={path.id} href={`/paths/${path.id}/lessons/${next.id}`} className="lesson-row continue-row">
                  <span>
                    <strong>{next.title}</strong>
                    <span className="muted" style={{ display: "block", fontSize: 13 }}>
                      {path.title} · {done}/{lessons.length} done · next up
                      {track && <> · Project: {track.name}</>}
                    </span>
                  </span>
                  <span className="btnlike">Continue →</span>
                </Link>
              );
            })}
          </div>
        </>
      )}

      <h2>Your paths</h2>
      <div className="ring-grid">
        {PATHS.map((p) => {
          const lessons = allLessons(p);
          const done = lessons.filter((l) => progress[key(p.id, l.id)]?.completed).length;
          return (
            <Link key={p.id} href={`/paths/${p.id}`} className="card ring-card">
              <ProgressRing done={done} total={lessons.length} />
              <div>
                <strong>{p.title}</strong>
                <span className="muted" style={{ display: "block", fontSize: 13 }}>
                  {done === lessons.length ? "Path complete — nice work!" : done === 0 ? "Not started yet" : `${lessons.length - done} lessons to go`}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="dash-cols">
        <section className="card">
          <h3 style={{ marginTop: 0 }}>Flashcard review</h3>
          <p className="muted">
            {due > 0
              ? `${due} card${due === 1 ? "" : "s"} are due for review today`
              : "Nothing due right now"}
            {fresh > 0 && ` · ${Math.min(fresh, 10)} new cards ready to learn`}.{" "}
            The deck has {DECK.length} cards built from your lessons.
          </p>
          <Link href="/review" className="btn" style={{ display: "inline-block" }}>
            {due + fresh > 0 ? "Start today's review" : "Browse the deck"}
          </Link>
        </section>

        <section className="card">
          <h3 style={{ marginTop: 0 }}>Certificates</h3>
          {finished.length === 0 && certs.length === 0 && (
            <p className="muted" style={{ marginBottom: 0 }}>
              Finish 100% of any path and your certificate of completion appears here — with a
              shareable verification link.
            </p>
          )}
          {finished.map(({ path }) => {
            const cert = certs.find((c) => c.pathId === path.id);
            return (
              <p key={path.id} style={{ margin: "8px 0" }}>
                <strong>{path.title}</strong>{" "}
                {cert ? (
                  <>— <Link href={`/certificates/${cert.id}`}>View certificate</Link>{cert.projectName && <span className="muted"> · Project: {cert.projectName}</span>}</>
                ) : (
                  <button className="btn small" onClick={() => claim(path.id)} disabled={claiming === path.id}>
                    {claiming === path.id ? "Issuing…" : "Claim certificate"}
                  </button>
                )}
              </p>
            );
          })}
          {certs.filter((c) => !finished.some((f) => f.path.id === c.pathId)).map((c) => (
            <p key={c.id} style={{ margin: "8px 0" }}>
              <Link href={`/certificates/${c.id}`}>Certificate · {c.pathId}</Link>
            </p>
          ))}
          {!supabaseConfigured && (
            <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>
              Local mode: certificates are saved in this browser only. Sign-in mode gives them a public verification link.
            </p>
          )}
        </section>
      </div>

      <h2>Badges</h2>
      <BadgeGrid stats={stats} />

      <h2>Language courses</h2>
      <p className="muted">Full courses that teach one language start to finish — Java, Python, JavaScript, C++, and SQL.</p>
      <div className="grid">{PATHS.filter((p) => p.kind === "language").map(card)}</div>
      <h2>Core paths</h2>
      <div className="grid">{PATHS.filter((p) => p.kind === "core").map(card)}</div>
      <h2>Cybersecurity</h2>
      <div className="grid">{PATHS.filter((p) => p.kind === "security").map(card)}</div>
      <h2>Company tracks — internship preparation</h2>
      <div className="grid">{PATHS.filter((p) => p.kind === "company").map(card)}</div>
    </div>
  );
}
