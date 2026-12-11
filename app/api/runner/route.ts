import { NextRequest, NextResponse } from "next/server";

/**
 * General code runner endpoint (server-side proxy to a Judge0-compatible
 * API). The browser never talks to the runner directly — no CORS issues,
 * and the runner URL stays a server-side setting.
 *
 * Runner: JUDGE0_URL env var, defaulting to the public Judge0 CE instance
 * (https://ce.judge0.com). No configuration is required for the default.
 *
 * POST body:
 *   { mode: "run", languageId: number, source: string, stdin?: string }
 *     → compiles (if needed) and runs the program on the runner.
 *   { mode: "gdb", language: "c" | "cpp", source: string, stdin?: string }
 *     → submits a Bash job that compiles the program with GCC/G++ -g -O0
 *       and runs a real GDB batch session (break at main, run, then
 *       next + info locals repeatedly, then continue), returning the
 *       actual gdb transcript as stdout.
 *
 * Response (both modes):
 *   { stdout, stderr, compileOutput, status, statusId, time, memory }
 * On runner failure: HTTP 502 with { error } so the client can show an
 * honest in-page message (never a navigation or a silent dead end).
 */

const JUDGE0_URL = (process.env.JUDGE0_URL || "https://ce.judge0.com").replace(/\/$/, "");
const BASH_LANGUAGE_ID = 46; // Bash (5.0.0) on Judge0 CE
const MAX_SOURCE = 100_000;
const FETCH_TIMEOUT_MS = 45_000;

/* Simple in-memory per-IP rate limit: this endpoint proxies a shared
 * public runner, so one visitor scripting hundreds of runs would burn
 * the quota for everyone. 30 runs/minute/IP is far above anything the
 * Lab UI generates interactively. State is per server instance and
 * resets on redeploy — acceptable for a soft abuse brake. */
const RATE_LIMIT = 30;
const RATE_WINDOW_MS = 60_000;
const runLog = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (runLog.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (hits.length >= RATE_LIMIT) {
    runLog.set(ip, hits);
    return true;
  }
  hits.push(now);
  runLog.set(ip, hits);
  return false;
}

interface Judge0Result {
  stdout: string | null;
  stderr: string | null;
  compile_output: string | null;
  message: string | null;
  status: { id: number; description: string };
  time: string | null;
  memory: number | null;
}

/* Judge0's public instance rejects some plain-text submissions with a
 * UTF-8 conversion error, so submissions go base64 in both directions. */
function b64encode(s: string): string {
  return Buffer.from(s, "utf8").toString("base64");
}
function b64decode(s: string | null | undefined): string {
  if (!s) return "";
  try {
    return Buffer.from(s, "base64").toString("utf8");
  } catch {
    return s;
  }
}

async function submit(languageId: number, source: string, stdin: string): Promise<Judge0Result> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(`${JUDGE0_URL}/submissions?base64_encoded=true&wait=true`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        language_id: languageId,
        source_code: b64encode(source),
        stdin: b64encode(stdin),
      }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`Runner returned HTTP ${res.status}`);
    return (await res.json()) as Judge0Result;
  } finally {
    clearTimeout(timer);
  }
}

function shape(r: Judge0Result) {
  return {
    stdout: b64decode(r.stdout),
    stderr: b64decode(r.stderr),
    compileOutput: b64decode(r.compile_output),
    message: b64decode(r.message),
    status: r.status?.description ?? "Unknown",
    statusId: r.status?.id ?? 0,
    time: r.time ?? null,
    memory: r.memory ?? null,
  };
}

/** Build the Bash job that compiles the program and runs a real GDB batch session. */
function gdbScript(language: "c" | "cpp", source: string, stdin: string): string {
  const srcName = language === "cpp" ? "main.cpp" : "main.c";
  const compiler = language === "cpp" ? "g++" : "gcc";
  const steps: string[] = [
    "set confirm off",
    "set pagination off",
    "break main",
    stdin ? "run < stdin.txt" : "run",
  ];
  for (let i = 0; i < 14; i++) {
    steps.push("next", "info locals");
  }
  steps.push("continue", "quit");
  return [
    `cat > ${srcName} << 'CODEQUEST_SRC_EOF'`,
    source,
    "CODEQUEST_SRC_EOF",
    `cat > stdin.txt << 'CODEQUEST_STDIN_EOF'`,
    stdin,
    "CODEQUEST_STDIN_EOF",
    `cat > cmds.gdb << 'CODEQUEST_GDB_EOF'`,
    steps.join("\n"),
    "CODEQUEST_GDB_EOF",
    `${compiler} -g -O0 ${srcName} -o prog 2> compile_errors.txt`,
    "if [ $? -ne 0 ]; then echo '--- compilation failed ---'; cat compile_errors.txt; exit 0; fi",
    "gdb -batch -x cmds.gdb ./prog 2>&1",
  ].join("\n");
}

export async function POST(req: NextRequest) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "Rate limit reached: too many code runs from your connection (30 per minute). Wait a few seconds and try again." },
      { status: 429 }
    );
  }
  let body: { mode?: string; languageId?: number; language?: string; source?: string; stdin?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const source = typeof body.source === "string" ? body.source : "";
  const stdin = typeof body.stdin === "string" ? body.stdin : "";
  if (!source.trim()) {
    return NextResponse.json({ error: "Nothing to run — the editor is empty." }, { status: 400 });
  }
  if (source.length > MAX_SOURCE) {
    return NextResponse.json({ error: `Source is too large (limit ${MAX_SOURCE} characters).` }, { status: 400 });
  }

  try {
    if (body.mode === "gdb") {
      if (body.language !== "c" && body.language !== "cpp") {
        return NextResponse.json({ error: "GDB debugging is available for C and C++." }, { status: 400 });
      }
      const result = await submit(BASH_LANGUAGE_ID, gdbScript(body.language, source, stdin), "");
      const shaped = shape(result);
      // Some runners (including the public Judge0 CE instance) ship GCC
      // but no GDB binary. Detect that and answer with a clear 502 so the
      // client shows its honest fallback instead of a raw shell error.
      const combined = `${shaped.stdout}\n${shaped.stderr}`;
      if (/gdb:\s*(command\s*)?not found/.test(combined)) {
        return NextResponse.json(
          {
            error:
              "The configured code runner does not include GDB, so a live debug session is unavailable on this runner. " +
              "Point JUDGE0_URL at a Judge0 instance whose images include gdb to enable live debugging.",
          },
          { status: 502 }
        );
      }
      return NextResponse.json(shaped);
    }
    const languageId = Number(body.languageId);
    if (!Number.isInteger(languageId) || languageId < 1 || languageId > 200) {
      return NextResponse.json({ error: "Unknown language." }, { status: 400 });
    }
    const result = await submit(languageId, source, stdin);
    return NextResponse.json(shape(result));
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { error: `The code runner could not be reached (${detail}). Check your connection, or try again in a moment.` },
      { status: 502 }
    );
  }
}
