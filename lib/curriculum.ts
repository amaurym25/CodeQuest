import type { Path, Lesson } from "@/content/types";
import swe from "@/content/software-engineering.json";
import de from "@/content/data-engineering.json";
import ml from "@/content/machine-learning.json";
import devops from "@/content/devops.json";
import mobile from "@/content/mobile.json";
import aws from "@/content/aws.json";
import azure from "@/content/azure.json";
import cyber from "@/content/cybersecurity.json";
import ibm from "@/content/ibm.json";
import google from "@/content/google.json";
import meta from "@/content/meta.json";
import microsoft from "@/content/microsoft.json";
import amazon from "@/content/amazon.json";
import apple from "@/content/apple.json";
import netflix from "@/content/netflix.json";
import nvidia from "@/content/nvidia.json";
import spacex from "@/content/spacex.json";
import java from "@/content/java.json";
import python from "@/content/python.json";
import javascript from "@/content/javascript.json";
import cpp from "@/content/cpp.json";
import sql from "@/content/sql.json";

export const PATHS: Path[] = [
  swe as Path,
  de as Path,
  ml as Path,
  devops as Path,
  mobile as Path,
  aws as Path,
  azure as Path,
  cyber as Path,
  ibm as Path,
  google as Path,
  meta as Path,
  microsoft as Path,
  amazon as Path,
  apple as Path,
  netflix as Path,
  nvidia as Path,
  spacex as Path,
  java as Path,
  python as Path,
  javascript as Path,
  cpp as Path,
  sql as Path,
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
