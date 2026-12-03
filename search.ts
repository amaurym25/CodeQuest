import { PATHS, allLessons } from "./curriculum";

/**
 * Client-side full-text search over all lesson content. The index is built
 * once from the content JSON (title + summary + objectives + body) and
 * scored simply: title hits weigh most, then summaries, then body text.
 */

export interface SearchEntry {
  pathId: string;
  pathTitle: string;
  lessonId: string;
  title: string;
  summary: string;
  haystack: string; // lowercased searchable text
}

export const SEARCH_INDEX: SearchEntry[] = (() => {
  const out: SearchEntry[] = [];
  for (const p of PATHS) {
    for (const l of allLessons(p)) {
      const bodyText = l.body.replace(/```[\s\S]*?```/g, " ").replace(/[#>*`]/g, " ");
      out.push({
        pathId: p.id,
        pathTitle: p.title,
        lessonId: l.id,
        title: l.title,
        summary: l.summary,
        haystack: `${l.title} ${l.summary} ${l.objectives.join(" ")} ${bodyText}`.toLowerCase(),
      });
    }
  }
  return out;
})();

export interface SearchHit extends SearchEntry {
  score: number;
}

export function searchLessons(query: string, limit = 30): SearchHit[] {
  const tokens = query.toLowerCase().split(/[^a-z0-9+#.]+/).filter((t) => t.length > 1);
  if (!tokens.length) return [];
  const hits: SearchHit[] = [];
  for (const e of SEARCH_INDEX) {
    let score = 0;
    const titleLc = e.title.toLowerCase();
    const summaryLc = e.summary.toLowerCase();
    for (const t of tokens) {
      if (titleLc.includes(t)) score += 10;
      if (summaryLc.includes(t)) score += 5;
      const idx = e.haystack.indexOf(t);
      if (idx >= 0) score += 1;
    }
    if (score > 0) hits.push({ ...e, score });
  }
  hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  return hits.slice(0, limit);
}
