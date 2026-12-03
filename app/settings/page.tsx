"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";

export default function SettingsPage() {
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [profilePublic, setProfilePublic] = useState(false);
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) { setReady(true); return; }
    supabase.auth.getUser().then(async ({ data }) => {
      const user = data?.user;
      if (!user) { setReady(true); return; }
      setSignedIn(true);
      setUserId(user.id);
      setEmail(user.email ?? "");
      const { data: prof } = await supabase
        .from("profiles")
        .select("display_name, username, profile_public")
        .eq("id", user.id)
        .maybeSingle();
      if (prof) {
        setDisplayName(prof.display_name ?? "");
        setUsername(prof.username ?? "");
        setProfilePublic(Boolean(prof.profile_public));
      } else if (user.email) {
        setDisplayName(user.email.split("@")[0]);
      }
      setReady(true);
    }).catch(() => setReady(true));
  }, []);

  async function save() {
    const supabase = createClient();
    if (!supabase || !userId) return;
    const cleanUsername = username.trim().toLowerCase();
    if (cleanUsername && !/^[a-z0-9_]{3,20}$/.test(cleanUsername)) {
      setStatus("Username must be 3–20 characters: lowercase letters, numbers, or underscores.");
      return;
    }
    setSaving(true);
    setStatus("");
    const { error } = await supabase
      .from("profiles")
      .upsert(
        {
          id: userId,
          display_name: displayName.trim() || null,
          username: cleanUsername || null,
          profile_public: profilePublic,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );
    setSaving(false);
    if (error) {
      setStatus(
        error.message.includes("profiles_username_lower_idx") || error.code === "23505"
          ? "That username is taken — try another."
          : `Could not save: ${error.message}`
      );
      return;
    }
    setUsername(cleanUsername);
    setStatus("Saved.");
  }

  if (!ready) return <p className="muted" style={{ marginTop: 40 }}>Loading settings…</p>;

  if (!supabaseConfigured) {
    return (
      <div>
        <h1>Settings</h1>
        <p className="notice">
          Accounts aren&apos;t configured on this deployment, so there&apos;s no profile to edit.
          Your progress, streaks, XP, and reviews are saved in this browser. See DEPLOY.md to enable
          accounts with Supabase.
        </p>
      </div>
    );
  }

  if (!signedIn) {
    return (
      <div>
        <h1>Settings</h1>
        <p><Link href="/login">Sign in</Link> to edit your profile settings.</p>
      </div>
    );
  }

  return (
    <div>
      <h1>Settings</h1>
      <p className="muted">Signed in as {email}</p>
      <div className="card settings-card">
        <label className="settings-field">
          <span>Display name (shown on certificates and your profile)</span>
          <input type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={60} />
        </label>
        <label className="settings-field">
          <span>Username (your profile link: /u/username)</span>
          <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} maxLength={20} placeholder="e.g. amaury_codes" />
        </label>
        <label className="settings-toggle">
          <input type="checkbox" checked={profilePublic} onChange={(e) => setProfilePublic(e.target.checked)} />
          <span>
            <strong>Public profile</strong> — when on, anyone with your link can see your completed
            paths, capstones, badges, XP, and streak. Off by default; your email is never shown.
          </span>
        </label>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <button className="btn" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save settings"}</button>
          {status && <span className="muted">{status}</span>}
        </div>
        {profilePublic && username && (
          <p style={{ marginBottom: 0 }}>
            Your profile: <Link href={`/u/${username}`}>/u/{username}</Link>
          </p>
        )}
        {profilePublic && !username && (
          <p className="muted" style={{ marginBottom: 0 }}>Pick a username above so your profile link works.</p>
        )}
      </div>
    </div>
  );
}
