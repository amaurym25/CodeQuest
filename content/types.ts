export type LessonLanguage = "python" | "javascript" | "sql" | "bash" | "c" | "concept";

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
  kind: "core" | "company" | "security";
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
}

export interface ResourceEntry {
  topic: string;
  pathId?: string;
  links: { label: string; url: string; note: string }[];
}
