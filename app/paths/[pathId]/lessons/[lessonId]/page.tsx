import Link from "next/link";
import { notFound } from "next/navigation";
import { getLesson, allLessons, lessonTitleById, lessonPathId } from "@/lib/curriculum";
import Markdown from "@/components/Markdown";
import ExerciseSection from "@/components/ExerciseSection";
import ProjectBrief from "@/components/ProjectBrief";
import QuizSection from "@/components/QuizSection";
import MarkReadButton from "@/components/MarkReadButton";
import VideoBreakdown from "@/components/VideoBreakdown";

export default async function LessonPage({ params }: { params: Promise<{ pathId: string; lessonId: string }> }) {
  const { pathId, lessonId } = await params;
  const found = getLesson(pathId, lessonId);
  if (!found) notFound();
  const { path, lesson, moduleTitle } = found;
  const flat = allLessons(path);
  const idx = flat.findIndex((l) => l.id === lesson.id);
  const prev = idx > 0 ? flat[idx - 1] : null;
  const next = idx < flat.length - 1 ? flat[idx + 1] : null;

  const connectionLink = (id: string) => {
    const pid = lessonPathId(id) ?? path.id;
    return (
      <Link key={id} href={`/paths/${pid}/lessons/${id}`}>{lessonTitleById(id)}</Link>
    );
  };

  return (
    <div>
      <p className="muted">
        <Link href={`/paths/${path.id}`}>← {path.title}</Link> · {moduleTitle} · {lesson.minutes} min
      </p>
      <h1>{lesson.title}</h1>
      <p style={{ fontSize: 17 }}>{lesson.summary}</p>

      <div className="card">
        <strong>By the end of this lesson you can:</strong>
        <ul style={{ marginBottom: 0 }}>
          {lesson.objectives.map((o, i) => <li key={i}>{o}</li>)}
        </ul>
      </div>

      <VideoBreakdown lesson={lesson} path={path} />

      <div className="connections">
        <strong>How this lesson connects</strong>
        <p style={{ margin: "6px 0" }}>
          <strong>Builds on:</strong>{" "}
          {lesson.buildsOn.length ? lesson.buildsOn.map((id, i) => (
            <span key={id}>{i > 0 ? ", " : ""}{connectionLink(id)}</span>
          )) : "Nothing — this is a starting point."}
        </p>
        <p style={{ margin: "6px 0" }}>
          <strong>Leads to:</strong>{" "}
          {lesson.leadsTo.length ? lesson.leadsTo.map((id, i) => (
            <span key={id}>{i > 0 ? ", " : ""}{connectionLink(id)}</span>
          )) : "The capstone and beyond."}
        </p>
        <p style={{ margin: "6px 0 0" }}>
          <strong>Role in the capstone ({path.capstoneTitle}):</strong> {lesson.capstoneRole}
        </p>
      </div>

      <ProjectBrief pathId={path.id} lesson={lesson} />

      {lesson.exercise ? (
        <ExerciseSection lesson={lesson} pathId={path.id} />
      ) : (
        <>
          <Markdown text={lesson.body} />
          <div className="card" style={{ marginTop: 24 }}>
          <strong>Reading lesson.</strong>
          <p className="muted" style={{ marginBottom: 0 }}>
            This lesson is conceptual — there is no exercise to check. Make sure the ideas connect
            with the panel above, then continue to the next lesson.
          </p>
          <MarkReadButton pathId={path.id} lessonId={lesson.id} />
          </div>
        </>
      )}

      {lesson.quiz && lesson.quiz.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <QuizSection lesson={lesson} pathId={path.id} />
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 36, gap: 12, flexWrap: "wrap" }}>
        {prev ? <Link href={`/paths/${path.id}/lessons/${prev.id}`}>← {prev.title}</Link> : <span />}
        {next ? <Link href={`/paths/${path.id}/lessons/${next.id}`}>{next.title} →</Link> : <Link href={`/paths/${path.id}`}>Back to path →</Link>}
      </div>
    </div>
  );
}
