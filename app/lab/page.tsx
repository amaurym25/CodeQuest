"use client";
import { useEffect, useState } from "react";
import { runPythonFree, tracePython, runViaExternalRunner, type TraceEvent } from "@/lib/harness";
import { executeSql, type SqlValue } from "@/lib/sqlmini";
import { createClient } from "@/lib/supabase/client";

type Lang = "javascript" | "python" | "sql" | "c";
const STARTERS: Record<Lang, string> = {
  javascript: "// JavaScript runs natively in your browser.\nfunction greet(name) {\n  return 'Hello, ' + name;\n}\nconsole.log(greet('CodeQuest'));\n",
  python: "# Python runs in your browser via Pyodide.\n# Use the Debugger tab to step through this line by line.\ndef total_up_to(n):\n    total = 0\n    for i in range(1, n + 1):\n        total += i\n    return total\n\nprint(total_up_to(10))\n",
  sql: "-- SQL runs on the built-in mini engine against a demo employees table.\nSELECT dept, COUNT(*) AS n FROM employees GROUP BY dept ORDER BY n DESC;\n",
  c: "#include <stdio.h>\n\nint main(void) {\n    int total = 0;\n    for (int i = 1; i <= 10; i++) total += i;\n    printf(\"total=%d\\n\", total);\n    return 0;\n}\n",
};
const DEMO_TABLES = {
  employees: [
    { id: 1, name: "Ana", dept: "Engineering", salary: 95000 },
    { id: 2, name: "Bo", dept: "Engineering", salary: 72000 },
    { id: 3, name: "Cy", dept: "Sales", salary: 88000 },
    { id: 4, name: "Dee", dept: "Engineering", salary: 120000 },
    { id: 5, name: "Eli", dept: "Sales", salary: 66000 },
  ],
};
const RUNNER_SET = Boolean(process.env.NEXT_PUBLIC_CODE_RUNNER_URL);

interface Snippet { id?: number; title: string; language: string; code: string }

export default function LabPage() {
  const [lang, setLang] = useState<Lang>("python");
  const [code, setCode] = useState(STARTERS.python);
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const [events, setEvents] = useState<TraceEvent[] | null>(null);
  const [step, setStep] = useState(0);
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [signedIn, setSignedIn] = useState(false);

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

  function switchLang(l: Lang) {
    setLang(l);
    setCode(STARTERS[l]);
    setEvents(null);
    setOutput("");
  }

  async function run() {
    setBusy(true);
    setEvents(null);
    try {
      if (lang === "javascript") {
        const logs: string[] = [];
        const fakeConsole = { log: (...a: unknown[]) => logs.push(a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" ")) };
        try {
          new Function("console", `"use strict";\n${code}`)(fakeConsole);
          setOutput(logs.join("\n") || "(no output)");
        } catch (err) {
          setOutput(`Error: ${err instanceof Error ? err.message : String(err)}`);
        }
      } else if (lang === "python") {
        const res = await runPythonFree(code);
        setOutput([res.output, res.error ? `Error: ${res.error}` : ""].filter(Boolean).join("\n") || "(no output)");
      } else if (lang === "sql") {
        try {
          const rows = executeSql(code, DEMO_TABLES);
          setOutput(rows.map((r) => r.map((c: SqlValue) => (c === null ? "NULL" : String(c))).join(" | ")).join("\n") || "(no rows)");
        } catch (err) {
          setOutput(`SQL error: ${err instanceof Error ? err.message : String(err)}`);
        }
      } else {
        // C
        if (RUNNER_SET) {
          const res = await runViaExternalRunner(50, code); // Judge0 language_id 50 = C (GCC)
          setOutput(res.error ? `Error: ${res.error}` : res.output || "(no output)");
        } else {
          setOutput(
            "C compilation is not available in the browser alone.\n\n" +
            "To enable it, set NEXT_PUBLIC_CODE_RUNNER_URL to a Judge0-compatible API (see DEPLOY.md) — " +
            "the Lab will then compile and run C with GCC, and the GDB workflow from the debugging lesson applies to the compiled binary.\n\n" +
            "Reference — the GDB session for a program like this one:\n  gcc -g -O0 main.c -o main\n  gdb ./main\n  (gdb) break main\n  (gdb) run\n  (gdb) next          # step over a line\n  (gdb) p total       # inspect a variable\n  (gdb) continue"
          );
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function debug() {
    if (lang !== "python") {
      setOutput("The step debugger currently traces Python (via Pyodide + sys.settrace). For C, the GDB workflow is documented in the SWE path's debugging lesson and in this Lab's C runner notes.");
      return;
    }
    setBusy(true);
    try {
      const res = await tracePython(code);
      if (res.error) setOutput(`Error: ${res.error}`);
      setEvents(res.events);
      setStep(0);
      if (res.output) setOutput(res.output);
    } finally {
      setBusy(false);
    }
  }

  async function saveSnippet() {
    const title = window.prompt("Snippet title:", `${lang} snippet`);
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

  const ev = events && events.length ? events[Math.min(step, events.length - 1)] : null;

  return (
    <div>
      <h1>Code Lab</h1>
      <p className="muted" style={{ maxWidth: 760 }}>
        Your own compiler and debugger sandbox. JavaScript runs natively, Python runs via Pyodide with a
        step-through debugger trace, SQL runs on the built-in engine, and C compiles through an external
        runner when one is configured. Snippets save {signedIn ? "to your account" : "in this browser (sign in to sync them)"}.
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "12px 0" }}>
        {(Object.keys(STARTERS) as Lang[]).map((l) => (
          <button key={l} className={`btn ${lang === l ? "" : "secondary"} small`} onClick={() => switchLang(l)}>
            {l === "sql" ? "SQL" : l === "c" ? "C" : l[0].toUpperCase() + l.slice(1)}
          </button>
        ))}
      </div>
      <textarea className="code" style={{ minHeight: 280 }} value={code} onChange={(e) => setCode(e.target.value)} spellCheck={false} aria-label="Code editor" />
      <div style={{ display: "flex", gap: 8, margin: "10px 0", flexWrap: "wrap" }}>
        <button className="btn" onClick={run} disabled={busy}>{busy ? "Running…" : "Run"}</button>
        <button className="btn secondary" onClick={debug} disabled={busy}>Debug (step through)</button>
        <button className="btn secondary" onClick={saveSnippet}>Save snippet</button>
      </div>
      {output && (
        <div className="card">
          <strong>Output</strong>
          <pre style={{ whiteSpace: "pre-wrap", margin: "8px 0 0" }}>{output}</pre>
        </div>
      )}
      {events && (
        <div className="card" style={{ marginTop: 14 }}>
          <strong>Debugger — execution trace ({events.length} steps)</strong>
          <div className="stepper-bar">
            <button className="btn secondary small" onClick={() => setStep(0)}>⏮ Start</button>
            <button className="btn secondary small" onClick={() => setStep((s) => Math.max(0, s - 1))}>← Step back</button>
            <span>Step {Math.min(step + 1, events.length)} of {events.length}{ev ? ` — line ${ev.line}` : ""}</span>
            <button className="btn secondary small" onClick={() => setStep((s) => Math.min(events.length - 1, s + 1))}>Step →</button>
            <button className="btn secondary small" onClick={() => setStep(events.length - 1)}>End ⏭</button>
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
            <button key={s.id ?? i} className="lesson-row" style={{ width: "100%", textAlign: "left", cursor: "pointer" }}
              onClick={() => { setCode(s.code); switchLangKeep(s); }}>
              <span>{s.title} <span className="muted">({s.language})</span></span>
            </button>
          ))}
        </div>
      )}
    </div>
  );

  function switchLangKeep(s: Snippet) {
    const l = (["javascript", "python", "sql", "c"].includes(s.language) ? s.language : "python") as Lang;
    setLang(l);
    setEvents(null);
  }
}
