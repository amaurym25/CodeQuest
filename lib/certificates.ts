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
  /** The project track the learner had selected for this path when the
   *  certificate was issued (certificates are per-PATH; this is a
   *  recorded detail, not a separate credential). Absent when no track
   *  was selected or the database predates migration 002/003. */
  projectName?: string;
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

/** Issue (or fetch the existing) certificate for a completed path.
 *  `projectName` records the learner's chosen project track at issue
 *  time; an already-issued certificate is returned unchanged. */
export async function issueCertificate(pathId: string, displayName: string, projectName?: string): Promise<CertRecord | null> {
  const supabase = createClient();
  if (supabase) {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;
    if (user) {
      const existing = await selectCert(supabase, "user_id", user.id, pathId);
      if (existing) return existing;
      const row: Record<string, unknown> = { user_id: user.id, path_id: pathId, display_name: displayName };
      if (projectName) row.project_name = projectName;
      let { data, error } = await supabase
        .from("certificates")
        .insert(row)
        .select("id, path_id, display_name, issued_at, project_name")
        .single();
      if (error && projectName) {
        // Database predates the project_name column — issue without it.
        delete row.project_name;
        ({ data, error } = await supabase
          .from("certificates")
          .insert(row)
          .select("id, path_id, display_name, issued_at")
          .single());
      }
      if (error || !data) return null;
      return toRecord(data);
    }
  }
  const local = getLocalCerts();
  const found = local.find((c) => c.pathId === pathId);
  if (found) return found;
  const cert: CertRecord = { id: newLocalId(), pathId, displayName, issuedAt: new Date().toISOString() };
  if (projectName) cert.projectName = projectName;
  local.push(cert);
  setLocalCerts(local);
  return cert;
}

interface CertRow {
  id: string;
  path_id: string;
  display_name: string;
  issued_at: string;
  project_name?: string | null;
}

function toRecord(r: CertRow): CertRecord {
  const rec: CertRecord = { id: r.id, pathId: r.path_id, displayName: r.display_name, issuedAt: r.issued_at };
  if (r.project_name) rec.projectName = r.project_name;
  return rec;
}

/** Fetch one certificate row by (owner column, owner id[, path]) with a
 *  fallback for databases that don't have project_name yet. */
async function selectCert(
  supabase: NonNullable<ReturnType<typeof createClient>>,
  column: "user_id" | "id",
  value: string,
  pathId?: string
): Promise<CertRecord | null> {
  const build = (cols: string) => {
    let q = supabase.from("certificates").select(cols).eq(column, value);
    if (pathId) q = q.eq("path_id", pathId);
    return q.maybeSingle();
  };
  const withProject = await build("id, path_id, display_name, issued_at, project_name");
  if (!withProject.error && withProject.data) return toRecord(withProject.data as unknown as CertRow);
  if (withProject.error) {
    const legacy = await build("id, path_id, display_name, issued_at");
    if (!legacy.error && legacy.data) return toRecord(legacy.data as unknown as CertRow);
  }
  return null;
}

export async function listMyCertificates(): Promise<CertRecord[]> {
  const supabase = createClient();
  if (supabase) {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;
    if (user) {
      const withProject = await supabase
        .from("certificates")
        .select("id, path_id, display_name, issued_at, project_name")
        .eq("user_id", user.id)
        .order("issued_at", { ascending: true });
      const res = withProject.error
        ? await supabase
            .from("certificates")
            .select("id, path_id, display_name, issued_at")
            .eq("user_id", user.id)
            .order("issued_at", { ascending: true })
        : withProject;
      if (!res.error && res.data) return (res.data as unknown as CertRow[]).map(toRecord);
    }
  }
  return getLocalCerts();
}

/** Public lookup by certificate id (works signed-out via the public-read
 *  policy); falls back to this browser's local certificates. */
export async function getCertificate(id: string): Promise<CertRecord | null> {
  const supabase = createClient();
  if (supabase) {
    const found = await selectCert(supabase, "id", id);
    if (found) return found;
  }
  return getLocalCerts().find((c) => c.id === id) ?? null;
}
