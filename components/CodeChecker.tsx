"use client";
import { useState } from "react";
import type { LessonExercise, LessonLanguage } from "@/content/types";
import { runExerciseTests, type TestResult } from "@/lib/harness";
import { markComplete, recordSubmission } from "@/lib/progress";
import { createClient } from "@/lib/supabase/client";
import Markdown from "./Markdown";

interface Props {
  language: LessonLanguage;
  exercise: LessonExercise;
  pathId: string;
  lessonId?: string;
  problemId?: string;
  onPassed?: () => void;
  /** Controlled mode: when provided, the editor value is owned by the parent
   *  (so the tutor panel can see the learner's current code). */
  code?: string;
  onCodeChange?: (code: string) => void;
}

export default function CodeChecker({ language, exercise, pathId, lessonId, problemId, onPassed, code: controlledCode, onCodeChange }: Props) {
  const [internalCode, setInternalCode] = useState(exercise.starterCode);
  const code = controlledCode !== undefined ? controlledCode : internalCode;
  const setCode = (v: string) => { if (onCodeChange) onCodeChange(v); else setInternalCode(v); };
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [running, setRunning] = useState(false);
  const [reviewMode, setReviewMode] = useState<"tests" | "ai" | "teacher">("tests");
  const [status, setStatus] = useState<string>("");

  async function check() {
    setRunning(true);
    setStatus("");
    try {
      const res = await runExerciseTests(language, code, exercise);
      setResults(res);
      const passedCount = res.filter((r) => r.passed).length;
      const allPassed = passedCount === res.length;
      const score = res.length ? Math.round((passedCount / res.length) * 100) : 0;
      await recordSubmission({
        pathId, lessonId, problemId, language, code,
        testsPassed: passedCount, testsTotal: res.length, passed: allPassed, reviewMode,
      });
      if (reviewMode === "teacher") {
        // Queue a teacher review row linked to the newest submission (when signed in).
        const supabase = createClient();
        if (supabase) {
          const { data: userData } = await supabase.auth.getUser();
          const user = userData?.user;
          if (user) {
            const { data: sub } = await supabase
              .from("submissions").select("id").eq("user_id", user.id)
              .order("created_at", { ascending: false }).limit(1).single();
            if (sub) {
              await supabase.from("teacher_reviews").insert({ submission_id: sub.id, user_id: user.id, status: "pending" });
              setStatus("Sent to the teacher review queue. Your teacher will leave feedback on your account.");
            } else {
              setStatus("Sign in to use teacher review — submissions are stored on your account.");
            }
          } else {
            setStatus("Sign in to use teacher review — submissions are stored on your account.");
          }
        } else {
          setStatus("Teacher review needs Supabase configured (see DEPLOY.md). Your check was still recorded locally.");
        }
      }
      if (allPassed && lessonId) {
        await markComplete(pathId, lessonId, score);
        setStatus((s) => (s ? s + " " : "") + "All checks passed — lesson marked complete.");
        onPassed?.();
      } else if (allPassed && problemId) {
        setStatus((s) => (s ? s + " " : "") + "Problem solved. Nice work.");
        onPassed?.();
      }
    } finally {
      setRunning(false);
    }
  }

  return (
    <div>
      <Markdown text={exercise.prompt} />
      {exercise.sqlTables && (
        <div className="card" style={{ margin: "12px 0" }}>
          <strong>Tables you can query</strong>
          {Object.entries(exercise.sqlTables).map(([name, rows]) => (
            <div key={name} style={{ overflowX: "auto", marginTop: 8 }}>
              <div className="muted" style={{ fontSize: 13 }}>{name} ({rows.length} rows)</div>
              <table className="simple">
                <thead><tr>{rows[0] && Object.keys(rows[0]).map((c) => <th key={c}>{c}</th>)}</tr></thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i}>{Object.values(r).map((v, j) => <td key={j}>{v === null ? "NULL" : String(v)}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}
      <textarea
        className="code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        spellCheck={false}
        aria-label="Your code"
      />
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", margin: "10px 0" }}>
        <button className="btn" onClick={check} disabled={running}>
          {running ? "Checking…" : "Check my work"}
        </button>
        <label className="muted" style={{ fontSize: 14 }}>
          Review:{" "}
          <select value={reviewMode} onChange={(e) => setReviewMode(e.target.value as typeof reviewMode)}>
            <option value="tests">Automated tests</option>
            <option value="ai">AI reviewer (records for review)</option>
            <option value="teacher">Teacher review queue</option>
          </select>
        </label>
        {(language === "c" || language === "java" || language === "cpp") && (
          <span className="muted" style={{ fontSize: 13 }}>
            {language === "c" ? "C" : language === "java" ? "Java" : "C++"} is structure-checked here;
            compile-and-run checks{language === "java" ? "" : " and real GDB debugging"} live in the Code Lab.
          </span>
        )}
      </div>
      {status && <p className="notice">{status}</p>}
      {results && (
        <div>
          <p>
            <strong>{results.filter((r) => r.passed).length}/{results.length} checks passed</strong>
          </p>
          {results.map((r, i) => (
            <div key={i} className={`test-result ${r.passed ? "test-pass" : "test-fail"}`}>
              <strong>{r.passed ? "✓" : "✗"} {r.name}</strong>
              <pre>{r.detail}</pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
