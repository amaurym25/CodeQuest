import { NextRequest, NextResponse } from "next/server";

/**
 * Hints-only tutor endpoint (integration point).
 *
 * If ANTHROPIC_API_KEY is set in the environment, the tutor calls the
 * Anthropic API under a hard system prompt: hints, Socratic questions, and
 * pointers to lesson concepts ONLY — it must refuse to provide solutions,
 * completed code, or direct answers to the exercise.
 *
 * If no key is configured, it returns scaffolded self-help hints derived
 * from the lesson's objectives, preserving the same contract offline.
 */
const SYSTEM_PROMPT = `You are the CodeQuest tutor. Your ONLY job is to help the learner get unstuck with HINTS.

Hard rules, no exceptions:
- NEVER write the solution, completed code, or the direct answer to the exercise.
- NEVER complete a partially-written function or query for the learner.
- If the learner asks for the answer or solution, politely decline and offer a hint instead.
- Give: a guiding question, a pointer to the relevant concept in the lesson, a smaller sub-problem to try, or a suggestion for a tiny experiment they can run.
- You may show a tiny generic example of a language feature (unrelated to the exercise's actual answer) if it clarifies a concept.
- Keep replies short: at most ~120 words.`;

export async function POST(req: NextRequest) {
  const { lessonTitle, objectives, summary, code, question } = await req.json();
  const key = process.env.ANTHROPIC_API_KEY;

  if (!key) {
    const objs = Array.isArray(objectives) ? objectives : [];
    const hint = [
      `Tutor (offline mode — set ANTHROPIC_API_KEY to enable the live AI tutor). Work through these prompts for "${lessonTitle}":`,
      "",
      "1. Restate the exercise in your own words: what goes in, what must come out?",
      objs.length ? `2. Which of this lesson's objectives is the exercise really testing? (${objs[0]})` : "2. Which concept from the lesson is the exercise really testing?",
      "3. Shrink the problem: can you solve it for the smallest possible input first?",
      "4. Test one piece of your current code on its own and compare what it does with what you expected. Where they differ is where the bug lives.",
      question ? `\nAbout your question ("${question}"): break it into the smallest sub-question you can answer from the lesson text, and start there.` : "",
    ].filter(Boolean).join("\n");
    return NextResponse.json({ hint, mode: "offline" });
  }

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-5",
        max_tokens: 400,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: `Lesson: ${lessonTitle}\nLesson summary: ${summary}\nObjectives: ${(objectives || []).join("; ")}\n\nLearner's current code:\n\`\`\`\n${(code || "").slice(0, 4000)}\n\`\`\`\n\nLearner's question: ${question || "(no specific question — give a hint about the next step)"}`,
          },
        ],
      }),
    });
    if (!res.ok) throw new Error(`Tutor API error ${res.status}`);
    const data = await res.json();
    const text = (data.content || []).filter((b: { type: string }) => b.type === "text").map((b: { text: string }) => b.text).join("\n");
    return NextResponse.json({ hint: text || "Try isolating the smallest piece of your code that behaves unexpectedly, and test just that piece.", mode: "ai" });
  } catch {
    return NextResponse.json({
      hint: "The live tutor could not be reached. Fallback hint: run your code on the smallest input you can think of, print the intermediate values, and compare them with what the lesson says they should be.",
      mode: "fallback",
    });
  }
}
