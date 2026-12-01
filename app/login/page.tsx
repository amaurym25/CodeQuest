"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";
import { syncProgress } from "@/lib/progress";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) { setError("Accounts are not configured on this deployment yet."); return; }
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) { setError(error.message); return; }
    await syncProgress().catch(() => {});
    router.push("/");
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
      <h2 style={{ marginTop: 0 }}>Sign in</h2>
      <form onSubmit={submit} style={{ display: "grid", gap: 10 }}>
        <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p style={{ color: "var(--red)", margin: 0 }}>{error}</p>}
        <button className="btn" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
      <p className="muted">No account yet? <Link href="/signup">Sign up</Link></p>
    </div>
  );
}
