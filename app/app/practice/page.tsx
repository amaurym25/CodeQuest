"use client";
import { useEffect, useState } from "react";
import practice from "@/content/practice.json";
import type { CodeLanguage, PracticeProblem } from "@/content/types";
import CodeChecker from "@/components/CodeChecker";
import TutorPanel from "@/components/TutorPanel";
import { getLocalPracticeSolves, syncPracticeSolves, recordPracticeSolve, recordActivity } from "@/lib/gamification";
import { LANGUAGE_LABEL, getPreferredLanguage, problemExerciseFor, problemLanguages, setPreferredLanguage } from "@/lib/languages";

const problems = practice as PracticeProblem[];
const COMPANIES = ["All", "Google", "Meta", "Microsoft", "IBM", "SpaceX"];

export default function PracticePage() {
  const [company, setCompany] = useState("All");
  const [activeId, setActiveId] = useState(problems[0]?.id);
  const [solved, setSolved] = useState<Record<string, boolean>>({});
  const [lang, setLang] = useState<CodeLanguage>(
    problems[0]?.language === "javascript" ? "javascript" : "python"
  );
  const [buffers, setBuffers] = useState<Record<string, string>>({});
  const problem = problems.find((p) => p.id === activeId) ?? problems[0];
  const filtered = company === "All" ? problems : problems.filter((p) => p.companies.includes(company));
  const langs = problem ? problemLanguages(problem) : [];
  const active = problem ? problemExerciseFor(problem, lang) : null;
  const code = problem && active ? buffers[`${problem.id}:${lang}`] ?? active.exercise.starterCode : "";

  useEffect(() => {
    const toFlags = (m: Record<string, string>) =>
      Object.fromEntries(Object.keys(m).map((k) => [k, true]));
    setSolved(toFlags(getLocalPracticeSolves()));
    syncPracticeSolves().then((m) => setSolved(toFlags(m))).catch(() => {});
  }, []);

  async function handleSolved(problemId: string) {
    setSolved((s) => ({ ...s, [problemId]: true }));
    await recordPracticeSolve(problemId);
    void recordActivity().catch(() => {});
  }

  function select(p: PracticeProblem) {
    setActiveId(p.id);
    const available = problemLanguages(p);
    const pref = getPreferredLanguage();
    const next: CodeLanguage =
      pref && available.includes(pref) ? pref : p.language === "javascript" ? "javascript" : "python";
    setLang(next);
  }

  function choose(next: CodeLanguage) {
    setLang(next);
    setPreferredLanguage(next);
  }

  function handleCode(v: string) {
    if (!problem) return;
    setBuffers((b) => ({ ...b, [`${problem.id}:${lang}`]: v }));
  }

  return (
    <div>
      <h1>Practice Arena — LeetCode-Style Problems</h1>
      <p style={{ maxWidth: 740 }}>
        Interview-style problems tagged by topic and company. Solve them here with automated test checking,
        use the help links to study the underlying concept, and ask the tutor for hints — it will never hand
        you the solution.
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "14px 0" }}>
        {COMPANIES.map((c) => (
          <button key={c} className={`btn ${company === c ? "" : "secondary"} small`} onClick={() => setCompany(c)}>{c}</button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(220px, 300px) 1fr", gap: 18, alignItems: "start" }}>
        <div>
          {filtered.map((p) => (
            <button
              key={p.id}
              onClick={() => select(p)}
              className="lesson-row"
              style={{ width: "100%", textAlign: "left", cursor: "pointer", background: p.id === activeId ? "var(--surface2)" : undefined }}
            >
              <span>
                {p.title} {solved[p.id] && <span className="done-badge">✓</span>}
                <span className="muted" style={{ display: "block", fontSize: 12 }}>
                  {p.difficulty} · {p.topics.join(", ")}
                </span>
              </span>
            </button>
          ))}
        </div>
        {problem && (
          <div>
            <h2 style={{ marginTop: 0 }}>
              {problem.title} <span className="tag">{problem.difficulty}</span>
              {problem.companies.map((c) => <span key={c} className="tag company">{c}</span>)}
            </h2>
            <p>{problem.prompt}</p>
            <p>
              <strong>Help &amp; study links:</strong>{" "}
              {problem.helpLinks.map((l, i) => (
                <span key={l.url}>{i > 0 ? " · " : ""}<a href={l.url} target="_blank" rel="noreferrer">{l.label}</a></span>
              ))}
            </p>
            {langs.length > 1 && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", margin: "10px 0" }}>
                <span className="muted" style={{ fontSize: 14 }}>Solve in:</span>
                {langs.map((l) => (
                  <button
                    key={l}
                    type="button"
                    className={`btn ${lang === l ? "" : "secondary"} small`}
                    onClick={() => choose(l)}
                  >
                    {LANGUAGE_LABEL[l]}
                  </button>
                ))}
              </div>
            )}
            {active && (
              <CodeChecker
                key={`${problem.id}:${active.language}`}
                language={active.language}
                exercise={active.exercise}
                pathId="practice"
                problemId={problem.id}
                code={code}
                onCodeChange={handleCode}
                onPassed={() => { void handleSolved(problem.id); }}
              />
            )}
            <TutorPanel
              lessonTitle={problem.title}
              objectives={problem.topics.map((t) => `Apply the ${t} pattern`)}
              summary={problem.prompt}
              getCode={() => code}
            />
          </div>
        )}
      </div>
    </div>
  );
}
