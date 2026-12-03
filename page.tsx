"use client";
import { useEffect, useState } from "react";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";
import Dashboard from "@/components/Dashboard";
import Landing from "@/components/Landing";

/**
 * Root: signed-out visitors (when accounts are configured) get the landing
 * page; signed-in learners — and everyone in local mode — get the dashboard.
 */
export default function Home() {
  const [view, setView] = useState<"loading" | "landing" | "dashboard">("loading");

  useEffect(() => {
    if (!supabaseConfigured) {
      setView("dashboard");
      return;
    }
    const supabase = createClient();
    if (!supabase) {
      setView("dashboard");
      return;
    }
    let alive = true;
    supabase.auth.getUser().then(({ data }) => {
      if (alive) setView(data.user ? "dashboard" : "landing");
    }).catch(() => { if (alive) setView("landing"); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setView(session?.user ? "dashboard" : "landing");
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, []);

  if (view === "loading") return <p className="muted" style={{ marginTop: 40 }}>Loading CodeQuest…</p>;
  return view === "landing" ? <Landing /> : <Dashboard />;
}
