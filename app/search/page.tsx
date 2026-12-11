"use client";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { searchLessons } from "@/lib/search";
import { PATHS } from "@/lib/curriculum";

function Results() {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const hits = q.trim() ? searchLessons(q, 40) : [];
  return (
    <div>
      <h1>Search lessons</h1>
      {q.trim() ? (
        <p className="muted">
          {hits.length} result{hits.length === 1 ? "" : "s"} for “{q}” across all {PATHS.length} paths.
        </p>
      ) : (
        <p className="muted">Type in the search box above to search every lesson by title and content.</p>
      )}
      {hits.map((h) => (
        <Link key={`${h.pathId}/${h.lessonId}`} href={`/paths/${h.pathId}/lessons/${h.lessonId}`} className="lesson-row">
          <span>
            <strong>{h.title}</strong>
            <span className="muted" style={{ display: "block", fontSize: 13 }}>{h.summary}</span>
          </span>
          <span className="tag">{h.pathTitle}</span>
        </Link>
      ))}
      {q.trim() && hits.length === 0 && (
        <p>No lessons match. Try a single keyword like “loops”, “join”, or “pointers” — or browse the <Link href="/basics">Basics</Link>.</p>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<p className="muted" style={{ marginTop: 40 }}>Searching…</p>}>
      <Results />
    </Suspense>
  );
}
