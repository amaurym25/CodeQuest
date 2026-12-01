"use client";
import { useState } from "react";
import { runPythonFree } from "@/lib/harness";
import { executeSql, type SqlValue } from "@/lib/sqlmini";

export type TryItLang = "python" | "javascript" | "sql";

const LANG_LABEL: Record<TryItLang, string> = {
  python: "Python",
  javascript: "JavaScript",
  sql: "SQL",
};

/**
 * Demo tables for SQL Try Its — the Code Lab's `employees` table plus the
 * `customers` / `orders` tables the data-engineering lessons teach against
 * (same rows as that path's exercises), so lesson examples run as written.
 */
const DEMO_TABLES = {
  employees: [
    { id: 1, name: "Ana", dept: "Engineering", salary: 95000 },
    { id: 2, name: "Bo", dept: "Engineering", salary: 72000 },
    { id: 3, name: "Cy", dept: "Sales", salary: 88000 },
    { id: 4, name: "Dee", dept: "Engineering", salary: 120000 },
    { id: 5, name: "Eli", dept: "Sales", salary: 66000 },
  ],
  customers: [
    { id: 1, name: "Ana", city: "New York" },
    { id: 2, name: "Bo", city: "Chicago" },
    { id: 3, name: "Cy", city: "New York" },
    { id: 4, name: "Dee", city: "Austin" },
  ],
  orders: [
    { id: 101, customer_id: 1, product: "Keyboard", amount: 80, order_date: "2026-01-05" },
    { id: 102, customer_id: 1, product: "Mouse", amount: 25, order_date: "2026-01-07" },
    { id: 103, customer_id: 2, product: "Monitor", amount: 200, order_date: "2026-01-06" },
    { id: 104, customer_id: 3, product: "Keyboard", amount: 80, order_date: "2026-02-01" },
    { id: 105, customer_id: 3, product: "Laptop Stand", amount: 45, order_date: "2026-02-03" },
    { id: 106, customer_id: 4, product: "Mouse", amount: 25, order_date: "2026-02-04" },
  ],
};

interface Props {
  lang: TryItLang;
  code: string;
  /** 1-based position among the runnable examples in this lesson. */
  index: number;
}

/**
 * A runnable lesson example. Purely for playing: running one never touches
 * lesson completion, exercise checking, or saved progress. Execution reuses
 * the Code Lab's mechanisms — JavaScript in a console-capturing sandbox,
 * Python via the harness's lazy-loaded Pyodide, SQL via the mini engine.
 */
export default function TryIt({ lang, code: initialCode, index }: Props) {
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState<{ text: string; error: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      if (lang === "javascript") {
        const logs: string[] = [];
        const fakeConsole = {
          log: (...a: unknown[]) => logs.push(a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" ")),
        };
        try {
          new Function("console", `"use strict";\n${code}`)(fakeConsole);
          setOutput({ text: logs.join("\n") || "(no output)", error: false });
        } catch (err) {
          setOutput({ text: `Error: ${err instanceof Error ? err.message : String(err)}`, error: true });
        }
      } else if (lang === "python") {
        const res = await runPythonFree(code);
        if (res.error) {
          setOutput({ text: [res.output, `Error: ${res.error}`].filter(Boolean).join("\n"), error: true });
        } else {
          setOutput({ text: res.output || "(no output)", error: false });
        }
      } else {
        try {
          const rows = executeSql(code, DEMO_TABLES);
          const text = rows
            .map((r) => r.map((c: SqlValue) => (c === null ? "NULL" : String(c))).join(" | "))
            .join("\n");
          setOutput({ text: text || "(no rows)", error: false });
        } catch (err) {
          setOutput({ text: `SQL error: ${err instanceof Error ? err.message : String(err)}`, error: true });
        }
      }
    } finally {
      setBusy(false);
    }
  }

  const rows = Math.min(16, Math.max(3, initialCode.split("\n").length + 1));

  return (
    <div className="tryit">
      <div className="tryit-head">
        <span className="tryit-label">▶ Try it {index}</span>
        <span className="tryit-lang">{LANG_LABEL[lang]}</span>
        <span className="tryit-caption">Edit it and run — this one&apos;s just for playing.</span>
      </div>
      <textarea
        className="code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        spellCheck={false}
        rows={rows}
        aria-label={`Try it ${index} — editable ${LANG_LABEL[lang]} example`}
      />
      <div className="tryit-actions">
        <button className="btn small" onClick={run} disabled={busy}>
          {busy ? "Running…" : "Run"}
        </button>
        {code !== initialCode && (
          <button className="btn secondary small" onClick={() => { setCode(initialCode); setOutput(null); }} disabled={busy}>
            Reset example
          </button>
        )}
      </div>
      {output && (
        <div className="tryit-out">
          <div className="tryit-out-title">{output.error ? "Something went wrong" : "Output"}</div>
          <pre className={output.error ? "tryit-error" : undefined}>{output.text}</pre>
        </div>
      )}
    </div>
  );
}
