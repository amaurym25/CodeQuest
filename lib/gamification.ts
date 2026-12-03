import { createClient } from "./supabase/client";
import { PATHS, allLessons } from "./curriculum";

/**
 * Gamification layer: activity days (streaks), quiz results, practice
 * solves, XP, and badges. Mirrors lib/progress.ts: everything works in
 * localStorage-only mode, and syncs to Supabase when signed in.
 * XP is *derived* from progress/quiz/practice state (never stored), so
 * local and synced views always agree.
 */

const ACTIVITY_KEY = "codequest-activity-v1";
const QUIZ_KEY = "codequest-quiz-v1";
const PRACTICE_KEY = "codequest-practice-v1";

/* ------------------------------------------------------------------ dates */

export function todayStr(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function shiftDay(dayStr: string, delta: number): string {
  const d = new Date(dayStr + "T12:00:00");
  d.setDate(d.getDate() + delta);
  return todayStr(d);
}

/* --------------------------------------------------------------- activity */

export function getLocalActivity(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(ACTIVITY_KEY) || "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function setLocalActivity(days: string[]) {
  try {
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify([...new Set(days)].sort()));
  } catch { /* storage unavailable */ }
}

/** Record "the learner did something today" (lesson, quiz, solve, review). */
export async function recordActivity(): Promise<void> {
  const today = todayStr();
  const days = getLocalActivity();
  if (!days.includes(today)) {
    days.push(today);
    setLocalActivity(days);
  }
  const supabase = createClient();
  if (!supabase) return;
  const { data } = await supabase.auth.getUser();
  const user = data?.user;
  if (!user) return;
  await supabase
    .from("activity_days")
    .upsert({ user_id: user.id, day: today }, { onConflict: "user_id,day" });
}

export async function syncActivity(): Promise<string[]> {
  const local = getLocalActivity();
  const supabase = createClient();
  if (!supabase) return local;
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) return local;
  const { data, error } = await supabase
    .from("activity_days")
    .select("day")
    .eq("user_id", user.id);
  if (error || !data) return local;
  const remote = data.map((r) => String(r.day));
  const merged = [...new Set([...local, ...remote])].sort();
  for (const day of merged) {
    if (!remote.includes(day)) {
      await supabase
        .from("activity_days")
        .upsert({ user_id: user.id, day }, { onConflict: "user_id,day" });
    }
  }
  setLocalActivity(merged);
  return merged;
}

/** Current streak: consecutive active days ending today or yesterday. */
export function currentStreak(days: string[]): number {
  const set = new Set(days);
  let cursor = todayStr();
  if (!set.has(cursor)) {
    cursor = shiftDay(cursor, -1);
    if (!set.has(cursor)) return 0;
  }
  let n = 0;
  while (set.has(cursor)) {
    n++;
    cursor = shiftDay(cursor, -1);
  }
  return n;
}

export function longestStreak(days: string[]): number {
  const sorted = [...new Set(days)].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of sorted) {
    run = prev !== null && shiftDay(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

/* ------------------------------------------------------------------ quiz */

export interface QuizResult {
  passed: boolean;
  bestScore: number;
  passedAt?: string;
  attempts: number;
}

export type QuizMap = Record<string, QuizResult>;

export function quizKey(pathId: string, lessonId: string) {
  return `${pathId}/${lessonId}`;
}

export function getLocalQuizResults(): QuizMap {
  try {
    return JSON.parse(localStorage.getItem(QUIZ_KEY) || "{}") as QuizMap;
  } catch {
    return {};
  }
}

function setLocalQuizResults(map: QuizMap) {
  try {
    localStorage.setItem(QUIZ_KEY, JSON.stringify(map));
  } catch { /* storage unavailable */ }
}

export async function recordQuizResult(
  pathId: string,
  lessonId: string,
  scorePercent: number,
  passed: boolean
): Promise<QuizMap> {
  const map = getLocalQuizResults();
  const k = quizKey(pathId, lessonId);
  const prev = map[k];
  map[k] = {
    passed: Boolean(prev?.passed || passed),
    bestScore: Math.max(scorePercent, prev?.bestScore ?? 0),
    passedAt: prev?.passedAt ?? (passed ? new Date().toISOString() : undefined),
    attempts: (prev?.attempts ?? 0) + 1,
  };
  setLocalQuizResults(map);
  const supabase = createClient();
  if (supabase) {
    const { data } = await supabase.auth.getUser();
    const user = data?.user;
    if (user) {
      await supabase.from("quiz_results").upsert(
        {
          user_id: user.id,
          path_id: pathId,
          lesson_id: lessonId,
          best_score: map[k].bestScore,
          passed: map[k].passed,
          passed_at: map[k].passedAt ?? null,
          attempts: map[k].attempts,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,path_id,lesson_id" }
      );
    }
  }
  return map;
}

export async function syncQuizResults(): Promise<QuizMap> {
  const local = getLocalQuizResults();
  const supabase = createClient();
  if (!supabase) return local;
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) return local;
  const { data, error } = await supabase
    .from("quiz_results")
    .select("path_id, lesson_id, best_score, passed, passed_at, attempts")
    .eq("user_id", user.id);
  if (error || !data) return local;
  const merged: QuizMap = { ...local };
  for (const row of data) {
    const k = quizKey(row.path_id, row.lesson_id);
    const cur = merged[k];
    merged[k] = {
      passed: Boolean(cur?.passed || row.passed),
      bestScore: Math.max(cur?.bestScore ?? 0, row.best_score ?? 0),
      passedAt: cur?.passedAt ?? row.passed_at ?? undefined,
      attempts: Math.max(cur?.attempts ?? 0, row.attempts ?? 0),
    };
  }
  for (const [k, v] of Object.entries(merged)) {
    const row = data.find((r) => quizKey(r.path_id, r.lesson_id) === k);
    const [path_id, lesson_id] = k.split("/");
    if (!row || row.best_score < v.bestScore || (v.passed && !row.passed)) {
      await supabase.from("quiz_results").upsert(
        {
          user_id: user.id, path_id, lesson_id,
          best_score: v.bestScore, passed: v.passed,
          passed_at: v.passedAt ?? null, attempts: v.attempts,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,path_id,lesson_id" }
      );
    }
  }
  setLocalQuizResults(merged);
  return merged;
}

/* --------------------------------------------------------------- practice */

export type PracticeMap = Record<string, string>; // problemId -> solvedAt ISO

export function getLocalPracticeSolves(): PracticeMap {
  try {
    return JSON.parse(localStorage.getItem(PRACTICE_KEY) || "{}") as PracticeMap;
  } catch {
    return {};
  }
}

function setLocalPracticeSolves(map: PracticeMap) {
  try {
    localStorage.setItem(PRACTICE_KEY, JSON.stringify(map));
  } catch { /* storage unavailable */ }
}

export async function recordPracticeSolve(problemId: string): Promise<PracticeMap> {
  const map = getLocalPracticeSolves();
  if (!map[problemId]) {
    map[problemId] = new Date().toISOString();
    setLocalPracticeSolves(map);
    const supabase = createClient();
    if (supabase) {
      const { data } = await supabase.auth.getUser();
      const user = data?.user;
      if (user) {
        await supabase
          .from("practice_solves")
          .upsert(
            { user_id: user.id, problem_id: problemId, solved_at: map[problemId] },
            { onConflict: "user_id,problem_id" }
          );
      }
    }
  }
  return map;
}

export async function syncPracticeSolves(): Promise<PracticeMap> {
  const local = getLocalPracticeSolves();
  const supabase = createClient();
  if (!supabase) return local;
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) return local;
  const { data, error } = await supabase
    .from("practice_solves")
    .select("problem_id, solved_at")
    .eq("user_id", user.id);
  if (error || !data) return local;
  const merged: PracticeMap = { ...local };
  for (const row of data) {
    if (!merged[row.problem_id]) merged[row.problem_id] = row.solved_at;
  }
  for (const [problemId, solvedAt] of Object.entries(merged)) {
    if (!data.some((r) => r.problem_id === problemId)) {
      await supabase
        .from("practice_solves")
        .upsert(
          { user_id: user.id, problem_id: problemId, solved_at: solvedAt },
          { onConflict: "user_id,problem_id" }
        );
    }
  }
  setLocalPracticeSolves(merged);
  return merged;
}

/* -------------------------------------------------------------------- XP */

export const XP_VALUES = {
  lesson: 10,
  project: 25,
  capstone: 60,
  quizPass: 15,
  practiceSolve: 25,
} as const;

interface LessonFlags {
  isProject: boolean;
  isCapstone: boolean;
}

const LESSON_FLAGS: Record<string, LessonFlags> = (() => {
  const out: Record<string, LessonFlags> = {};
  for (const p of PATHS) {
    for (const l of allLessons(p)) {
      out[`${p.id}/${l.id}`] = { isProject: Boolean(l.isProject), isCapstone: Boolean(l.isCapstone) };
    }
  }
  return out;
})();

export interface ProgressLike {
  [key: string]: { completed?: boolean } | undefined;
}

export function computeXp(progress: ProgressLike, quiz: QuizMap, practice: PracticeMap): number {
  let xp = 0;
  for (const [k, v] of Object.entries(progress)) {
    if (!v?.completed) continue;
    const flags = LESSON_FLAGS[k];
    if (flags?.isCapstone) xp += XP_VALUES.capstone;
    else if (flags?.isProject) xp += XP_VALUES.project;
    else xp += XP_VALUES.lesson;
  }
  for (const v of Object.values(quiz)) if (v.passed) xp += XP_VALUES.quizPass;
  xp += Object.keys(practice).length * XP_VALUES.practiceSolve;
  return xp;
}

/* ---------------------------------------------------------------- badges */

export interface BadgeDef {
  id: string;
  name: string;
  blurb: string;
  glyph: string;
  color: string;
}

export const BADGES: BadgeDef[] = [
  { id: "first-steps", name: "First Steps", blurb: "Complete your first lesson", glyph: "✦", color: "#6c5ce7" },
  { id: "getting-going", name: "Getting Going", blurb: "Complete 10 lessons", glyph: "➤", color: "#4a90d9" },
  { id: "half-century", name: "Half Century", blurb: "Complete 50 lessons", glyph: "⬢", color: "#9d7bea" },
  { id: "path-finisher", name: "Path Finisher", blurb: "Complete 100% of a path", glyph: "♛", color: "#ef6fb0" },
  { id: "capstone-star", name: "Capstone Complete", blurb: "Finish any capstone project", glyph: "★", color: "#f0a13c" },
  { id: "streak-7", name: "Week Streak", blurb: "Learn 7 days in a row", glyph: "↯", color: "#e5484d" },
  { id: "quiz-whiz", name: "Quiz Whiz", blurb: "Pass 5 lesson quizzes", glyph: "?", color: "#2ec4a6" },
  { id: "quiz-master", name: "Quiz Master", blurb: "Pass 25 lesson quizzes", glyph: "✓", color: "#1f9d63" },
  { id: "arena-regular", name: "Arena Regular", blurb: "Solve 10 practice problems", glyph: "⚔", color: "#38b6c9" },
  { id: "reviewer-25", name: "Review Regular", blurb: "Grade 25 flashcards", glyph: "↻", color: "#5a4bd1" },
];

export interface LearnerStats {
  lessonsDone: number;
  quizzesPassed: number;
  practiceSolved: number;
  reviewsGraded: number;
  currentStreak: number;
  longestStreak: number;
  pathsCompleted: string[];
  capstonesDone: number;
}

export function computeStats(
  progress: ProgressLike,
  quiz: QuizMap,
  practice: PracticeMap,
  activityDays: string[],
  reviewsGraded: number
): LearnerStats {
  let lessonsDone = 0;
  let capstonesDone = 0;
  for (const [k, v] of Object.entries(progress)) {
    if (!v?.completed) continue;
    lessonsDone++;
    if (LESSON_FLAGS[k]?.isCapstone) capstonesDone++;
  }
  const pathsCompleted = PATHS.filter((p) => {
    const lessons = allLessons(p);
    return lessons.length > 0 && lessons.every((l) => progress[`${p.id}/${l.id}`]?.completed);
  }).map((p) => p.id);
  return {
    lessonsDone,
    quizzesPassed: Object.values(quiz).filter((q) => q.passed).length,
    practiceSolved: Object.keys(practice).length,
    reviewsGraded,
    currentStreak: currentStreak(activityDays),
    longestStreak: longestStreak(activityDays),
    pathsCompleted,
    capstonesDone,
  };
}

export function earnedBadges(stats: LearnerStats): Set<string> {
  const out = new Set<string>();
  if (stats.lessonsDone >= 1) out.add("first-steps");
  if (stats.lessonsDone >= 10) out.add("getting-going");
  if (stats.lessonsDone >= 50) out.add("half-century");
  if (stats.pathsCompleted.length >= 1) out.add("path-finisher");
  if (stats.capstonesDone >= 1) out.add("capstone-star");
  if (stats.longestStreak >= 7) out.add("streak-7");
  if (stats.quizzesPassed >= 5) out.add("quiz-whiz");
  if (stats.quizzesPassed >= 25) out.add("quiz-master");
  if (stats.practiceSolved >= 10) out.add("arena-regular");
  if (stats.reviewsGraded >= 25) out.add("reviewer-25");
  return out;
}
