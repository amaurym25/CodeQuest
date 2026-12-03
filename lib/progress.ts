import { createClient } from "./supabase/client";
import { recordActivity } from "./gamification";

const LOCAL_KEY = "codequest-progress-v1";

export interface ProgressMap {
  [key: string]: { completed: boolean; bestScore?: number; completedAt?: string };
}

export function key(pathId: string, lessonId: string) {
  return `${pathId}/${lessonId}`;
}

export function getLocalProgress(): ProgressMap {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || "{}") as ProgressMap;
  } catch {
    return {};
  }
}

function setLocalProgress(map: ProgressMap) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(map));
  } catch { /* storage unavailable */ }
}

/** Merge remote progress (Supabase) into local and return the union. */
export async function syncProgress(): Promise<ProgressMap> {
  const local = getLocalProgress();
  const supabase = createClient();
  if (!supabase) return local;
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) return local;
  const { data, error } = await supabase
    .from("lesson_progress")
    .select("path_id, lesson_id, completed, best_score, completed_at")
    .eq("user_id", user.id);
  if (error || !data) return local;
  const merged = { ...local };
  for (const row of data) {
    const k = key(row.path_id, row.lesson_id);
    if (row.completed && !merged[k]?.completed) {
      merged[k] = { completed: true, bestScore: row.best_score ?? undefined, completedAt: row.completed_at ?? undefined };
    }
  }
  // Push any local-only completions up so the account stays the source of truth.
  for (const [k, v] of Object.entries(merged)) {
    if (!v.completed) continue;
    const [path_id, lesson_id] = k.split("/");
    const exists = data.some((r) => r.path_id === path_id && r.lesson_id === lesson_id && r.completed);
    if (!exists) {
      await supabase.from("lesson_progress").upsert(
        { user_id: user.id, path_id, lesson_id, completed: true, best_score: v.bestScore ?? null, completed_at: v.completedAt ?? new Date().toISOString(), attempts: 1 },
        { onConflict: "user_id,path_id,lesson_id" }
      );
    }
  }
  setLocalProgress(merged);
  return merged;
}

export async function markComplete(pathId: string, lessonId: string, score: number): Promise<ProgressMap> {
  const map = getLocalProgress();
  const k = key(pathId, lessonId);
  map[k] = { completed: true, bestScore: Math.max(score, map[k]?.bestScore ?? 0), completedAt: new Date().toISOString() };
  setLocalProgress(map);
  void recordActivity().catch(() => {});
  const supabase = createClient();
  if (supabase) {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;
    if (user) {
      await supabase.from("lesson_progress").upsert(
        { user_id: user.id, path_id: pathId, lesson_id: lessonId, completed: true, best_score: map[k].bestScore, completed_at: map[k].completedAt, attempts: 1 },
        { onConflict: "user_id,path_id,lesson_id" }
      );
    }
  }
  return map;
}

export async function recordSubmission(args: {
  pathId: string; lessonId?: string; problemId?: string; language: string;
  code: string; testsPassed: number; testsTotal: number; passed: boolean; reviewMode: "tests" | "ai" | "teacher";
}) {
  const supabase = createClient();
  if (!supabase) return;
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) return;
  await supabase.from("submissions").insert({
    user_id: user.id,
    path_id: args.pathId,
    lesson_id: args.lessonId ?? null,
    problem_id: args.problemId ?? null,
    language: args.language,
    code: args.code,
    tests_passed: args.testsPassed,
    tests_total: args.testsTotal,
    passed: args.passed,
    review_mode: args.reviewMode,
  });
}
