"use client";
import { useEffect, useState } from "react";
import { getLocalProgress, syncProgress, markComplete, key } from "@/lib/progress";

/** For reading (concept) lessons with no exercise: an explicit way to mark
 *  the lesson complete, so paths containing reading lessons can reach 100%
 *  and earn their certificate. */
export default function MarkReadButton({ pathId, lessonId }: { pathId: string; lessonId: string }) {
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const check = (map: Record<string, { completed?: boolean }>) =>
      setDone(Boolean(map[key(pathId, lessonId)]?.completed));
    check(getLocalProgress());
    syncProgress().then(check).catch(() => {});
  }, [pathId, lessonId]);

  async function mark() {
    setBusy(true);
    try {
      await markComplete(pathId, lessonId, 100);
      setDone(true);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <p className="notice" style={{ marginTop: 16 }}>
        ✓ <strong>Lesson complete.</strong> Nice — this one counts toward your path progress and XP.
      </p>
    );
  }
  return (
    <div style={{ marginTop: 16 }}>
      <button className="btn" onClick={mark} disabled={busy}>
        {busy ? "Saving…" : "Mark this lesson complete"}
      </button>
      <span className="muted" style={{ marginLeft: 10, fontSize: 14 }}>
        Reading lessons count too — mark it when the ideas click.
      </span>
    </div>
  );
}
