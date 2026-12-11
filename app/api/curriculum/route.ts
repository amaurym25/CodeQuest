import { NextResponse } from "next/server";
import { PATHS } from "@/lib/curriculum";

/**
 * GET /api/curriculum — the full curriculum (paths, modules, lessons with
 * bodies, exercises incl. tests, quizzes, connections) as JSON.
 *
 * This is the exact content the site already renders to every browser,
 * exposed as one document so companion clients (the CodeQuest VS Code
 * extension) can list and open lessons without scraping pages. Nothing
 * user-specific is in here, so the response is cache-friendly.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    { paths: PATHS },
    {
      headers: {
        "Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
      },
    }
  );
}
