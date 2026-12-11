/**
 * Server-side Judge0 client — the same upstream path /api/runner uses
 * (JUDGE0_URL env var, default public Judge0 CE; base64 in both
 * directions with wait=true). Kept separate from the runner route so the
 * exercise checker can run Python test drivers without an HTTP hop back
 * into the same app.
 */

const JUDGE0_URL = (process.env.JUDGE0_URL || "https://ce.judge0.com").replace(/\/$/, "");
const FETCH_TIMEOUT_MS = 45_000;

export const PYTHON_LANGUAGE_ID = 71; // Python 3 on Judge0 CE

export interface Judge0Run {
  stdout: string;
  stderr: string;
  compileOutput: string;
  message: string;
  status: string;
  statusId: number;
  time: string | null;
  memory: number | null;
}

interface Judge0Raw {
  stdout: string | null;
  stderr: string | null;
  compile_output: string | null;
  message: string | null;
  status: { id: number; description: string };
  time: string | null;
  memory: number | null;
}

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

export async function submitToJudge0(languageId: number, source: string, stdin = ""): Promise<Judge0Run> {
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
    const r = (await res.json()) as Judge0Raw;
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
  } finally {
    clearTimeout(timer);
  }
}
