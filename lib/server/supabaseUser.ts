import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * A Supabase client that acts AS the user who presented the bearer token:
 * PostgREST calls carry the user's JWT, so Row Level Security applies
 * exactly as it does for the browser client. There is deliberately no
 * service-role key anywhere in this flow — the API can only ever touch
 * the caller's own rows.
 *
 * Returns null when Supabase isn't configured on the server (local mode),
 * in which case authenticated API routes answer 401: without accounts
 * there is nothing to verify a token against.
 */
export function createUserClient(accessToken: string): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return null;
  return createClient(url, anon, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
