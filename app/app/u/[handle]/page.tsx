"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { PATHS, allLessons } from "@/lib/curriculum";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";
import {
  computeXp, computeStats, type QuizMap, type PracticeMap, type ProgressLike,
} from "@/lib/gamification";
import { BadgeGrid, ProgressRing } from "@/components/Badges";
import { getProjectTrack } from "@/content/projects";

interface ProfileRow {
  id: string;
  display_name: string | null;
  username: string | null;
  profile_public: boolean;
}

type ViewState =
  | { kind: "loading" }
  | { kind: "unconfigured" }
  | { kind: "notfound" }
  | { kind: "private" }
  | { kind: "ready"; profile: ProfileRow; progress: ProgressLike; quiz: QuizMap; practice: PracticeMap; days: string[]; choices: Record<string, string> };

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function PublicProfilePage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = use(params);
  const [view, setView] = useState<ViewState>({ kind: "loading" });

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) { setView({ kind: "unconfigured" }); return; }
    (async () => {
      const h = decodeURIComponent(handle).trim().toLowerCase();
      let query = supabase.from("profiles").select("id, display_name, username, profile_public");
      query = UUID_RE.test(h) ? query.eq("id", h) : query.ilike("username", h);
      const { data: prof } = await query.maybeSingle();
      if (!prof) { setView({ kind: "notfound" }); return; }
      const profile = prof as ProfileRow;
      const { data: userData } = await supabase.auth.getUser();
      const isOwner = userData?.user?.id === profile.id;
      if (!profile.profile_public && !isOwner) { setView({ kind: "private" }); return; }

      const [prog, quizRows, practiceRows, dayRows, choiceRows] = await Promise.all([
        supabase.from("lesson_progress").select("path_id, lesson_id, completed").eq("user_id", profile.id),
        supabase.from("quiz_results").select("path_id, lesson_id, passed, best_score, attempts").eq("user_id", profile.id),
        supabase.from("practice_solves").select("problem_id, solved_at").eq("user_id", profile.id),
        supabase.from("activity_days").select("day").eq("user_id", profile.id),
        supabase.from("project_choices").select("path_id, project_id").eq("user_id", profile.id),
      ]);
      const progress: ProgressLike = {};
      for (const r of prog.data ?? []) {
        if (r.completed) progress[`${r.path_id}/${r.lesson_id}`] = { completed: true };
      }
      const quiz: QuizMap = {};
      for (const r of quizRows.data ?? []) {
        quiz[`${r.path_id}/${r.lesson_id}`] = {
          passed: Boolean(r.passed), bestScore: r.best_score ?? 0, attempts: r.attempts ?? 0,
        };
      }
      const practice: PracticeMap = {};
      for (const r of practiceRows.data ?? []) practice[r.problem_id] = r.solved_at;
      const days = (dayRows.data ?? []).map((r) => String(r.day));
      const choices: Record<string, string> = {};
      for (const r of choiceRows.data ?? []) choices[r.path_id] = r.project_id;
      setView({ kind: "ready", profile, progress, quiz, practice, days, choices });
    })().catch(() => setView({ kind: "notfound" }));
  }, [handle]);

  if (view.kind === "loading") return <p className="muted" style={{ marginTop: 40 }}>Loading profile…</p>;
  if (view.kind === "unconfigured") {
    return (
      <div>
        <h1>Profiles need accounts</h1>
        <p className="muted">This deployment runs in local mode, so public profiles aren&apos;t available. See DEPLOY.md to enable accounts.</p>
      </div>
    );
  }
  if (view.kind === "notfound") {
    return (
      <div>
        <h1>Profile not found</h1>
        <p className="muted">No CodeQuest learner goes by that link.</p>
        <p><Link href="/">← Back to CodeQuest</Link></p>
      </div>
    );
  }
  if (view.kind === "private") {
    return (
      <div>
        <h1>This profile is private</h1>
        <p className="muted">The owner hasn&apos;t made their CodeQuest profile public.</p>
        <p><Link href="/">← Back to CodeQuest</Link></p>
      </div>
    );
  }

  const { profile, progress, quiz, practice, days, choices } = view;
  const stats = computeStats(progress, quiz, practice, days, 0);
  const xp = computeXp(progress, quiz, practice);
  const name = profile.display_name || profile.username || "CodeQuest Learner";
  const projectsDone = PATHS.flatMap((p) =>
    allLessons(p)
      .filter((l) => (l.isProject || l.isCapstone) && progress[`${p.id}/${l.id}`]?.completed)
      .map((l) => ({ path: p, lesson: l }))
  );

  return (
    <div>
      <section className="dash-head">
        <div>
          <div className="kicker">CodeQuest learner</div>
          <h1 style={{ marginTop: 6 }}>{name}</h1>
          <p className="muted" style={{ marginBottom: 0 }}>
            {stats.lessonsDone} lessons complete · {stats.quizzesPassed} quizzes passed ·{" "}
            {stats.practiceSolved} practice problems solved · longest streak {stats.longestStreak} days
          </p>
        </div>
        <div className="stat-row">
          <div className="stat-card">
            <span className="stat-num">{xp}</span>
            <span className="stat-label">XP earned</span>
          </div>
          <div className="stat-card">
            <span className="stat-num">{stats.pathsCompleted.length}</span>
            <span className="stat-label">Paths completed</span>
          </div>
        </div>
      </section>

      <h2>Paths</h2>
      <div className="ring-grid">
        {PATHS.map((p) => {
          const lessons = allLessons(p);
          const done = lessons.filter((l) => progress[`${p.id}/${l.id}`]?.completed).length;
          if (done === 0) return null;
          const track = getProjectTrack(p.id, choices[p.id]);
          return (
            <div key={p.id} className="card ring-card">
              <ProgressRing done={done} total={lessons.length} />
              <div>
                <strong>{p.title}</strong>
                <span className="muted" style={{ display: "block", fontSize: 13 }}>
                  {done === lessons.length ? "Completed" : `${done} of ${lessons.length} lessons`}
                  {track && <><br />Project: {track.name}</>}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <h2>Projects &amp; capstones finished</h2>
      {projectsDone.length === 0 ? (
        <p className="muted">No projects finished yet — they&apos;ll show up here as they&apos;re completed.</p>
      ) : (
        <div>
          {projectsDone.map(({ path, lesson }) => (
            <div key={`${path.id}/${lesson.id}`} className="lesson-row">
              <span>
                <strong>{lesson.title}</strong>
                <span className="muted" style={{ display: "block", fontSize: 13 }}>{path.title}</span>
              </span>
              <span className={`tag ${lesson.isCapstone ? "company" : ""}`}>{lesson.isCapstone ? "Capstone" : "Mini project"}</span>
            </div>
          ))}
        </div>
      )}

      <h2>Badges</h2>
      <BadgeGrid stats={stats} />
      <p className="muted" style={{ fontSize: 13 }}>
        Note: the “Review Regular” badge is tracked on the learner&apos;s own device and may not show here.
      </p>
    </div>
  );
}
