"use client";
import { useState } from "react";

interface Props {
  lessonTitle: string;
  objectives: string[];
  summary: string;
  getCode: () => string;
}

/**
 * The hints-only tutor. It talks to /api/tutor, which is env-gated:
 * with ANTHROPIC_API_KEY set it calls a model under a strict
 * hints-never-answers system prompt; without a key it returns guided
 * self-help prompts built from the lesson's objectives. Either way the
 * contract is identical: hints and questions, never solutions.
 */
export default function TutorPanel({ lessonTitle, objectives, summary, getCode }: Props) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);

  async function ask() {
    setBusy(true);
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonTitle, objectives, summary, code: getCode(), question }),
      });
      const data = await res.json();
      setAnswer(data.hint ?? "The tutor is unavailable right now — try re-reading the lesson section above and testing a smaller piece of your code.");
    } catch {
      setAnswer("The tutor could not be reached. Try breaking your code into a smaller piece and testing that piece on its own.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card" style={{ marginTop: 24 }}>
      <h3 style={{ marginTop: 0 }}>Stuck? Ask the tutor for a hint</h3>
      <p className="muted" style={{ marginTop: 0 }}>
        The tutor gives hints, questions, and pointers back into the lesson — it will never write the
        answer or solve the exercise for you. Struggling productively is where the learning is.
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="What are you stuck on? (optional)"
          style={{ flex: "1 1 260px" }}
        />
        <button className="btn secondary" onClick={ask} disabled={busy}>
          {busy ? "Thinking…" : "Get a hint"}
        </button>
      </div>
      {answer && <div style={{ marginTop: 12, whiteSpace: "pre-wrap" }}>{answer}</div>}
    </div>
  );
}
