"use client";

import { useEffect, useState } from "react";
import { Loader2, Mail } from "lucide-react";

export default function SignInForm({ onSuccess }: { onSuccess?: (email: string) => void }) {
  const [authMode, setAuthMode] = useState<"demo" | "google" | null>(null);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    fetch("/api/auth/session", { cache: "no-store" }).then(res => {
      if (!res.ok) throw new Error();
      return res.json();
    }).then(data => { if (active) setAuthMode(data.authMode); })
      .catch(() => { if (active) setError("Unable to load sign-in. Please refresh and try again."); });
    const oauthError = new URLSearchParams(window.location.search).get("authError");
    if (oauthError) setError(oauthError);
    return () => { active = false; };
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to sign in. Please try again.");
      if (onSuccess) onSuccess(result.email);
      else {
        const target = new URL(window.location.href);
        target.searchParams.delete("authError");
        window.location.assign(target.pathname + target.search);
      }
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to sign in. Please try again."); }
    finally { setLoading(false); }
  }

  const returnTo = () => window.location.pathname === "/" ? "/home" : window.location.pathname;
  return <form onSubmit={submit} className="space-y-4">
    {authMode === "demo" && <>
      <label htmlFor="company-email" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Company email</label>
      <div className="relative"><Mail className="absolute left-3 top-3.5 text-slate-400" size={18} /><input id="company-email" name="email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)} placeholder="you@company.com" className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3 pl-10 pr-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white" /></div>
    </>}
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {authMode === "google" ? <button type="button" onClick={() => window.location.assign(`/api/auth/google?returnTo=${encodeURIComponent(returnTo())}`)} className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white py-3 font-semibold text-slate-800 hover:bg-slate-50"><GoogleMark />Continue with Google</button> : <button type="submit" disabled={loading || !authMode} className="flex w-full items-center justify-center gap-3 rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{loading || !authMode ? <Loader2 size={18} className="animate-spin" /> : <GoogleMark />}{loading ? "Signing in..." : authMode ? "Continue with Google" : "Loading sign-in..."}</button>}
  </form>;
}

function GoogleMark() {
  return <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-base font-bold text-blue-600">G</span>;
}
