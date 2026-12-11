import type { LessonExercise, LessonLanguage, LessonTest } from "@/content/types";
import { executeSql, type SqlValue } from "./sqlmini";

export interface TestResult {
  name: string;
  passed: boolean;
  detail: string;
}

function normText(s: string): string {
  return s.replace(/\r\n/g, "\n").trim();
}

/* ------------------------------- JavaScript ------------------------------ */

function formatJs(value: unknown): string {
  if (typeof value === "string") return value;
  if (value === null) return "null";
  if (value === undefined) return "undefined";
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return JSON.stringify(sortKeys(value));
}
function sortKeys(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === "object") {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(v as Record<string, unknown>).sort())
      out[k] = sortKeys((v as Record<string, unknown>)[k]);
    return out;
  }
  return v;
}

function runJsTest(code: string, test: LessonTest): TestResult {
  const logs: string[] = [];
  const fakeConsole = {
    log: (...args: unknown[]) => logs.push(args.map((a) => (typeof a === "string" ? a : formatJs(a))).join(" ")),
  };
  // Mirror of the Python runner's input() shim: programs that read input
  // (e.g. the JavaScript variant of a Python input() exercise) get the
  // test's typed lines, one per call; the prompt argument is ignored.
  const inputLines = (test.input ?? "").split("\n");
  let inputIdx = 0;
  const fakeInput = (_prompt?: unknown): string =>
    inputIdx < inputLines.length ? inputLines[inputIdx++] : "";
  try {
    if (test.type === "stdout") {
      const fn = new Function("console", "input", `"use strict";\n${code}`);
      fn(fakeConsole, fakeInput);
      const actual = normText(logs.join("\n"));
      const expected = normText(test.expected ?? "");
      return { name: test.name, passed: actual === expected, detail: actual === expected ? "Output matched." : `Expected:\n${expected}\n\nGot:\n${actual}` };
    }
    if (test.type === "function") {
      const fn = new Function("console", "input", `"use strict";\n${code}\n;return (${test.call});`);
      const result = fn(fakeConsole, fakeInput);
      const actual = formatJs(result);
      const expected = (test.expected ?? "").trim();
      // Authored JS expectations are either raw strings or compact JSON.
      const passed = actual === expected || normText(actual) === normText(expected);
      return { name: test.name, passed, detail: passed ? `${test.call} → ${actual}` : `Expected ${test.call} → ${expected}, got ${actual}` };
    }
    return { name: test.name, passed: false, detail: "Unsupported test type for JavaScript." };
  } catch (err) {
    return { name: test.name, passed: false, detail: `Error: ${err instanceof Error ? err.message : String(err)}` };
  }
}

/* --------------------------------- Python -------------------------------- */

interface PyodideLike {
  runPythonAsync: (code: string, opts?: { globals?: unknown }) => Promise<unknown>;
  setStdout: (opts: { batched: (s: string) => void }) => void;
  setStderr: (opts: { batched: (s: string) => void }) => void;
  globals: { set: (k: string, v: unknown) => void };
  toPy: (obj: Record<string, unknown>) => unknown;
}
declare global {
  interface Window { loadPyodide?: (opts: { indexURL: string }) => Promise<PyodideLike>; }
}

let pyodidePromise: Promise<PyodideLike> | null = null;
function loadPyodideOnce(): Promise<PyodideLike> {
  if (pyodidePromise) return pyodidePromise;
  pyodidePromise = (async () => {
    if (!window.loadPyodide) {
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js";
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Could not load the Python runtime (Pyodide CDN). Check your connection."));
        document.head.appendChild(script);
      });
    }
    return window.loadPyodide!({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/" });
  })();
  return pyodidePromise;
}

async function runPythonTest(code: string, test: LessonTest): Promise<TestResult> {
  let py: PyodideLike;
  try {
    py = await loadPyodideOnce();
  } catch (err) {
    return { name: test.name, passed: false, detail: err instanceof Error ? err.message : String(err) };
  }
  const outLines: string[] = [];
  py.setStdout({ batched: (s: string) => outLines.push(s) });
  py.setStderr({ batched: (s: string) => outLines.push(s) });
  const globals = py.toPy({});
  const inputLines = (test.input ?? "").split("\n");
  const prelude = `
import builtins as _b
_cq_inputs = iter(${JSON.stringify(inputLines)})
def _cq_input(prompt=""):
    try:
        return next(_cq_inputs)
    except StopIteration:
        return ""
_b.input = _cq_input
`;
  try {
    if (test.type === "stdout") {
      await py.runPythonAsync(prelude + "\n" + code, { globals });
      const actual = normText(outLines.join("\n"));
      const expected = normText(test.expected ?? "");
      return { name: test.name, passed: actual === expected, detail: actual === expected ? "Output matched." : `Expected:\n${expected}\n\nGot:\n${actual}` };
    }
    if (test.type === "function") {
      await py.runPythonAsync(prelude + "\n" + code, { globals });
      // Curriculum convention: string results compare raw; everything else
      // compares by repr (so dicts/lists/tuples/numbers match Python's repr).
      const repr = await py.runPythonAsync(
        `_cq_v = (${test.call})\n_cq_v if isinstance(_cq_v, str) else repr(_cq_v)`,
        { globals }
      );
      const actual = String(repr).trim();
      const expected = (test.expected ?? "").trim();
      return { name: test.name, passed: actual === expected, detail: actual === expected ? `${test.call} → ${actual}` : `Expected ${test.call} → ${expected}, got ${actual}` };
    }
    return { name: test.name, passed: false, detail: "Unsupported test type for Python." };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const tail = msg.split("\n").filter(Boolean).slice(-3).join("\n");
    return { name: test.name, passed: false, detail: `Error: ${tail}` };
  }
}

/* ----------------------------------- SQL ---------------------------------- */

function cellNorm(v: SqlValue): string {
  if (v === null) return "null";
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : String(Math.round(v * 1e6) / 1e6);
  return String(v);
}

function runSqlTest(code: string, test: LessonTest, exercise: LessonExercise): TestResult {
  try {
    const tables = exercise.sqlTables ?? {};
    const rows = executeSql(code, tables);
    const expected = (test.expectedRows ?? []).map((r) => r.map((c) => cellNorm(c as SqlValue)));
    const actual = rows.map((r) => r.map(cellNorm));
    const eq = (a: string[][], b: string[][]) =>
      a.length === b.length && a.every((row, i) => row.length === b[i].length && row.every((c, j) => c === b[i][j]));
    const passed = test.ordered ? eq(actual, expected) : eq([...actual].sort(), [...expected].sort());
    return {
      name: test.name, passed,
      detail: passed ? "Query results matched." : `Expected rows:\n${expected.map((r) => r.join(" | ")).join("\n")}\n\nGot:\n${actual.map((r) => r.join(" | ")).join("\n")}`,
    };
  } catch (err) {
    return { name: test.name, passed: false, detail: `SQL error: ${err instanceof Error ? err.message : String(err)}` };
  }
}

/* --------------------------- C / Java / C++ (rubric) ---------------------- */
/**
 * C, Java, and C++ cannot be compiled in the browser without a heavy WASM
 * toolchain, so — exactly as the curriculum text discloses — their exercises
 * are checked with a structure rubric here (required constructs present),
 * and full compile/run checking is available in the Code Lab, which runs
 * all three on a server-side runner (see /api/runner; C/C++ also get real
 * GDB debugging there). The UI labels this honestly.
 */
const RUBRIC_LABEL: Record<"c" | "java" | "cpp", string> = { c: "C", java: "Java", cpp: "C++" };

function runRubricTest(code: string, test: LessonTest, language: "c" | "java" | "cpp"): TestResult {
  const label = RUBRIC_LABEL[language];
  const expected = test.expected ?? "";
  if (!expected.startsWith("__rubric__:")) {
    return { name: test.name, passed: false, detail: `This ${label} check needs a configured code runner (see Code Lab).` };
  }
  const keywords = expected.replace("__rubric__:", "").split(",").map((k) => k.trim()).filter(Boolean);
  const missing = keywords.filter((k) => !code.includes(k));
  return {
    name: test.name,
    passed: missing.length === 0,
    detail: missing.length === 0
      ? "Structure check passed (all required constructs present). Compile and run it for real in the Code Lab to verify the output."
      : `Structure check: missing required construct(s): ${missing.join(", ")}`,
  };
}

/* --------------------------------- driver --------------------------------- */

export async function runExerciseTests(
  language: LessonLanguage,
  code: string,
  exercise: LessonExercise
): Promise<TestResult[]> {
  const results: TestResult[] = [];
  for (const test of exercise.tests) {
    if (language === "javascript") results.push(runJsTest(code, test));
    else if (language === "sql") results.push(runSqlTest(code, test, exercise));
    else if (language === "c" || language === "java" || language === "cpp") results.push(runRubricTest(code, test, language));
    else results.push(await runPythonTest(code, test)); // python, bash, concept lessons author Python exercises
  }
  return results;
}

/* ------------------------- Code Lab free-run helpers ---------------------- */

export async function runPythonFree(code: string): Promise<{ output: string; error?: string }> {
  let py: PyodideLike;
  try {
    py = await loadPyodideOnce();
  } catch (err) {
    return { output: "", error: err instanceof Error ? err.message : String(err) };
  }
  const out: string[] = [];
  py.setStdout({ batched: (s: string) => out.push(s) });
  py.setStderr({ batched: (s: string) => out.push(s) });
  try {
    await py.runPythonAsync(code, { globals: py.toPy({}) });
    return { output: out.join("\n") };
  } catch (err) {
    return { output: out.join("\n"), error: err instanceof Error ? err.message.split("\n").filter(Boolean).slice(-3).join("\n") : String(err) };
  }
}

export interface TraceEvent { line: number; source: string; locals: string }

/**
 * A step debugger for Python, implemented as an execution trace:
 * the program runs once under sys.settrace, recording each line event with a
 * snapshot of local variables; the Lab UI then steps through the recording —
 * the same inspect-the-state-at-each-line experience as pdb/GDB stepping.
 */
export async function tracePython(code: string, maxEvents = 400): Promise<{ events: TraceEvent[]; output: string; error?: string }> {
  let py: PyodideLike;
  try {
    py = await loadPyodideOnce();
  } catch (err) {
    return { events: [], output: "", error: err instanceof Error ? err.message : String(err) };
  }
  const out: string[] = [];
  py.setStdout({ batched: (s: string) => out.push(s) });
  py.setStderr({ batched: (s: string) => out.push(s) });
  const globals = py.toPy({}) as Record<string, unknown>;
  const tracer = `
import sys, json
_cq_events = []
_cq_lines = ${JSON.stringify(code)}.split("\\n")
def _cq_trace(frame, event, arg):
    if frame.f_code.co_filename != "<debug>":
        return None
    if event == "line" and len(_cq_events) < ${maxEvents}:
        snap = {}
        for k, v in frame.f_locals.items():
            if k.startswith("_cq"):
                continue
            try:
                snap[k] = repr(v)[:120]
            except Exception:
                snap[k] = "?"
        _cq_events.append({"line": frame.f_lineno, "locals": snap})
    return _cq_trace
`;
  try {
    await py.runPythonAsync(tracer, { globals });
    (globals as { set?: unknown });
    py.globals.set("__cq_user_code", code);
    await py.runPythonAsync(
      `import sys\nsys.settrace(_cq_trace)\ntry:\n    exec(compile(__cq_user_code, "<debug>", "exec"), {"__name__": "__main__"})\nfinally:\n    sys.settrace(None)`,
      { globals }
    );
    const raw = await py.runPythonAsync("json.dumps(_cq_events)", { globals });
    const parsed = JSON.parse(String(raw)) as { line: number; locals: Record<string, string> }[];
    const codeLines = code.split("\n");
    return {
      events: parsed.map((e) => ({
        line: e.line,
        source: codeLines[e.line - 1] ?? "",
        locals: Object.entries(e.locals).map(([k, v]) => `${k} = ${v}`).join("\n"),
      })),
      output: out.join("\n"),
    };
  } catch (err) {
    return { events: [], output: out.join("\n"), error: err instanceof Error ? err.message.split("\n").filter(Boolean).slice(-3).join("\n") : String(err) };
  }
}

/* --------------------- server runner (Code Lab) -------------------------- */

export interface RunnerResult {
  stdout: string;
  stderr: string;
  compileOutput: string;
  message: string;
  status: string;
  statusId: number;
  time: string | null;
  memory: number | null;
  error?: string;
}

/**
 * Run code on the server-side runner (POST /api/runner → Judge0-compatible
 * API, default ce.judge0.com). The browser never calls the runner directly.
 * On any failure the result carries `error` and empty output fields so the
 * UI can show an honest in-page message.
 */
export async function runViaRunner(languageId: number, source: string, stdin = ""): Promise<RunnerResult> {
  const empty = { stdout: "", stderr: "", compileOutput: "", message: "", status: "", statusId: 0, time: null, memory: null };
  try {
    const res = await fetch("/api/runner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "run", languageId, source, stdin }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data) {
      return { ...empty, error: data?.error || `Runner request failed (HTTP ${res.status}).` };
    }
    return { ...empty, ...data };
  } catch (err) {
    return { ...empty, error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Debug C/C++ with a real GDB batch session on the runner (break at main,
 * run, next + info locals, continue). Returns the gdb transcript as stdout.
 */
export async function debugWithGdb(language: "c" | "cpp", source: string, stdin = ""): Promise<RunnerResult> {
  const empty = { stdout: "", stderr: "", compileOutput: "", message: "", status: "", statusId: 0, time: null, memory: null };
  try {
    const res = await fetch("/api/runner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "gdb", language, source, stdin }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data) {
      return { ...empty, error: data?.error || `Runner request failed (HTTP ${res.status}).` };
    }
    return { ...empty, ...data };
  } catch (err) {
    return { ...empty, error: err instanceof Error ? err.message : String(err) };
  }
}
