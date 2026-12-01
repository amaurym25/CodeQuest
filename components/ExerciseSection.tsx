"use client";
import { useRef, useState } from "react";
import type { Lesson } from "@/content/types";
import CodeChecker from "./CodeChecker";
import TutorPanel from "./TutorPanel";

export default function ExerciseSection({ lesson, pathId }: { lesson: Lesson; pathId: string }) {
  const [code, setCode] = useState(lesson.exercise?.starterCode ?? "");
  const codeRef = useRef(code);
  codeRef.current = code;
  if (!lesson.exercise) return null;
  return (
    <div>
      <h2>Your turn: build it</h2>
      <CodeChecker
        language={lesson.language}
        exercise={lesson.exercise}
        pathId={pathId}
        lessonId={lesson.id}
        code={code}
        onCodeChange={setCode}
      />
      <TutorPanel
        lessonTitle={lesson.title}
        objectives={lesson.objectives}
        summary={lesson.summary}
        getCode={() => codeRef.current}
      />
    </div>
  );
}
