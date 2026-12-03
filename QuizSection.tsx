"use client";
import { useEffect, useState } from "react";
import type { Lesson } from "@/content/types";
import {
  getLocalQuizResults, recordQuizResult, syncQuizResults,
  recordActivity, quizKey, type QuizMap,
} from "@/lib/gamification";

export const PASS_THRESHOLD = 0.7;

export default function QuizSection({ lesson, pathId }: { lesson: Lesson; pathId: string }) {
  const quiz = lesson.quiz ?? [];
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState<QuizMap>({});

  useEffect(() => {
    setResults(getLocalQuizResults());
    syncQuizResults().then(setResults).catch(() => {});
  }, []);

  if (!quiz.length) return null;
  const prior = results[quizKey(pathId, lesson.id)];
  const correctCount = quiz.reduce((n, q, i) => n + (picked[i] === q.answer ? 1 : 0), 0);
  const scorePct = Math.round((correctCount / quiz.length) * 100);
  const passed = submitted && correctCount / quiz.length >= PASS_THRESHOLD;

  async function submit() {
    setSubmitted(true);
    const pct = Math.round((correctCount / quiz.length) * 100);
    const didPass = correctCount / quiz.length >= PASS_THRESHOLD;
    const map = await recordQuizResult(pathId, lesson.id, pct, didPass);
    setResults(map);
    if (didPass) void recordActivity().catch(() => {});
  }

  function retry() {
    setPicked({});
    setSubmitted(false);
  }

  return (
    <div className="quiz card">
      <h3 style={{ marginTop: 0 }}>Quick check — {lesson.title}</h3>
      <p className="muted" style={{ marginTop: 0 }}>
        {quiz.length} questions from this lesson. Score {Math.round(PASS_THRESHOLD * 100)}% or better to pass
        (+15 XP). You can retry as often as you like.
        {prior?.passed && <strong style={{ color: "var(--green)" }}> ✓ Passed (best: {prior.bestScore}%)</strong>}
        {prior && !prior.passed && <span> Best so far: {prior.bestScore}%.</span>}
      </p>
      {quiz.map((q, qi) => (
        <fieldset key={qi} className="quiz-q">
          <legend>
            <strong>{qi + 1}. {q.question}</strong>
          </legend>
          {q.choices.map((choice, ci) => {
            const isPicked = picked[qi] === ci;
            const isAnswer = q.answer === ci;
            let cls = "quiz-choice";
            if (submitted && isAnswer) cls += " correct";
            else if (submitted && isPicked && !isAnswer) cls += " wrong";
            return (
              <label key={ci} className={cls}>
                <input
                  type="radio"
                  name={`quiz-${lesson.id}-${qi}`}
                  checked={isPicked}
                  disabled={submitted}
                  onChange={() => setPicked((p) => ({ ...p, [qi]: ci }))}
                />
                <span>{choice}</span>
                {submitted && isAnswer && <span className="quiz-mark">✓</span>}
                {submitted && isPicked && !isAnswer && <span className="quiz-mark">✗</span>}
              </label>
            );
          })}
          {submitted && q.explanation && (
            <p className="muted" style={{ fontSize: 14, margin: "6px 0 0" }}>{q.explanation}</p>
          )}
        </fieldset>
      ))}
      {!submitted ? (
        <button
          className="btn"
          onClick={submit}
          disabled={Object.keys(picked).length < quiz.length}
        >
          {Object.keys(picked).length < quiz.length
            ? `Answer all ${quiz.length} questions`
            : "Check my answers"}
        </button>
      ) : (
        <div className={`notice ${passed ? "quiz-pass" : "quiz-fail"}`} style={{ marginTop: 10 }}>
          <strong>
            {passed
              ? `Passed — ${correctCount}/${quiz.length} (${scorePct}%). Quiz complete!`
              : `Not yet — ${correctCount}/${quiz.length} (${scorePct}%). You need ${Math.round(PASS_THRESHOLD * 100)}% to pass.`}
          </strong>{" "}
          <button className="btn secondary small" onClick={retry}>Try again</button>
        </div>
      )}
    </div>
  );
}
