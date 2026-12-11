"use client";
import { useEffect, useState } from "react";
import { runPythonFree, tracePython, runViaRunner, debugWithGdb, type TraceEvent } from "@/lib/harness";
import { executeSql, type SqlValue } from "@/lib/sqlmini";
import { createClient } from "@/lib/supabase/client";

/**
 * The Code Lab: a general-purpose multi-language playground (OnlineGDB-style).
 * JavaScript, Python (Pyodide) and SQL (mini engine) run instantly in the
 * browser. Everything else — TypeScript, C, C++, Java, C#, Go, Rust, Ruby,
 * PHP, Swift, Kotlin — compiles and runs on a real server runner through
 * /api/runner (Judge0-compatible; no configuration required). Debugging:
 * Python gets the in-browser step trace; C and C++ get a real GDB batch
 * session on the runner. Works fully signed-out; snippets save to the
 * browser, or to the account when signed in.
 */

type LabLang =
  | "python" | "javascript" | "sql" | "typescript" | "c" | "cpp"
  | "java" | "csharp" | "go" | "rust" | "ruby" | "php" | "swift" | "kotlin";

interface LangDef {
  id: LabLang;
  label: string;
  engine: "browser-js" | "browser-python" | "browser-sql" | "runner";
  judge0Id?: number;
  debug: "python-trace" | "gdb" | "none";
  starter: string;
}

const LANGS: LangDef[] = [
  {
    id: "python", label: "Python", engine: "browser-python", debug: "python-trace",
    starter: "# Python runs in your browser via Pyodide.\n# Use Debug to step through this line by line.\ndef total_up_to(n):\n    total = 0\n    for i in range(1, n + 1):\n        total += i\n    return total\n\nprint(total_up_to(10))\n",
  },
  {
    id: "javascript", label: "JavaScript", engine: "browser-js", debug: "none",
    starter: "// JavaScript runs natively in your browser.\nfunction greet(name) {\n  return 'Hello, ' + name;\n}\nconsole.log(greet('CodeQuest'));\n",
  },
  {
    id: "sql", label: "SQL", engine: "browser-sql", debug: "none",
    starter: "-- SQL runs on the built-in mini engine against a demo employees table.\nSELECT dept, COUNT(*) AS n FROM employees GROUP BY dept ORDER BY n DESC;\n",
  },
  {
    id: "c", label: "C", engine: "runner", judge0Id: 50, debug: "gdb",
    starter: "#include <stdio.h>\n\nint main(void) {\n    int total = 0;\n    for (int i = 1; i <= 10; i++) total += i;\n    printf(\"total=%d\\n\", total);\n    return 0;\n}\n",
  },
  {
    id: "cpp", label: "C++", engine: "runner", judge0Id: 54, debug: "gdb",
    starter: "#include <iostream>\n\nint main() {\n    int total = 0;\n    for (int i = 1; i <= 10; i++) total += i;\n    std::cout << \"total=\" << total << std::endl;\n    return 0;\n}\n",
  },
  {
    id: "typescript", label: "TypeScript", engine: "runner", judge0Id: 74, debug: "none",
    starter: "// TypeScript compiles and runs on the server runner.\nfunction greet(name: string): string {\n  return \"Hello, \" + name;\n}\nlet total: number = 0;\nfor (let i = 1; i <= 10; i++) total += i;\nconsole.log(greet(\"CodeQuest\"));\nconsole.log(\"total=\" + total);\n",
  },
  {
    id: "java", label: "Java", engine: "runner", judge0Id: 62, debug: "none",
    starter: "public class Main {\n    public static void main(String[] args) {\n        int total = 0;\n        for (int i = 1; i <= 10; i++) total += i;\n        System.out.println(\"total=\" + total);\n    }\n}\n",
  },
  {
    id: "csharp", label: "C#", engine: "runner", judge0Id: 51, debug: "none",
    starter: "using System;\n\nclass Program {\n    static void Main() {\n        int total = 0;\n        for (int i = 1; i <= 10; i++) total += i;\n        Console.WriteLine(\"total=\" + total);\n    }\n}\n",
  },
  {
    id: "go", label: "Go", engine: "runner", judge0Id: 60, debug: "none",
    starter: "package main\n\nimport \"fmt\"\n\nfunc main() {\n    total := 0\n    for i := 1; i <= 10; i++ {\n        total += i\n    }\n    fmt.Printf(\"total=%d\\n\", total)\n}\n",
  },
  {
    id: "rust", label: "Rust", engine: "runner", judge0Id: 73, debug: "none",
    starter: "fn main() {\n    let mut total = 0;\n    for i in 1..=10 {\n        total += i;\n    }\n    println!(\"total={}\", total);\n}\n",
  },
  {
    id: "ruby", label: "Ruby", engine: "runner", judge0Id: 72, debug: "none",
    starter: "total = 0\n(1..10).each { |i| total += i }\nputs \"total=#{total}\"\n",
  },
  {
    id: "php", label: "PHP", engine: "runner", judge0Id: 68, debug: "none",
    starter: "<?php\n$total = 0;\nfor ($i = 1; $i <= 10; $i++) $total += $i;\necho \"total=$total\\n\";\n",
  },
  {
    id: "swift", label: "Swift", engine: "runner", judge0Id: 83, debug: "none",
    starter: "var total = 0\nfor i in 1...10 { total += i }\nprint(\"total=\\(total)\")\n",
  },
  {
    id: "kotlin", label: "Kotlin", engine: "runner", judge0Id: 78, debug: "none",
    starter: "fun main() {\n    var total = 0\n    for (i in 1..10) total += i\n    println(\"total=$total\")\n}\n",
  },
];

const CORE_LANGS: LabLang[] = ["python", "javascript", "sql", "c", "cpp"];
const LANG_BY_ID: Record<LabLang, LangDef> = Object.fromEntries(LANGS.map((l) => [l.id, l])) as Record<LabLang, LangDef>;

const GDB_REFERENCE =
  "Reference — the GDB session for a program like this one:\n  gcc -g -O0 main.c -o prog\n  gdb ./prog\n  (gdb) break main\n  (gdb) run\n  (gdb) next          # step over a line\n  (gdb) info locals   # inspect variables\n  (gdb) continue";

const DEMO_TABLES = {
  employees: [
    { id: 1, name: "Ana", dept: "Engineering", salary: 95000 },
    { id: 2, name: "Bo", dept: "Engineering", salary: 72000 },
    { id: 3, name: "Cy", dept: "Sales", salary: 88000 },
    { id: 4, name: "Dee", dept: "Engineering", salary: 120000 },
    { id: 5, name: "Eli", dept: "Sales", salary: 66000 },
  ],
};

interface Snippet { id?: number; title: string; language: string; code: string }

export default function LabPage() {
  const [lang, setLang] = useState<LabLang>("python");
  const [code, setCode] = useState(LANG_BY_ID.python.starter);
  const [stdin, setStdin] = useState("");
  const [output, setOutput] = useState("");
  const [errors, setErrors] = useState("");
  const [statusLine, setStatusLine] = useState("");
  const [gdb, setGdb] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [events, setEvents] = useState<TraceEvent[] | null>(null);
  const [step, setStep] = useState(0);
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [signedIn, setSignedIn] = useState(false);

  const def = LANG_BY_ID[lang];

  useEffect(() => {
    try {
      setSnippets(JSON.parse(localStorage.getItem("codequest-snippets") || "[]"));
    } catch { /* ignore */ }
    const supabase = createClient();
    if (supabase) {
      supabase.auth.getUser().then(async ({ data }) => {
        if (data.user) {
          setSignedIn(true);
          const { data: rows } = await supabase.from("lab_snippets").select("id, title, language, code").order("updated_at", { ascending: false });
          if (rows && rows.length) setSnippets(rows as Snippet[]);
        }
      });
    }
  }, []);

  function clearResults() {
    setOutput("");
    setErrors("");
    setStatusLine("");
    setGdb(null);
    setEvents(null);
  }

  function switchLang(l: LabLang) {
    setLang(l);
    setCode(LANG_BY_ID[l].starter);
    clearResults();
  }

  async function run() {
    setBusy(true);
    setEvents(null);
    setGdb(null);
    try {
      if (def.engine === "browser-js") {
        const logs: string[] = [];
        const fakeConsole = { log: (...a: unknown[]) => logs.push(a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" ")) };
        try {
          new Function("console", `"use strict";\n${code}`)(fakeConsole);
          setOutput(logs.join("\n") || "(no output)");
          setErrors("");
          setStatusLine("Ran in your browser.");
        } catch (err) {
          setOutput("");
          setErrors(`Error: ${err instanceof Error ? err.message : String(err)}`);
          setStatusLine("JavaScript error.");
        }
      } else if (def.engine === "browser-python") {
        const res = await runPythonFree(code);
        setOutput(res.output || (res.error ? "" : "(no output)"));
        setErrors(res.error ? `Error: ${res.error}` : "");
        setStatusLine(res.error ? "Python error." : "Ran in your browser (Pyodide).");
      } else if (def.engine === "browser-sql") {
        try {
          const rows = executeSql(code, DEMO_TABLES);
          setOutput(rows.map((r) => r.map((c: SqlValue) => (c === null ? "NULL" : String(c))).join(" | ")).join("\n") || "(no rows)");
          setErrors("");
          setStatusLine("Ran on the built-in SQL engine.");
        } catch (err) {
          setOutput("");
          setErrors(`SQL error: ${err instanceof Error ? err.message : String(err)}`);
          setStatusLine("SQL error.");
        }
      } else {
        const res = await runViaRunner(def.judge0Id!, code, stdin);
        if (res.error) {
          setOutput("");
          setErrors(`Error: ${res.error}`);
          setStatusLine(res.error);
          return;
        }
        const accepted = res.statusId === 3;
        setOutput(res.stdout || (accepted ? "(no output)" : ""));
        const errText = [res.compileOutput, !accepted ? res.stderr : "", res.message]
          .filter(Boolean)
          .join("\n");
        setErrors(errText);
        const meta = [
          res.status,
          res.time ? `${res.time}s` : "",
          res.memory ? `${Math.round(res.memory / 102.4) / 10} MB` : "",
        ].filter(Boolean).join(" · ");
        setStatusLine(meta ? `Server runner — ${meta}` : "Server runner.");
        if (accepted && res.stderr) {
          setOutput((o) => [o, res.stderr].filter(Boolean).join("\n"));
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function debug() {
    if (def.debug === "python-trace") {
      setBusy(true);
      try {
        const res = await tracePython(code);
        if (res.error) {
          setOutput("");
          setErrors(`Error: ${res.error}`);
          setStatusLine("Python trace failed.");
        }
        setEvents(res.events);
        setStep(0);
        if (res.output) {
          setOutput(res.output);
          setErrors("");
          setStatusLine("Trace recorded — step through it below.");
        }
      } finally {
        setBusy(false);
      }
      return;
    }
    if (def.debug === "gdb") {
      setBusy(true);
      setEvents(null);
      try {
        const res = await debugWithGdb(lang as "c" | "cpp", code, stdin);
        if (res.error) {
          // Honest fallback, in place: explain, and show the reference session.
          setGdb(
            `The GDB session could not be run: ${res.error}\n\n${GDB_REFERENCE}`
          );
          setStatusLine("Debugger unavailable — reference session shown.");
        } else {
          setGdb(res.stdout || res.stderr || "(the debugger produced no output)");
          setStatusLine("Real GDB batch session from the server runner.");
        }
      } finally {
        setBusy(false);
      }
      return;
    }
    // All other languages: explain plainly, in the output panel. No navigation.
    setEvents(null);
    setGdb(null);
    setErrors("");
    setOutput(
      `Step debugging in the Lab is available for Python (an in-browser step trace) and for C / C++ (a real GDB session on the server runner).\n\nFor ${def.label}, the working technique is the same one professionals use everywhere: run the program, add print/log statements at the points you want to inspect, and narrow down where the values stop matching what you expect.`
    );
    setStatusLine(`No step debugger for ${def.label} — see the note above.`);
  }

  async function saveSnippet() {
    const title = window.prompt("Snippet title:", `${def.label} snippet`);
    if (!title) return;
    const snip: Snippet = { title, language: lang, code };
    const supabase = createClient();
    if (supabase && signedIn) {
      const { data: userData } = await supabase.auth.getUser();
      if (userData?.user) {
        const { data } = await supabase.from("lab_snippets").insert({ user_id: userData.user.id, title, language: lang, code }).select("id, title, language, code").single();
        if (data) { setSnippets((s) => [data as Snippet, ...s]); return; }
      }
    }
    const next = [snip, ...snippets];
    setSnippets(next);
    try { localStorage.setItem("codequest-snippets", JSON.stringify(next)); } catch { /* ignore */ }
  }

  function openSnippet(s: Snippet) {
    const l = (LANGS.some((x) => x.id === s.language) ? s.language : "python") as LabLang;
    setLang(l);
    setCode(s.code);
    clearResults();
  }

  const ev = events && events.length ? events[Math.min(step, events.length - 1)] : null;

  return (
    <div>
      <h1>Code Lab</h1>
      <p className="muted" style={{ maxWidth: 760 }}>
        A general-purpose coding playground — write and test code in 14 languages, no account needed.
        Python, JavaScript and SQL run instantly in your browser; TypeScript, C, C++, Java, C#, Go, Rust,
        Ruby, PHP, Swift and Kotlin compile and run for real on a server runner (GCC/G++ for C and C++).
        Debug Python step-by-step in the browser. C/C++ debugging runs a real GDB batch session on the
        runner when the runner provides GDB — if it doesn&apos;t, the Lab tells you plainly and shows a
        reference session instead of pretending.
        Snippets save {signedIn ? "to your account" : "in this browser (sign in to sync them)"}.
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "12px 0", alignItems: "center" }}>
        {CORE_LANGS.map((l) => (
          <button key={l} type="button" className={`btn ${lang === l ? "" : "secondary"} small`} onClick={() => switchLang(l)}>
            {LANG_BY_ID[l].label}
          </button>
        ))}
        <label className="muted" style={{ fontSize: 14 }}>
          More languages:{" "}
          <select
            value={lang}
            onChange={(e) => switchLang(e.target.value as LabLang)}
            aria-label="Choose a language"
          >
            {LANGS.map((l) => (
              <option key={l.id} value={l.id}>{l.label}</option>
            ))}
          </select>
        </label>
      </div>
      <textarea className="code" style={{ minHeight: 280 }} value={code} onChange={(e) => setCode(e.target.value)} spellCheck={false} aria-label="Code editor" />
      {def.engine === "runner" && (
        <div style={{ marginTop: 10 }}>
          <label className="muted" style={{ fontSize: 13, display: "block", marginBottom: 4 }}>
            Program input (stdin) — sent to your program when it runs:
          </label>
          <textarea
            className="code"
            style={{ minHeight: 64 }}
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            spellCheck={false}
            aria-label="Program input (stdin)"
            placeholder={"e.g. 50\n15"}
          />
        </div>
      )}
      <div style={{ display: "flex", gap: 8, margin: "10px 0", flexWrap: "wrap" }}>
        <button type="button" className="btn" onClick={run} disabled={busy}>{busy ? "Running…" : "Run"}</button>
        <button type="button" className="btn secondary" onClick={debug} disabled={busy}>Debug (step through)</button>
        <button type="button" className="btn secondary" onClick={saveSnippet}>Save snippet</button>
      </div>
      {statusLine && <p className="muted" style={{ fontSize: 13, margin: "4px 0" }}>{statusLine}</p>}
      {errors && (
        <div className="card" style={{ marginTop: 10 }}>
          <strong>Compile output &amp; errors</strong>
          <pre className="code-out" style={{ margin: "8px 0 0" }}>{errors}</pre>
        </div>
      )}
      {output && (
        <div className="card" style={{ marginTop: 10 }}>
          <strong>Output</strong>
          <pre className="code-out" style={{ margin: "8px 0 0" }}>{output}</pre>
        </div>
      )}
      {gdb !== null && (
        <div className="card" style={{ marginTop: 14 }}>
          <strong>Debugger — GDB session ({def.label}, compiled with -g -O0)</strong>
          <p className="muted" style={{ fontSize: 13 }}>
            A real gdb batch run on the server: break at main, run, then <code>next</code> +{" "}
            <code>info locals</code> at each step, then continue. This is the actual transcript.
          </p>
          <pre className="code-out" style={{ margin: "8px 0 0", whiteSpace: "pre-wrap" }}>{gdb}</pre>
        </div>
      )}
      {events && (
        <div className="card" style={{ marginTop: 14 }}>
          <strong>Debugger — execution trace ({events.length} steps)</strong>
          <div className="stepper-bar">
            <button type="button" className="btn secondary small" onClick={() => setStep(0)}>⏮ Start</button>
            <button type="button" className="btn secondary small" onClick={() => setStep((s) => Math.max(0, s - 1))}>← Step back</button>
            <span>Step {Math.min(step + 1, events.length)} of {events.length}{ev ? ` — line ${ev.line}` : ""}</span>
            <button type="button" className="btn secondary small" onClick={() => setStep((s) => Math.min(events.length - 1, s + 1))}>Step →</button>
            <button type="button" className="btn secondary small" onClick={() => setStep(events.length - 1)}>End ⏭</button>
          </div>
          {ev && (
            <div>
              <pre className="trace-line active" style={{ padding: "6px 10px", borderRadius: 6 }}>{ev.line}: {ev.source}</pre>
              <div className="muted" style={{ fontSize: 13 }}>Variables at this step:</div>
              <pre style={{ whiteSpace: "pre-wrap", margin: "4px 0 0" }}>{ev.locals || "(no local variables yet)"}</pre>
            </div>
          )}
          <p className="muted" style={{ fontSize: 13 }}>
            This is a recorded trace of a real run (sys.settrace): stepping shows each line as it executed,
            with the variables as they were — the same inspection loop as pdb&apos;s step/print or GDB&apos;s next/p.
          </p>
        </div>
      )}
      {snippets.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <h3>Saved snippets</h3>
          {snippets.map((s, i) => (
            <button key={s.id ?? i} type="button" className="lesson-row" style={{ width: "100%", textAlign: "left", cursor: "pointer" }}
              onClick={() => openSnippet(s)}>
              <span>{s.title} <span className="muted">({LANG_BY_ID[s.language as LabLang]?.label ?? s.language})</span></span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
