export type LessonLanguage = "python" | "javascript" | "sql" | "bash" | "c" | "java" | "cpp" | "concept";

/** Languages a learner can switch between for an exercise. Python and
 *  JavaScript are the two fully runnable, testable languages in the browser
 *  harness, so variants exist only between them. */
export type CodeLanguage = "python" | "javascript";

/** One language's version of an exercise: its own starter code and test set
 *  (test calls/expectations are written in that language's syntax/format). */
export interface ExerciseVariant {
  starterCode: string;
  tests: LessonTest[];
  /** Optional replacement prompt when the original prompt names the other
   *  language (e.g. "Write a Python program that…"). */
  prompt?: string;
}

export interface LessonTest {
  name: string;
  /** stdout: run the program and compare printed output. function: evaluate `call` after the code and compare its result. query: run the SQL and compare result rows. */
  type: "stdout" | "function" | "query";
  /** For stdout tests: text fed to the program's stdin, one value per line */
  input?: string;
  /** For function tests: expression to evaluate, e.g. "add(2, 3)" */
  call?: string;
  /** Expected stdout (trimmed) for stdout tests, or expected return value rendered as text for function tests */
  expected?: string;
  /** For query tests: expected rows as arrays of cell values (order-insensitive unless ordered=true) */
  expectedRows?: (string | number | null)[][];
  ordered?: boolean;
}

export interface LessonExercise {
  prompt: string;
  starterCode: string;
  tests: LessonTest[];
  /** Tables provided to SQL exercises, keyed by table name; each row is an object. */
  sqlTables?: Record<string, Record<string, string | number | null>[]>;
  /** Alternate-language versions of this exercise, keyed by language. The
   *  exercise's own fields remain the original (default) language version. */
  variants?: Partial<Record<CodeLanguage, ExerciseVariant>>;
}

export interface QuizQuestion {
  question: string;
  choices: string[];
  /** Index into choices of the correct answer. */
  answer: number;
  /** Shown after answering: why the correct answer is right. */
  explanation?: string;
}

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  language: LessonLanguage;
  summary: string;
  objectives: string[];
  /** Optional end-of-lesson multiple-choice check (3–5 questions). */
  quiz?: QuizQuestion[];
  /** "How this lesson connects" */
  buildsOn: string[]; // lesson ids
  leadsTo: string[]; // lesson ids
  capstoneRole: string;
  /** Markdown lesson body */
  body: string;
  /** Translated code examples for the body, per switchable language: maps a
   *  fence index (0-based, counting every fenced block in `body` in order)
   *  to the replacement code for that fence in the variant language. Only
   *  present for lessons whose body examples were actually translated — the
   *  language picker is offered only when this (and the exercise variant)
   *  cover the lesson. */
  bodyVariants?: Partial<Record<CodeLanguage, { fences: Record<string, string> }>>;
  exercise?: LessonExercise;
  isProject?: boolean;
  isCapstone?: boolean;
}

export interface Module {
  id: string;
  title: string;
  summary: string;
  lessons: Lesson[];
}

export interface Path {
  id: string;
  title: string;
  tagline: string;
  description: string;
  kind: "core" | "company" | "security" | "language";
  company?: string;
  capstoneTitle: string;
  capstoneDescription: string;
  modules: Module[];
}

export interface BasicTopic {
  id: string;
  title: string;
  emojiFreeLabel: string;
  simpleExplanation: string;
  analogy: string;
  tinyExample?: { language: string; code: string; explanation: string };
  glossary: { term: string; plain: string }[];
  pathId?: string;
  lessonId?: string;
}

export interface PracticeProblem {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  topics: string[];
  companies: string[];
  language: LessonLanguage;
  prompt: string;
  starterCode: string;
  tests: LessonTest[];
  helpLinks: { label: string; url: string }[];
  /** Tables provided to SQL problems, keyed by table name. */
  sqlTables?: Record<string, Record<string, string | number | null>[]>;
  /** Alternate-language versions of this problem (starter + tests). */
  variants?: Partial<Record<CodeLanguage, ExerciseVariant>>;
}

export interface ResourceEntry {
  topic: string;
  pathId?: string;
  links: { label: string; url: string; note: string }[];
}

/** One staged milestone of a project track, mapped onto an existing module
 *  of the path: completing that module checks the milestone off. */
export interface ProjectMilestone {
  moduleId: string;
  text: string;
}

/** A learner-selectable project track for a path. The path's lessons,
 *  exercises and checkers are shared by all tracks — a track changes the
 *  framing (what you're building toward), the milestone map, and the brief
 *  shown on mini-project/capstone lessons, never the checked skills. */
export interface ProjectTrack {
  id: string;
  name: string;
  /** 2–3 sentence pitch shown on the picker card. */
  pitch: string;
  difficulty: "Guided" | "Standard" | "Stretch";
  /** The concrete final deliverable ("what you'll ship"). */
  deliverable: string;
  /** One milestone per module of the path, in module order. */
  milestones: ProjectMilestone[];
  /** Per-lesson briefs for the path's mini-project and capstone lessons,
   *  keyed by lesson id. Where a lesson's checked exercise is the path's
   *  original worked example, the brief says so plainly and maps the skill
   *  onto this track. */
  briefs: Record<string, string>;
}
