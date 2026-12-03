"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { searchLessons, type SearchHit } from "@/lib/search";

export default function SearchBox() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [hits, setHits] = useState<SearchHit[]>([]);
  const router = useRouter();
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  function onChange(v: string) {
    setQ(v);
    if (v.trim().length >= 2) {
      setHits(searchLessons(v, 6));
      setOpen(true);
    } else {
      setHits([]);
      setOpen(false);
    }
  }

  function go() {
    if (!q.trim()) return;
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <div className="search-box" ref={boxRef}>
      <input
        type="search"
        value={q}
        placeholder="Search lessons…"
        aria-label="Search lessons"
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => q.trim().length >= 2 && setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter") go();
          if (e.key === "Escape") setOpen(false);
        }}
      />
      {open && (
        <div className="search-results">
          {hits.length === 0 && <div className="search-empty">No lessons match “{q}”.</div>}
          {hits.map((h) => (
            <Link
              key={`${h.pathId}/${h.lessonId}`}
              href={`/paths/${h.pathId}/lessons/${h.lessonId}`}
              className="search-hit"
              onClick={() => setOpen(false)}
            >
              <strong>{h.title}</strong>
              <span className="muted">{h.pathTitle} · {h.summary}</span>
            </Link>
          ))}
          {hits.length > 0 && (
            <button className="search-all" onClick={go}>See all results →</button>
          )}
        </div>
      )}
    </div>
  );
}
