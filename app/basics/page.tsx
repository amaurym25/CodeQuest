"use client";
import Link from "next/link";
import { useState } from "react";
import basics from "@/content/basics.json";
import type { BasicTopic } from "@/content/types";

const topics = basics as BasicTopic[];

export default function BasicsPage() {
  const [active, setActive] = useState(topics[0]?.id);
  const topic = topics.find((t) => t.id === active) ?? topics[0];
  return (
    <div>
      <h1>Basics — Everything in Simple Terms</h1>
      <p style={{ maxWidth: 720 }}>
        Brand new to coding? This tab explains every topic on the platform in plain, everyday language —
        what it is, a real-world analogy, one tiny example, and the jargon translated. When a topic clicks,
        jump straight into its full lesson.
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "16px 0" }}>
        {topics.map((t) => (
          <button key={t.id} className={`btn ${t.id === active ? "" : "secondary"} small`} onClick={() => setActive(t.id)}>
            {t.title}
          </button>
        ))}
      </div>
      {topic && (
        <div className="card">
          <div className="kicker">{topic.emojiFreeLabel}</div>
          <h2 style={{ marginTop: 4 }}>{topic.title}</h2>
          <p style={{ fontSize: 17 }}>{topic.simpleExplanation}</p>
          <div className="connections">
            <strong>Think of it like this:</strong>
            <p style={{ margin: "6px 0 0" }}>{topic.analogy}</p>
          </div>
          {topic.tinyExample && (
            <div>
              <h3>A tiny real example ({topic.tinyExample.language})</h3>
              <div className="md"><pre><code>{topic.tinyExample.code}</code></pre></div>
              <p>{topic.tinyExample.explanation}</p>
            </div>
          )}
          <h3>Jargon, translated</h3>
          <table className="simple">
            <tbody>
              {topic.glossary.map((g) => (
                <tr key={g.term}><td style={{ whiteSpace: "nowrap" }}><strong>{g.term}</strong></td><td>{g.plain}</td></tr>
              ))}
            </tbody>
          </table>
          {topic.pathId && topic.lessonId && (
            <p style={{ marginTop: 16 }}>
              Ready for the real thing?{" "}
              <Link href={`/paths/${topic.pathId}/lessons/${topic.lessonId}`}>Open the full lesson →</Link>{" "}
              or browse the <Link href={`/paths/${topic.pathId}`}>full path</Link>.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
