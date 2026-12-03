import basics from "@/content/basics.json";
import authoredRaw from "@/content/flashcards.json";
import type { BasicTopic } from "@/content/types";
import { PATHS, allLessons } from "./curriculum";
import { createClient } from "./supabase/client";
import { todayStr, recordActivity } from "./gamification";

/**
 * Flashcard deck + SM-2-lite spaced repetition.
 *
 * The deck is built from three sources, all derived from real curriculum
 * content:
 *  1. Basics glossaries (plain-language term definitions).
 *  2. Authored key-term cards for the SWE / DE paths (content/flashcards.json).
 *  3. Programmatic extraction: sentences in lesson bodies of the form
 *     "**Term** is/are/means …" — a strict pattern, so extraction stays
 *     honest (it yields a modest number of high-precision cards).
 * Card ids are stable strings so per-user review state survives edits.
 */

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  source: string; // human label: where this card came from
  pathId?: string;
  lessonId?: string;
}

interface AuthoredCard {
  pathId: string;
  lessonId: string;
  front: string;
  back: string;
}

function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);
}

function extractFromLesson(pathId: string, lessonTitle: string, lessonId: string, body: string): Flashcard[] {
  const text = body.replace(/```[\s\S]*?```/g, " ").replace(/\n+/g, " ");
  const re = /\*\*([A-Za-z][^*]{1,50})\*\*\s+(is|are|means|refers to)\s+([^.!?]{15,200})[.!?]/g;
  const out: Flashcard[] = [];
  const seen = new Set<string>();
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const term = m[1].trim();
    const key = term.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const def = `${term} ${m[2]} ${m[3]}`.replace(/\s+/g, " ").replace(/[`#]/g, "").trim();
    if (def.length < 30 || def.length > 230) continue;
    out.push({
      id: `x:${pathId}:${lessonId}:${slug(term)}`,
      front: `What is “${term}”?`,
      back: def.charAt(0).toUpperCase() + def.slice(1) + ".",
      source: lessonTitle,
      pathId,
      lessonId,
    });
    if (out.length >= 4) break;
  }
  return out;
}

export const DECK: Flashcard[] = (() => {
  const cards: Flashcard[] = [];
  for (const topic of basics as BasicTopic[]) {
    for (const g of topic.glossary) {
      cards.push({
        id: `basics:${topic.id}:${slug(g.term)}`,
        front: `In plain terms: what is a “${g.term}”?`,
        back: g.plain,
        source: `Basics · ${topic.title}`,
      });
    }
  }
  for (const c of authoredRaw as AuthoredCard[]) {
    cards.push({
      id: `auth:${c.pathId}:${c.lessonId}:${slug(c.front)}`,
      front: c.front,
      back: c.back,
      source: "Key terms",
      pathId: c.pathId,
      lessonId: c.lessonId,
    });
  }
  for (const p of PATHS) {
    for (const l of allLessons(p)) {
      cards.push(...extractFromLesson(p.id, l.title, l.id, l.body));
    }
  }
  const seen = new Set<string>();
  return cards.filter((c) => (seen.has(c.id) ? false : (seen.add(c.id), true)));
})();

export const CARD_BY_ID: Record<string, Flashcard> = Object.fromEntries(DECK.map((c) => [c.id, c]));

/* ------------------------------------------------------------ SM-2-lite */

export interface ReviewState {
  ease: number;
  interval: number; // days
  reps: number;
  due: string; // YYYY-MM-DD
}

export type ReviewMap = Record<string, ReviewState>;
export type Grade = "again" | "good" | "easy";

export function gradeCard(prev: ReviewState | undefined, grade: Grade, today = todayStr()): ReviewState {
  const ease = prev?.ease ?? 2.5;
  const interval = prev?.interval ?? 0;
  const reps = prev?.reps ?? 0;
  const addDays = (base: string, n: number) => {
    const d = new Date(base + "T12:00:00");
    d.setDate(d.getDate() + n);
    return todayStr(d);
  };
  if (grade === "again") {
    return { ease: Math.max(1.3, ease - 0.2), interval: 0, reps: 0, due: today };
  }
  if (grade === "good") {
    const next = reps === 0 ? 1 : reps === 1 ? 3 : Math.max(1, Math.round(interval * ease));
    return { ease, interval: next, reps: reps + 1, due: addDays(today, next) };
  }
  // easy
  const next = reps === 0 ? 4 : Math.max(4, Math.round(interval * ease * 1.3));
  return { ease: Math.min(2.8, ease + 0.15), interval: next, reps: reps + 1, due: addDays(today, next) };
}

/** Due reviews first (oldest due first), then up to `newCap` brand-new cards. */
export function buildQueue(map: ReviewMap, today = todayStr(), newCap = 10, totalCap = 25): Flashcard[] {
  const due = DECK.filter((c) => map[c.id] && map[c.id].due <= today)
    .sort((a, b) => (map[a.id].due < map[b.id].due ? -1 : 1));
  const fresh = DECK.filter((c) => !map[c.id]).slice(0, newCap);
  return [...due, ...fresh].slice(0, totalCap);
}

export function dueCount(map: ReviewMap, today = todayStr()): number {
  return DECK.filter((c) => map[c.id] && map[c.id].due <= today).length;
}

export function newCount(map: ReviewMap): number {
  return DECK.filter((c) => !map[c.id]).length;
}

/* -------------------------------------------------------------- storage */

const REVIEW_KEY = "codequest-review-v1";
const REVIEW_COUNT_KEY = "codequest-review-count-v1";

export function getLocalReviewState(): ReviewMap {
  try {
    return JSON.parse(localStorage.getItem(REVIEW_KEY) || "{}") as ReviewMap;
  } catch {
    return {};
  }
}

function setLocalReviewState(map: ReviewMap) {
  try {
    localStorage.setItem(REVIEW_KEY, JSON.stringify(map));
  } catch { /* storage unavailable */ }
}

export function getLocalReviewsGraded(): number {
  try {
    return Number(localStorage.getItem(REVIEW_COUNT_KEY) || 0) || 0;
  } catch {
    return 0;
  }
}

export async function applyGrade(cardId: string, grade: Grade): Promise<ReviewMap> {
  const map = getLocalReviewState();
  const next = gradeCard(map[cardId], grade);
  map[cardId] = next;
  setLocalReviewState(map);
  try {
    localStorage.setItem(REVIEW_COUNT_KEY, String(getLocalReviewsGraded() + 1));
  } catch { /* storage unavailable */ }
  void recordActivity().catch(() => {});
  const supabase = createClient();
  if (supabase) {
    const { data } = await supabase.auth.getUser();
    const user = data?.user;
    if (user) {
      await supabase.from("review_state").upsert(
        {
          user_id: user.id,
          card_id: cardId,
          ease: next.ease,
          interval_days: next.interval,
          reps: next.reps,
          due_date: next.due,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,card_id" }
      );
    }
  }
  return map;
}

export async function syncReviewState(): Promise<ReviewMap> {
  const local = getLocalReviewState();
  const supabase = createClient();
  if (!supabase) return local;
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) return local;
  const { data, error } = await supabase
    .from("review_state")
    .select("card_id, ease, interval_days, reps, due_date, updated_at")
    .eq("user_id", user.id);
  if (error || !data) return local;
  const merged: ReviewMap = { ...local };
  for (const row of data) {
    const cur = merged[row.card_id];
    // Keep whichever side has seen the card more (higher reps wins; the
    // local grade counter is not synced, so this is a heuristic merge).
    if (!cur || (row.reps ?? 0) >= cur.reps) {
      merged[row.card_id] = {
        ease: row.ease ?? 2.5,
        interval: row.interval_days ?? 0,
        reps: row.reps ?? 0,
        due: String(row.due_date),
      };
    }
  }
  for (const [cardId, st] of Object.entries(merged)) {
    const row = data.find((r) => r.card_id === cardId);
    if (!row || row.reps !== st.reps || String(row.due_date) !== st.due) {
      await supabase.from("review_state").upsert(
        {
          user_id: user.id, card_id: cardId, ease: st.ease,
          interval_days: st.interval, reps: st.reps, due_date: st.due,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,card_id" }
      );
    }
  }
  setLocalReviewState(merged);
  return merged;
}
