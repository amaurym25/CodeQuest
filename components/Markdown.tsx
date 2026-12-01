import React from "react";

/** Minimal, dependency-free Markdown renderer covering the subset the
 *  curriculum uses: #/##/### headings, paragraphs, - lists, ``` code fences,
 *  `inline code`, **bold**, and [links](url). */
export default function Markdown({ text }: { text: string }) {
  const blocks: React.ReactNode[] = [];
  const lines = text.split("\n");
  let i = 0;
  let key = 0;
  const inline = (s: string): React.ReactNode[] => {
    const parts = s.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
    return parts.map((p, j) => {
      if (p.startsWith("`") && p.endsWith("`")) return <code key={j}>{p.slice(1, -1)}</code>;
      if (p.startsWith("**") && p.endsWith("**")) return <strong key={j}>{p.slice(2, -2)}</strong>;
      const link = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (link) return <a key={j} href={link[2]} target="_blank" rel="noreferrer">{link[1]}</a>;
      return <React.Fragment key={j}>{p}</React.Fragment>;
    });
  };
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) { buf.push(lines[i]); i++; }
      i++;
      blocks.push(<pre key={key++}><code>{buf.join("\n")}</code></pre>);
      continue;
    }
    if (line.startsWith("### ")) { blocks.push(<h3 key={key++}>{inline(line.slice(4))}</h3>); i++; continue; }
    if (line.startsWith("## ")) { blocks.push(<h2 key={key++}>{inline(line.slice(3))}</h2>); i++; continue; }
    if (line.startsWith("# ")) { blocks.push(<h2 key={key++}>{inline(line.slice(2))}</h2>); i++; continue; }
    if (line.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].startsWith("- ")) { items.push(lines[i].slice(2)); i++; }
      blocks.push(<ul key={key++}>{items.map((it, j) => <li key={j}>{inline(it)}</li>)}</ul>);
      continue;
    }
    if (line.trim() === "") { i++; continue; }
    const buf: string[] = [line];
    i++;
    while (i < lines.length && lines[i].trim() !== "" && !lines[i].startsWith("#") && !lines[i].startsWith("```") && !lines[i].startsWith("- ")) {
      buf.push(lines[i]); i++;
    }
    blocks.push(<p key={key++}>{inline(buf.join(" "))}</p>);
  }
  return <div className="md">{blocks}</div>;
}
