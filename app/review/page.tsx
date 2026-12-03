"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  DECK, buildQueue, applyGrade, getLocalReviewState, syncReviewState,
  dueCount, newCount, type Flashcard, type Grade, type ReviewMap,
} from "@/lib/flashcards";

export default function ReviewPage() {
  const [map, setMap] = useState<ReviewMap>({});
  const [queue, setQueue] = useState<Flashcard[]>([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sessionDone, setSessionDone] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const local = getLocalReviewState();
    setMap(local);
    setQueue(buildQueue(local));
    setLoaded(true);
    syncReviewState().then((m) => {
      setMap(m);
      setQueue((q) => (q.length ? q : buildQueue(m)));
    }).catch(() => {});
  }, []);

  const card = queue[idx];
  const due = useMemo(() => dueCount(map), [map]);
  const fresh = useMemo(() => newCount(map), [map]);
  const learned = DECK.length - fresh;

  async function grade(g: Grade) {
    if (!card) return;
    const next = await applyGrade(card.id, g);
    setMap(next);
    setSessionDone((n) => n + 1);
    setFlipped(false);
    if (g === "again") {
      // Re-show the card at the end of this session.
      setQueue((q) => [...q, card]);
    }
    setIdx((i) => i + 1);
  }

  function restart() {
    const q = buildQueue(map);
    setQueue(q);
    setIdx(0);
    setSessionDone(0);
    setFlipped(false);
  }

  return (
    <div>
      <h1>Flashcard Review</h1>
      <p style={{ maxWidth: 720 }}>
        Spaced repetition keeps old lessons fresh. Cards are generated from the curriculum itself —
        Basics glossaries, key terms from the Software Engineering and Data Engineering paths, and
        definitions pulled straight from lesson text. Grade honestly: <strong>Again</strong> brings
        the card back today, <strong>Good</strong> and <strong>Easy</strong> push it further out.
      </p>
      <p className="muted">
        Deck: {DECK.length} cards · {learned} in rotation · {due} due today · {fresh} not yet seen
      </p>

      {!loaded && <p className="muted">Loading your deck…</p>}

      {loaded && card && (
        <div>
          <div
            className={`flashcard ${flipped ? "flipped" : ""}`}
            onClick={() => setFlipped((f) => !f)}
            role="button"
            aria-label={flipped ? "Flashcard answer" : "Flashcard question — activate to reveal the answer"}
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setFlipped((f) => !f); } }}
          >
            <span className="flash-source">{card.source}</span>
            <p className="flash-text">{flipped ? card.back : card.front}</p>
            <span className="flash-hint">{flipped ? "How did you do? Grade yourself below" : "Click to reveal the answer"}</span>
          </div>
          <p className="muted" style={{ textAlign: "center" }}>
            Card {Math.min(idx + 1, queue.length)} of {queue.length} this session · {sessionDone} graded
            {card.lessonId && card.pathId && (
              <> · from <Link href={`/paths/${card.pathId}/lessons/${card.lessonId}`}>the lesson</Link></>
            )}
          </p>
          {flipped ? (
            <div className="flash-grades">
              <button className="btn secondary" onClick={() => grade("again")}>Again — today</button>
              <button className="btn" onClick={() => grade("good")}>Good</button>
              <button className="btn secondary" onClick={() => grade("easy")}>Easy</button>
            </div>
          ) : (
            <div className="flash-grades">
              <button className="btn" onClick={() => setFlipped(true)}>Reveal answer</button>
            </div>
          )}
        </div>
      )}

      {loaded && !card && (
        <div className="card" style={{ textAlign: "center", padding: 32 }}>
          <h3 style={{ marginTop: 0 }}>All caught up</h3>
          <p className="muted">
            {sessionDone > 0
              ? `You graded ${sessionDone} card${sessionDone === 1 ? "" : "s"} this session. `
              : ""}
            Nothing else is due right now — spaced repetition works best in small daily doses.
          </p>
          <button className="btn secondary" onClick={restart}>Review ahead anyway</button>{" "}
          <Link href="/dashboard" className="btnlike secondary">Back to dashboard</Link>
        </div>
      )}
    </div>
  );
}
