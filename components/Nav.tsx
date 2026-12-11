"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";
import { getLocalProgress, syncProgress } from "@/lib/progress";
import { TOTAL_LESSONS } from "@/lib/curriculum";
import SearchBox from "./SearchBox";

export default function Nav() {
  const [email, setEmail] = useState<string | null>(null);
  const [done, setDone] = useState(0);

  useEffect(() => {
    const local = getLocalProgress();
    setDone(Object.values(local).filter((v) => v.completed).length);
    const supabase = createClient();
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
    syncProgress().then((map) => setDone(Object.values(map).filter((v) => v.completed).length)).catch(() => {});
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setEmail(session?.user?.email ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function signOut() {
    const supabase = createClient();
    await supabase?.auth.signOut();
    setEmail(null);
  }

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link href="/" className="brand">
          <svg className="sparkle" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 1.8l2.4 7.1 7.1 2.4-7.1 2.4L12 20.8l-2.4-7.1-7.1-2.4 7.1-2.4L12 1.8zM19.5 15.6l.9 2.7 2.7.9-2.7.9-.9 2.7-.9-2.7-2.7-.9 2.7-.9.9-2.7z" />
          </svg>
          Code<span>Quest</span>
        </Link>
        <nav className="nav-links">
          <Link href="/">Paths</Link>
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/basics">Basics</Link>
          <Link href="/practice">Practice</Link>
          <Link href="/review">Review</Link>
          <Link href="/resources">Resources</Link>
          <Link href="/careers">Careers</Link>
          <Link href="/lab">Code Lab</Link>
        </nav>
        <SearchBox />
        <div className="nav-right">
          <span>{done}/{TOTAL_LESSONS} lessons</span>
          {supabaseConfigured ? (
            email ? (
              <>
                <span>{email}</span>
                <Link href="/settings">Settings</Link>
                <button className="btn secondary small" onClick={signOut}>Sign out</button>
              </>
            ) : (
              <>
                <Link href="/login">Sign in</Link>
                <Link href="/signup">Sign up</Link>
              </>
            )
          ) : (
            <span title="Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable accounts">Local mode</span>
          )}
        </div>
      </div>
    </header>
  );
}
