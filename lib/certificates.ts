import { createClient } from "./supabase/client";

/**
 * Certificates of completion. When Supabase is configured, certificates
 * live in the `certificates` table: the row's UUID is the public
 * verification link (anyone with the link can view it — the row contains
 * only a display name, a path id, and a date; see migration 002).
 * In local mode, certificates are stored in localStorage and viewable
 * only in the same browser.
 */

export interface CertRecord {
  id: string;
  pathId: string;
  displayName: string;
  issuedAt: string;
}

const LOCAL_KEY = "codequest-certificates-v1";

function getLocalCerts(): CertRecord[] {
  try {
    const v = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function setLocalCerts(certs: CertRecord[]) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(certs));
  } catch { /* storage unavailable */ }
}

function newLocalId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `cert-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
}

/** Issue (or fetch the existing) certificate for a completed path. */
export async function issueCertificate(pathId: string, displayName: string): Promise<CertRecord | null> {
  const supabase = createClient();
  if (supabase) {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;
    if (user) {
      const { data: existing } = await supabase
        .from("certificates")
        .select("id, path_id, display_name, issued_at")
        .eq("user_id", user.id)
        .eq("path_id", pathId)
        .maybeSingle();
      if (existing) {
        return { id: existing.id, pathId: existing.path_id, displayName: existing.display_name, issuedAt: existing.issued_at };
      }
      const { data, error } = await supabase
        .from("certificates")
        .insert({ user_id: user.id, path_id: pathId, display_name: displayName })
        .select("id, path_id, display_name, issued_at")
        .single();
      if (error || !data) return null;
      return { id: data.id, pathId: data.path_id, displayName: data.display_name, issuedAt: data.issued_at };
    }
  }
  const local = getLocalCerts();
  const found = local.find((c) => c.pathId === pathId);
  if (found) return found;
  const cert: CertRecord = { id: newLocalId(), pathId, displayName, issuedAt: new Date().toISOString() };
  local.push(cert);
  setLocalCerts(local);
  return cert;
}

export async function listMyCertificates(): Promise<CertRecord[]> {
  const supabase = createClient();
  if (supabase) {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;
    if (user) {
      const { data, error } = await supabase
        .from("certificates")
        .select("id, path_id, display_name, issued_at")
        .eq("user_id", user.id)
        .order("issued_at", { ascending: true });
      if (!error && data) {
        return data.map((r) => ({ id: r.id, pathId: r.path_id, displayName: r.display_name, issuedAt: r.issued_at }));
      }
    }
  }
  return getLocalCerts();
}

/** Public lookup by certificate id (works signed-out via the public-read
 *  policy); falls back to this browser's local certificates. */
export async function getCertificate(id: string): Promise<CertRecord | null> {
  const supabase = createClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("certificates")
      .select("id, path_id, display_name, issued_at")
      .eq("id", id)
      .maybeSingle();
    if (!error && data) {
      return { id: data.id, pathId: data.path_id, displayName: data.display_name, issuedAt: data.issued_at };
    }
  }
  return getLocalCerts().find((c) => c.id === id) ?? null;
}
