"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Lesson } from "@/content/types";
import { getProjectTrack } from "@/content/projects";
import { getLocalChoices, syncChoices, type ChoiceMap } from "@/lib/projects";

/**
 * The brief for a mini-project / capstone lesson, framed around the
 * learner's chosen project track for the path. The lesson's content and
 * checked exercise are unchanged — this card explains what the work
 * means for THEIR project (and says plainly when the checked exercise
 * is the path's worked example). Renders nothing for ordinary lessons.
 */
export default function ProjectBrief({ pathId, lesson }: { pathId: string; lesson: Lesson }) {
  const [choices, setChoices] = useState<ChoiceMap>({});
  useEffect(() => {
    setChoices(getLocalChoices());
    syncChoices().then(setChoices).catch(() => {});
  }, []);
  if (!lesson.isProject && !lesson.isCapstone) return null;
  const track = getProjectTrack(pathId, choices[pathId]);
  const brief = track?.briefs[lesson.id];

  if (!track || !brief) {
    return (
      <div className="card" style={{ marginTop: 16 }}>
        <strong>{lesson.isCapstone ? "Capstone lesson." : "Mini-project lesson."}</strong>{" "}
        <span className="muted">
          This path lets you choose what you&apos;re building toward — pick one of the 3 projects on
          the path page and this lesson will show a brief framed around your project.
        </span>{" "}
        <Link href={`/paths/${pathId}`}>Choose your project →</Link>
      </div>
    );
  }

  return (
    <div className="card" style={{ marginTop: 16, borderColor: "var(--primary)" }}>
      <div style={{ marginBottom: 6 }}>
        <span className="tag company">Your project</span>{" "}
        <strong>{track.name}</strong>{" "}
        <span className="tag">{track.difficulty}</span>
      </div>
      <p style={{ margin: 0 }}>{brief}</p>
      <p className="muted" style={{ fontSize: 13, marginBottom: 0, marginTop: 8 }}>
        The checked exercise below is the same for every project — the skills are the point.
        Building a different project? <Link href={`/paths/${pathId}`}>Switch on the path page</Link> —
        your progress and XP stay put.
      </p>
    </div>
  );
}
