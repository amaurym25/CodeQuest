import type { Lesson, Path } from "@/content/types";

/**
 * "Watch a breakdown" scripts: every lesson gets a short narrated
 * slideshow derived entirely from the lesson's own data — no generated
 * media files, nothing to store. Scenes:
 *   1. hook        — the lesson title + summary
 *   2. objectives  — one scene per "you can…" objective
 *   3. walkthrough — the lesson's first code example, or its key term
 *                    definitions when the lesson has no code
 *   4. recap       — the objectives restated as what you learned
 *   5. unlocks     — what this leads to (connections) + capstone role
 * The VideoBreakdown player narrates these with speechSynthesis when
 * available and falls back to timed auto-advance when it isn't.
 */

export interface VideoScene {
  kind: "hook" | "objective" | "code" | "terms" | "recap" | "unlocks";
  label: string;
  text: string;
  code?: string;
  codeLanguage?: string;
}

interface Fence {
  language: string;
  code: string;
}

export function extractFences(body: string): Fence[] {
  const fences: Fence[] = [];
  const re = /```(\w*)\n([\s\S]*?)```/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(body)) !== null) {
    fences.push({ language: m[1] || "text", code: m[2].replace(/\n$/, "") });
  }
  return fences;
}

/** Key terms in the house style: "- **Term** — definition" lines. */
export function extractTerms(body: string, max = 3): { term: string; definition: string }[] {
  const terms: { term: string; definition: string }[] = [];
  for (const line of body.split("\n")) {
    const m = line.match(/^\s*(?:[-*]|\d+\.)\s*\*\*(.+?)\*\*\s*[—–:-]\s*(.+)$/);
    if (m) {
      terms.push({ term: m[1].trim(), definition: m[2].trim() });
      if (terms.length >= max) break;
    }
  }
  return terms;
}

/** Rough markdown stripping so narration doesn't read symbols aloud. */
export function stripMarkdown(s: string): string {
  return s
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#+\s*/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildVideoScript(
  lesson: Lesson,
  path: Path,
  titleFor: (lessonId: string) => string
): VideoScene[] {
  const scenes: VideoScene[] = [];

  scenes.push({
    kind: "hook",
    label: "Welcome",
    text: `${lesson.title}. ${stripMarkdown(lesson.summary)}`,
  });

  lesson.objectives.forEach((objective, i) => {
    scenes.push({
      kind: "objective",
      label: `Goal ${i + 1} of ${lesson.objectives.length}`,
      text: `By the end of this lesson, you can: ${stripMarkdown(objective)}`,
    });
  });

  const fences = extractFences(lesson.body);
  if (fences.length > 0) {
    scenes.push({
      kind: "code",
      label: "Walkthrough",
      text: "Let's walk through an example from the lesson. Read it line by line, and predict what it does before you run it yourself.",
      code: fences[0].code,
      codeLanguage: fences[0].language,
    });
  } else {
    const terms = extractTerms(lesson.body);
    if (terms.length > 0) {
      scenes.push({
        kind: "terms",
        label: "Key terms",
        text: `Key terms from this lesson. ${terms.map((t) => `${stripMarkdown(t.term)}: ${stripMarkdown(t.definition)}`).join(" ")}`,
      });
    }
  }

  scenes.push({
    kind: "recap",
    label: "Recap",
    text: `Recap — in this lesson you learned to: ${lesson.objectives.map((o) => stripMarkdown(o)).join("; ")}.`,
  });

  const nextTitles = lesson.leadsTo.map((id) => titleFor(id)).filter(Boolean);
  scenes.push({
    kind: "unlocks",
    label: "What this unlocks",
    text:
      (nextTitles.length > 0
        ? `What this unlocks: you're now ready for ${nextTitles.join(", ")}. `
        : `This feeds straight into the capstone: ${path.capstoneTitle}. `) +
      stripMarkdown(lesson.capstoneRole),
  });

  return scenes;
}

/** Estimated on-screen time for a scene when narration is off or
 *  unavailable: ~155 words/minute reading speed, clamped, with extra
 *  time to read code line by line. */
export function estimatedSeconds(scene: VideoScene): number {
  const words = scene.text.split(/\s+/).filter(Boolean).length;
  let secs = words / 2.6;
  if (scene.code) secs += scene.code.split("\n").length * 0.9;
  return Math.min(30, Math.max(4, Math.round(secs)));
}
