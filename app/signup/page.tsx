"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) { setError("Accounts are not configured on this deployment yet."); return; }
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({ email, password });
    setBusy(false);
    if (error) { setError(error.message); return; }
    if (data.session) { router.push("/"); return; }
    setNotice("Account created. If email confirmation is enabled on the project, check your inbox to confirm, then sign in.");
  }

  if (!supabaseConfigured) {
    return (
      <div className="card" style={{ maxWidth: 520, marginTop: 30 }}>
        <h2 style={{ marginTop: 0 }}>Accounts not configured</h2>
        <p className="muted">
          This deployment is running in local mode: progress saves in your browser. To enable accounts,
          set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (see DEPLOY.md).
        </p>
        <Link href="/">← Back to paths</Link>
      </div>
    );
  }

  return (
    <div className="card" style={{ maxWidth: 520, marginTop: 30 }}>
      <h2 style={{ marginTop: 0 }}>Create your account</h2>
      <form onSubmit={submit} style={{ display: "grid", gap: 10 }}>
        <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="password" required minLength={6} placeholder="Password (6+ characters)" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p style={{ color: "var(--red)", margin: 0 }}>{error}</p>}
        {notice && <p className="notice">{notice}</p>}
        <button className="btn" disabled={busy}>{busy ? "Creating…" : "Sign up"}</button>
      </form>
      <p className="muted">Already have an account? <Link href="/login">Sign in</Link></p>
    </div>
  );
}
