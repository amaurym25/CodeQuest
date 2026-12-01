import resources from "@/content/resources.json";
import type { ResourceEntry } from "@/content/types";
import Link from "next/link";

const entries = resources as ResourceEntry[];

export default function ResourcesPage() {
  return (
    <div>
      <h1>Resources</h1>
      <p style={{ maxWidth: 720 }}>
        Notes and websites to learn more about everything taught on CodeQuest — official documentation and
        primary sources first, organized by the topics in the paths.
      </p>
      {entries.map((entry) => (
        <section key={entry.topic} className="card" style={{ marginBottom: 14 }}>
          <h3 style={{ marginTop: 0 }}>
            {entry.topic}
            {entry.pathId && (
              <span className="muted" style={{ fontSize: 13, marginLeft: 10 }}>
                <Link href={`/paths/${entry.pathId}`}>Open the path →</Link>
              </span>
            )}
          </h3>
          <ul style={{ marginBottom: 0 }}>
            {entry.links.map((l) => (
              <li key={l.url} style={{ marginBottom: 6 }}>
                <a href={l.url} target="_blank" rel="noreferrer">{l.label}</a>
                <span className="muted"> — {l.note}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
