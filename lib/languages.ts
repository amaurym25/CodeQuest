import type { CodeLanguage, Lesson, LessonExercise, PracticeProblem } from "@/content/types";

/**
 * Lesson language switching.
 *
 * An exercise is authored in one original language (the lesson's own
 * starter/tests). Some exercises also carry a hand-translated variant in the
 * other switchable language (Python ↔ JavaScript), with its own starter code
 * and its own faithfully translated test set.
 *
 * A variant is only offered to learners when BOTH the exercise variant and
 * the body's translated code examples exist for that language (bodyVariants
 * is always written — possibly with zero fence replacements — when a variant
 * is authored), so the picker never promises a language the content does
 * not really support. SQL, C, Java, and C++ lessons stay in their language:
 * those languages are the lesson itself, not a preference.
 */

export const CODE_LANGUAGES: CodeLanguage[] = ["python", "javascript"];

export const LANGUAGE_LABEL: Record<CodeLanguage, string> = {
  python: "Python",
  javascript: "JavaScript",
};

const PREF_KEY = "codequest-lang-pref-v1";

/** The learner's last chosen language, remembered across lessons/pages. */
export function getPreferredLanguage(): CodeLanguage | null {
  try {
    const v = localStorage.getItem(PREF_KEY);
    return v === "python" || v === "javascript" ? v : null;
  } catch {
    return null;
  }
}

export function setPreferredLanguage(lang: CodeLanguage) {
  try {
    localStorage.setItem(PREF_KEY, lang);
  } catch { /* storage unavailable */ }
}

/**
 * The language an exercise was authored in. Lessons labelled "bash" or
 * "concept" author Python exercises (the harness runs them as Python — see
 * lib/harness.ts), so their original coding language is Python.
 */
export function originalLanguage(lesson: Lesson): CodeLanguage | "sql" | "c" | "java" | "cpp" {
  if (lesson.language === "python" || lesson.language === "javascript") return lesson.language;
  if (lesson.language === "sql") return "sql";
  if (lesson.language === "c" || lesson.language === "java" || lesson.language === "cpp") return lesson.language;
  return "python"; // bash / concept lessons author Python exercises
}

/** Languages the picker may offer for this lesson (original first). */
export function switchableLanguages(lesson: Lesson): CodeLanguage[] {
  if (!lesson.exercise) return [];
  const orig = originalLanguage(lesson);
  if (orig !== "python" && orig !== "javascript") return [];
  const out: CodeLanguage[] = [orig];
  for (const lang of CODE_LANGUAGES) {
    if (lang === orig) continue;
    if (lesson.exercise.variants?.[lang] && lesson.bodyVariants?.[lang]) out.push(lang);
  }
  return out;
}

/** The exercise (prompt/starter/tests) for a chosen language. */
export function exerciseFor(lesson: Lesson, lang: CodeLanguage): { language: CodeLanguage | "sql" | "c" | "java" | "cpp"; exercise: LessonExercise } {
  const ex = lesson.exercise!;
  const orig = originalLanguage(lesson);
  if (lang === orig || !ex.variants?.[lang]) {
    return { language: orig, exercise: ex };
  }
  const v = ex.variants[lang]!;
  return {
    language: lang,
    exercise: {
      prompt: v.prompt ?? ex.prompt,
      starterCode: v.starterCode,
      tests: v.tests,
      sqlTables: ex.sqlTables,
    },
  };
}

/* ------------------------------ practice -------------------------------- */

export function problemLanguages(problem: PracticeProblem): CodeLanguage[] {
  if (problem.language !== "python" && problem.language !== "javascript") return [];
  const out: CodeLanguage[] = [problem.language];
  for (const lang of CODE_LANGUAGES) {
    if (lang !== problem.language && problem.variants?.[lang]) out.push(lang);
  }
  return out;
}

export function problemExerciseFor(
  problem: PracticeProblem,
  lang: CodeLanguage
): { language: CodeLanguage; exercise: LessonExercise } {
  if (lang === problem.language || !problem.variants?.[lang]) {
    return {
      language: (problem.language === "javascript" ? "javascript" : "python"),
      exercise: { prompt: "", starterCode: problem.starterCode, tests: problem.tests, sqlTables: problem.sqlTables },
    };
  }
  const v = problem.variants[lang]!;
  return {
    language: lang,
    exercise: { prompt: "", starterCode: v.starterCode, tests: v.tests, sqlTables: problem.sqlTables },
  };
}
