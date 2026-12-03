import { createClient } from "./supabase/client";

/**
 * Project choices: which of a path's 3 project tracks a learner is
 * building toward, per path. Stored in localStorage always (works in
 * local mode and signed-out), and mirrored to the `project_choices`
 * table when signed in (see migration 002 / 003). Choices are pure
 * framing: progress, XP and certificates are per-PATH and never read
 * this data, so switching projects can't disturb them.
 */

const LOCAL_KEY = "codequest-project-choices-v1";

export interface ChoiceMap {
  [pathId: string]: string; // pathId -> projectId
}

export function getLocalChoices(): ChoiceMap {
  try {
    const v = JSON.parse(localStorage.getItem(LOCAL_KEY) || "{}");
    return v && typeof v === "object" && !Array.isArray(v) ? (v as ChoiceMap) : {};
  } catch {
    return {};
  }
}

function setLocalChoices(map: ChoiceMap) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(map));
  } catch { /* storage unavailable */ }
}

/** Merge remote choices (Supabase) into local and return the union.
 *  Remote wins on conflict (it's the cross-device source of truth);
 *  local-only choices are pushed up. Mirrors syncProgress. */
export async function syncChoices(): Promise<ChoiceMap> {
  const local = getLocalChoices();
  const supabase = createClient();
  if (!supabase) return local;
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) return local;
  const { data, error } = await supabase
    .from("project_choices")
    .select("path_id, project_id")
    .eq("user_id", user.id);
  if (error || !data) return local;
  const merged: ChoiceMap = { ...local };
  for (const row of data) merged[row.path_id] = row.project_id;
  for (const [pathId, projectId] of Object.entries(merged)) {
    const exists = data.some((r) => r.path_id === pathId && r.project_id === projectId);
    if (!exists) {
      await supabase.from("project_choices").upsert(
        { user_id: user.id, path_id: pathId, project_id: projectId, updated_at: new Date().toISOString() },
        { onConflict: "user_id,path_id" }
      );
    }
  }
  setLocalChoices(merged);
  return merged;
}

/** Set (or change) the chosen project for a path. Writes local first so
 *  the UI updates instantly, then mirrors to Supabase when signed in. */
export async function setProjectChoice(pathId: string, projectId: string): Promise<ChoiceMap> {
  const map = getLocalChoices();
  map[pathId] = projectId;
  setLocalChoices(map);
  const supabase = createClient();
  if (supabase) {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;
    if (user) {
      await supabase.from("project_choices").upsert(
        { user_id: user.id, path_id: pathId, project_id: projectId, updated_at: new Date().toISOString() },
        { onConflict: "user_id,path_id" }
      );
    }
  }
  return map;
}
