import type { Path, Lesson } from "@/content/types";
import swe from "@/content/software-engineering.json";
import de from "@/content/data-engineering.json";
import cyber from "@/content/cybersecurity.json";
import ibm from "@/content/ibm.json";
import google from "@/content/google.json";
import meta from "@/content/meta.json";
import microsoft from "@/content/microsoft.json";
import spacex from "@/content/spacex.json";

export const PATHS: Path[] = [
  swe as Path,
  de as Path,
  cyber as Path,
  ibm as Path,
  google as Path,
  meta as Path,
  microsoft as Path,
  spacex as Path,
];

export function getPath(pathId: string): Path | undefined {
  return PATHS.find((p) => p.id === pathId);
}

export function getLesson(
  pathId: string,
  lessonId: string
): { path: Path; lesson: Lesson; moduleTitle: string; indexInPath: number } | undefined {
  const path = getPath(pathId);
  if (!path) return undefined;
  let idx = 0;
  for (const mod of path.modules) {
    for (const lesson of mod.lessons) {
      if (lesson.id === lessonId) return { path, lesson, moduleTitle: mod.title, indexInPath: idx };
      idx++;
    }
  }
  return undefined;
}

export function allLessons(path: Path): Lesson[] {
  return path.modules.flatMap((m) => m.lessons);
}

export function lessonTitleById(id: string): string {
  for (const p of PATHS) {
    for (const m of p.modules) {
      for (const l of m.lessons) if (l.id === id) return l.title;
    }
  }
  return id;
}

export function lessonPathId(id: string): string | undefined {
  for (const p of PATHS) {
    for (const m of p.modules) {
      for (const l of m.lessons) if (l.id === id) return p.id;
    }
  }
  return undefined;
}

export const TOTAL_LESSONS = PATHS.reduce((n, p) => n + allLessons(p).length, 0);
