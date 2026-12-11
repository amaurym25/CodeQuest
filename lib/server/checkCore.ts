/**
 * Server-side exercise checking core — the verdict engine behind
 * POST /api/check (used by the CodeQuest VS Code extension).
 *
 * Parity contract: for the main cases this returns the same verdicts as
 * the browser harness (lib/harness.ts), using the same comparison
 * semantics and the same detail-message wording:
 *   - JavaScript: evaluated with the same Function-based runner, the same
 *     console/input shims, and the same value formatting (formatJs).
 *   - SQL: the very same mini SQL engine (lib/sqlmini.ts), imported here.
 *   - Python: the learner's program is composed into a test-driver
 *     program that mirrors the browser harness's per-test semantics
 *     (fresh globals per test, input() shim fed from the test's input
 *     lines, stdout comparison trimmed, function results compared raw
 *     for strings and by repr otherwise) and executed on the same
 *     Judge0 path the Code Lab runner uses. Results come back as JSON
 *     on a marked stdout line and are compared here.
 *   - C / Java / C++: the same structure rubric as the browser checker.
 *
 * Languages that cannot be checked here are reported as unsupported —
 * never as a guessed verdict.
 */

import type { Lesson, LessonExercise, LessonTest } from "../../content/types";
import { executeSql, type SqlValue } from "../sqlmini";
import { originalLanguage } from "../languages";
import { submitToJudge0, PYTHON_LANGUAGE_ID, type Judge0Run } from "./judge0";

export type CheckLanguage = "python" | "javascript" | "sql" | "c" | "java" | "cpp";

export interface ServerTestResult {
  name: string;
  pass: boolean;
  expected: string;
  got: string;
  detail: string;
}

export interface CheckOutcome {
  supported: boolean;
  language: CheckLanguage | null;
  results: ServerTestResult[];
  passedCount: number;
  total: number;
  allPassed: boolean;
  score: number;
  /** Set when supported is false: a plain-language reason. */
  reason?: string;
  /** Set when the check itself could not run (e.g. runner unreachable). */
  runnerError?: string;
}

/* ------------------------------ resolution ------------------------------ */

/**
 * Resolve which exercise + language a check request should use, mirroring
 * the web UI: the lesson's original language by default; a hand-authored
 * Python/JavaScript variant when the request names that language and a
 * variant exists. Anything else is honestly unsupported.
 */
export function resolveCheck(
  lesson: Lesson,
  requestedRaw?: string | null
): { ok: true; language: CheckLanguage; exercise: LessonExercise } | { ok: false; reason: string } {
  const ex = lesson.exercise;
  if (!ex) return { ok: false, reason: "This lesson has no exercise to check." };
  const orig = originalLanguage(lesson); // "python" | "javascript" | "sql" | "c" | "java" | "cpp"
  let requested = (requestedRaw ?? "").trim().toLowerCase();
  if (requested === "bash") requested = "python"; // bash lessons author Python exercises
  if (!requested || requested === orig) {
    return { ok: true, language: orig, exercise: ex };
  }
  if ((requested === "python" || requested === "javascript") && ex.variants?.[requested]) {
    const v = ex.variants[requested]!;
    return {
      ok: true,
      language: requested,
      exercise: { prompt: v.prompt ?? ex.prompt, starterCode: v.starterCode, tests: v.tests, sqlTables: ex.sqlTables },
    };
  }
  return {
    ok: false,
    reason:
      `This lesson is checked in ${orig}, and no ${requested} version of its exercise exists. ` +
      `Open the lesson's ${orig} starter file and check that instead.`,
  };
}

/* -------------------------------- helpers ------------------------------- */

function normText(s: string): string {
  return s.replace(/\r\n/g, "\n").trim();
}

function errorTail(msg: string): string {
  return msg.split("\n").filter(Boolean).slice(-3).join("\n");
}

/* ------------------------------- JavaScript ----------------------------- */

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

function runJsTests(code: string, tests: LessonTest[]): ServerTestResult[] {
  return tests.map((test) => {
    const logs: string[] = [];
    const fakeConsole = {
      log: (...args: unknown[]) => logs.push(args.map((a) => (typeof a === "string" ? a : formatJs(a))).join(" ")),
    };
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
        const passed = actual === expected;
        return {
          name: test.name, pass: passed, expected, got: actual,
          detail: passed ? "Output matched." : `Expected:\n${expected}\n\nGot:\n${actual}`,
        };
      }
      if (test.type === "function") {
        const fn = new Function("console", "input", `"use strict";\n${code}\n;return (${test.call});`);
        const result = fn(fakeConsole, fakeInput);
        const actual = formatJs(result);
        const expected = (test.expected ?? "").trim();
        const passed = actual === expected || normText(actual) === normText(expected);
        return {
          name: test.name, pass: passed, expected, got: actual,
          detail: passed ? `${test.call} → ${actual}` : `Expected ${test.call} → ${expected}, got ${actual}`,
        };
      }
      return { name: test.name, pass: false, expected: "", got: "", detail: "Unsupported test type for JavaScript." };
    } catch (err) {
      return {
        name: test.name, pass: false, expected: (test.expected ?? "").trim(), got: "",
        detail: `Error: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  });
}

/* ---------------------------------- SQL --------------------------------- */

function cellNorm(v: SqlValue): string {
  if (v === null) return "null";
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : String(Math.round(v * 1e6) / 1e6);
  return String(v);
}

function runSqlTests(code: string, exercise: LessonExercise): ServerTestResult[] {
  return exercise.tests.map((test) => {
    try {
      const tables = exercise.sqlTables ?? {};
      const rows = executeSql(code, tables);
      const expected = (test.expectedRows ?? []).map((r) => r.map((c) => cellNorm(c as SqlValue)));
      const actual = rows.map((r) => r.map(cellNorm));
      const eq = (a: string[][], b: string[][]) =>
        a.length === b.length && a.every((row, i) => row.length === b[i].length && row.every((c, j) => c === b[i][j]));
      const passed = test.ordered ? eq(actual, expected) : eq([...actual].sort(), [...expected].sort());
      const render = (rs: string[][]) => rs.map((r) => r.join(" | ")).join("\n");
      return {
        name: test.name, pass: passed, expected: render(expected), got: render(actual),
        detail: passed ? "Query results matched." : `Expected rows:\n${render(expected)}\n\nGot:\n${render(actual)}`,
      };
    } catch (err) {
      return {
        name: test.name, pass: false, expected: "", got: "",
        detail: `SQL error: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  });
}

/* ------------------------------- C (rubric) ------------------------------ */

const RUBRIC_LABEL: Record<"c" | "java" | "cpp", string> = { c: "C", java: "Java", cpp: "C++" };

function runRubricTests(code: string, tests: LessonTest[], language: "c" | "java" | "cpp"): ServerTestResult[] {
  return tests.map((test) => {
    const expected = test.expected ?? "";
    if (!expected.startsWith("__rubric__:")) {
      return {
        name: test.name, pass: false, expected, got: "",
        detail: `This ${RUBRIC_LABEL[language]} check needs a configured code runner (see Code Lab).`,
      };
    }
    const keywords = expected.replace("__rubric__:", "").split(",").map((k) => k.trim()).filter(Boolean);
    const missing = keywords.filter((k) => !code.includes(k));
    const passed = missing.length === 0;
    return {
      name: test.name, pass: passed, expected: `Required constructs: ${keywords.join(", ")}`, got: passed ? "All present" : `Missing: ${missing.join(", ")}`,
      detail: passed
        ? "Structure check passed (all required constructs present). Compile and run it for real in the Code Lab to verify the output."
        : `Structure check: missing required construct(s): ${missing.join(", ")}`,
    };
  });
}

/* --------------------------------- Python -------------------------------- */

export type PythonSubmitFn = (source: string) => Promise<Judge0Run>;

export const judge0PythonSubmit: PythonSubmitFn = (source) => submitToJudge0(PYTHON_LANGUAGE_ID, source, "");

/**
 * Compose the test-driver program. The learner's code and the test set
 * travel base64-encoded so no quoting/escaping edge cases exist. The
 * driver runs each test with fresh globals and a per-test input() shim,
 * exactly like the browser harness, and prints one marked JSON line.
 */
export function buildPythonDriver(code: string, tests: LessonTest[]): string {
  const codeB64 = Buffer.from(code, "utf8").toString("base64");
  const testsJson = JSON.stringify(
    tests.map((t) => ({ name: t.name, type: t.type, input: t.input ?? "", call: t.call ?? "", expected: t.expected ?? "" }))
  );
  const testsB64 = Buffer.from(testsJson, "utf8").toString("base64");
  return [
    "import sys, io, json, base64, traceback",
    `_CQ_CODE = base64.b64decode("${codeB64}").decode("utf-8")`,
    `_CQ_TESTS = json.loads(base64.b64decode("${testsB64}").decode("utf-8"))`,
    "",
    "def _cq_norm(s):",
    '    return s.replace("\\r\\n", "\\n").strip()',
    "",
    "def _cq_run_one(test):",
    "    import builtins as _b",
    '    _inputs = iter((test.get("input") or "").split("\\n"))',
    "    def _fake_input(prompt=''):",
    "        try:",
    "            return next(_inputs)",
    "        except StopIteration:",
    "            return ''",
    "    _b.input = _fake_input",
    "    _buf = io.StringIO()",
    "    _old = sys.stdout",
    "    sys.stdout = _buf",
    "    _g = {'__name__': '__main__'}",
    "    _err = None",
    "    _actual = None",
    "    try:",
    "        exec(compile(_CQ_CODE, '<user>', 'exec'), _g)",
    "        if test['type'] == 'stdout':",
    "            _actual = _cq_norm(_buf.getvalue())",
    "        elif test['type'] == 'function':",
    "            _v = eval(test['call'], _g)",
    "            _actual = _v if isinstance(_v, str) else repr(_v)",
    "            _actual = _actual.strip()",
    "        else:",
    "            _err = 'Unsupported test type for Python.'",
    "    except Exception:",
    "        _err = traceback.format_exc()",
    "    finally:",
    "        sys.stdout = _old",
    "    return {'name': test['name'], 'actual': _actual, 'error': _err}",
    "",
    "_cq_results = [_cq_run_one(_t) for _t in _CQ_TESTS]",
    "sys.stdout.write('\\nCQ_RESULTS:' + json.dumps(_cq_results) + '\\n')",
  ].join("\n");
}

interface PythonRawResult {
  name: string;
  actual: string | null;
  error: string | null;
}

async function runPythonTests(
  code: string,
  exercise: LessonExercise,
  submit: PythonSubmitFn
): Promise<{ results: ServerTestResult[] } | { runnerError: string }> {
  const driver = buildPythonDriver(code, exercise.tests);
  let run: Judge0Run;
  try {
    run = await submit(driver);
  } catch (err) {
    return { runnerError: `The Python runner could not be reached (${err instanceof Error ? err.message : String(err)}).` };
  }
  const marker = run.stdout.split("\n").find((l) => l.startsWith("CQ_RESULTS:"));
  if (!marker) {
    const why = run.compileOutput || run.stderr || run.message || run.status;
    return {
      results: exercise.tests.map((t) => ({
        name: t.name, pass: false, expected: (t.expected ?? "").trim(), got: "",
        detail: `Error: the Python run did not complete (${why ? errorTail(String(why)) : "no output"}).`,
      })),
    };
  }
  let raw: PythonRawResult[];
  try {
    raw = JSON.parse(marker.slice("CQ_RESULTS:".length)) as PythonRawResult[];
  } catch {
    return { runnerError: "The Python runner returned results that could not be parsed." };
  }
  const byName = new Map(raw.map((r) => [r.name, r]));
  return {
    results: exercise.tests.map((test) => {
      const r = byName.get(test.name);
      const expected = test.type === "stdout" ? normText(test.expected ?? "") : (test.expected ?? "").trim();
      if (!r) {
        return { name: test.name, pass: false, expected, got: "", detail: "Error: no result was returned for this test." };
      }
      if (r.error) {
        return { name: test.name, pass: false, expected, got: "", detail: `Error: ${errorTail(r.error)}` };
      }
      const actual = test.type === "stdout" ? normText(r.actual ?? "") : (r.actual ?? "").trim();
      const passed = actual === expected;
      return {
        name: test.name, pass: passed, expected, got: actual,
        detail:
          test.type === "stdout"
            ? passed
              ? "Output matched."
              : `Expected:\n${expected}\n\nGot:\n${actual}`
            : passed
              ? `${test.call} → ${actual}`
              : `Expected ${test.call} → ${expected}, got ${actual}`,
      };
    }),
  };
}

/* --------------------------------- driver -------------------------------- */

export async function runServerChecks(args: {
  language: CheckLanguage;
  code: string;
  exercise: LessonExercise;
  pythonSubmit?: PythonSubmitFn;
}): Promise<CheckOutcome> {
  const { language, code, exercise } = args;
  let results: ServerTestResult[];
  if (language === "javascript") {
    results = runJsTests(code, exercise.tests);
  } else if (language === "sql") {
    results = runSqlTests(code, exercise);
  } else if (language === "c" || language === "java" || language === "cpp") {
    results = runRubricTests(code, exercise.tests, language);
  } else {
    const out = await runPythonTests(code, exercise, args.pythonSubmit ?? judge0PythonSubmit);
    if ("runnerError" in out) {
      return {
        supported: true, language, results: [], passedCount: 0, total: exercise.tests.length,
        allPassed: false, score: 0, runnerError: out.runnerError,
      };
    }
    results = out.results;
  }
  const passedCount = results.filter((r) => r.pass).length;
  const total = results.length;
  return {
    supported: true,
    language,
    results,
    passedCount,
    total,
    allPassed: total > 0 && passedCount === total,
    score: total ? Math.round((passedCount / total) * 100) : 0,
  };
}
