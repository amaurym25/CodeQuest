import { NextRequest, NextResponse } from "next/server";
import { getLesson } from "@/lib/curriculum";
import { resolveCheck, runServerChecks } from "@/lib/server/checkCore";
import { createUserClient } from "@/lib/server/supabaseUser";

/**
 * POST /api/check — server-side exercise checking for companion clients
 * (the CodeQuest VS Code extension).
 *
 *   Headers: Authorization: Bearer <supabase access token>
 *   Body:    { pathId, lessonId, code, language? }
 *
 * The caller is verified against Supabase Auth and every database write
 * goes through a client carrying the caller's own JWT, so Row Level
 * Security applies exactly as it does in the browser — no service-role
 * key is involved. Unauthenticated requests get 401.
 *
 * Verdicts come from lib/server/checkCore.ts, which mirrors the browser
 * harness (lib/harness.ts). On a full pass, progress is recorded exactly
 * as the web checker records it: a submissions row for the attempt, a
 * lesson_progress upsert (completed, best score kept), and an
 * activity_days row for today.
 *
 * A lesson/language combination that can't be checked server-side is
 * answered honestly with { supported: false, reason } — never a guessed
 * verdict.
 */

export const dynamic = "force-dynamic";

const MAX_SOURCE = 100_000;

/* Same in-memory per-IP rate-limit style as /api/runner: a Python check
 * costs one shared-runner execution, so scripted abuse would burn the
 * quota for everyone. 30 checks/minute/IP is far above interactive use. */
const RATE_LIMIT = 30;
const RATE_WINDOW_MS = 60_000;
const checkLog = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (checkLog.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (hits.length >= RATE_LIMIT) {
    checkLog.set(ip, hits);
    return true;
  }
  hits.push(now);
  checkLog.set(ip, hits);
  return false;
}

/** Same local-date format lib/gamification.ts uses for activity days. */
function todayStr(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export async function POST(req: NextRequest) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "Rate limit reached: too many checks from your connection (30 per minute). Wait a few seconds and try again." },
      { status: 429 }
    );
  }

  const authHeader = req.headers.get("authorization") ?? "";
  const token = authHeader.toLowerCase().startsWith("bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) {
    return NextResponse.json({ error: "Sign in required: send your Supabase access token as a Bearer token." }, { status: 401 });
  }
  const supabase = createUserClient(token);
  if (!supabase) {
    return NextResponse.json(
      { error: "Accounts are not configured on this server, so checks can't be verified or recorded." },
      { status: 401 }
    );
  }
  const { data: userData, error: userError } = await supabase.auth.getUser(token);
  const user = userData?.user;
  if (userError || !user) {
    return NextResponse.json({ error: "That sign-in token is invalid or expired. Sign in again and retry." }, { status: 401 });
  }

  let body: { pathId?: string; lessonId?: string; code?: string; language?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const pathId = typeof body.pathId === "string" ? body.pathId : "";
  const lessonId = typeof body.lessonId === "string" ? body.lessonId : "";
  const code = typeof body.code === "string" ? body.code : "";
  if (!pathId || !lessonId) {
    return NextResponse.json({ error: "pathId and lessonId are required." }, { status: 400 });
  }
  if (!code.trim()) {
    return NextResponse.json({ error: "Nothing to check — the submission is empty." }, { status: 400 });
  }
  if (code.length > MAX_SOURCE) {
    return NextResponse.json({ error: `Submission is too large (limit ${MAX_SOURCE} characters).` }, { status: 400 });
  }

  const found = getLesson(pathId, lessonId);
  if (!found) {
    return NextResponse.json({ error: `No lesson ${lessonId} in path ${pathId}.` }, { status: 404 });
  }
  const resolved = resolveCheck(found.lesson, body.language);
  if (!resolved.ok) {
    return NextResponse.json({ supported: false, pathId, lessonId, reason: resolved.reason });
  }

  const outcome = await runServerChecks({ language: resolved.language, code, exercise: resolved.exercise });
  if (outcome.runnerError) {
    return NextResponse.json({ error: outcome.runnerError }, { status: 502 });
  }

  // Record the attempt, exactly as the web checker does.
  await supabase.from("submissions").insert({
    user_id: user.id,
    path_id: pathId,
    lesson_id: lessonId,
    problem_id: null,
    language: resolved.language,
    code,
    tests_passed: outcome.passedCount,
    tests_total: outcome.total,
    passed: outcome.allPassed,
    review_mode: "tests",
  });

  // On a full pass, record progress exactly as lib/progress.markComplete
  // does, plus the activity day lib/gamification.recordActivity adds.
  let progressRecorded = false;
  if (outcome.allPassed) {
    const { data: existing } = await supabase
      .from("lesson_progress")
      .select("best_score")
      .eq("user_id", user.id)
      .eq("path_id", pathId)
      .eq("lesson_id", lessonId)
      .maybeSingle();
    const bestScore = Math.max(outcome.score, existing?.best_score ?? 0);
    const { error: progressError } = await supabase.from("lesson_progress").upsert(
      {
        user_id: user.id,
        path_id: pathId,
        lesson_id: lessonId,
        completed: true,
        best_score: bestScore,
        completed_at: new Date().toISOString(),
        attempts: 1,
      },
      { onConflict: "user_id,path_id,lesson_id" }
    );
    if (!progressError) {
      progressRecorded = true;
      await supabase
        .from("activity_days")
        .upsert({ user_id: user.id, day: todayStr() }, { onConflict: "user_id,day" });
    }
  }

  return NextResponse.json({
    supported: true,
    pathId,
    lessonId,
    language: resolved.language,
    passed: outcome.allPassed,
    verdict: outcome.allPassed ? "pass" : "fail",
    score: outcome.score,
    testsPassed: outcome.passedCount,
    testsTotal: outcome.total,
    tests: outcome.results,
    progressRecorded,
  });
}
