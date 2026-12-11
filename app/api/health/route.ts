import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Health / keep-warm endpoint. An external pinger (or a curious visitor)
 * can hit this to keep the Supabase project active on the free tier,
 * where projects pause after about a week of inactivity.
 *
 * Contract: ALWAYS 200. When Supabase isn't configured, reports local
 * mode. When it is configured, runs a trivial head-count query against
 * `profiles`; any failure is reported as db: "unreachable" — still 200,
 * because this endpoint's job is reporting warmth, not gating traffic.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await createClient().catch(() => null);
  if (!supabase) {
    return NextResponse.json({ ok: true, mode: "local", db: "not-configured" });
  }
  try {
    const { count, error } = await supabase
      .from("profiles")
      .select("id", { count: "exact", head: true });
    if (error) {
      return NextResponse.json({ ok: true, mode: "supabase", db: "unreachable", detail: error.message });
    }
    return NextResponse.json({ ok: true, mode: "supabase", db: "ok", profiles: count ?? 0 });
  } catch (err) {
    return NextResponse.json({
      ok: true,
      mode: "supabase",
      db: "unreachable",
      detail: err instanceof Error ? err.message : String(err),
    });
  }
}
