"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Msg = { kind: "error" | "ok"; text: string } | null;

function friendly(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "Email or password is incorrect.";
  if (m.includes("not confirmed")) return "Please confirm your email first. Check your inbox for the link.";
  if (m.includes("rate limit")) return "Too many emails were sent recently. Please wait a few minutes and try again.";
  if (m.includes("already registered")) return "An account with this email already exists. Try signing in.";
  return message;
}

export default function EmailAuth({ next }: { next: string }) {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (mode === "up" && !name.trim()) return setMsg({ kind: "error", text: "Enter your name." });
    if (!/^\S+@\S+\.\S+$/.test(email)) return setMsg({ kind: "error", text: "Enter a valid email address." });
    if (password.length < 8) return setMsg({ kind: "error", text: "Use at least 8 characters for your password." });
    setBusy(true);
    const supabase = createClient();
    if (mode === "up") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name.trim() }, emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
      });
      setBusy(false);
      if (error) return setMsg({ kind: "error", text: friendly(error.message) });
      if (data.session) return window.location.assign(next); // email confirmation turned off in Supabase
      if (data.user && data.user.identities?.length === 0)
        return setMsg({ kind: "error", text: "An account with this email already exists. Try signing in." });
      setMsg({ kind: "ok", text: "Almost there. We sent a confirmation link to your email. Open it to finish creating your account." });
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setBusy(false);
        return setMsg({ kind: "error", text: friendly(error.message) });
      }
      window.location.assign(next);
    }
  }

  return (
    <form className="eform" onSubmit={submit} noValidate>
      <div className="etabs" role="tablist">
        <button type="button" role="tab" aria-selected={mode === "in"} onClick={() => { setMode("in"); setMsg(null); }}>Sign in</button>
        <button type="button" role="tab" aria-selected={mode === "up"} onClick={() => { setMode("up"); setMsg(null); }}>Create account</button>
      </div>
      {mode === "up" && (
        <>
          <label htmlFor="nm">Name</label>
          <input id="nm" className="fld" autoComplete="name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
        </>
      )}
      <label htmlFor="em">Email</label>
      <input id="em" className="fld" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
      <label htmlFor="pw">Password</label>
      <div className="pwrap">
        <input id="pw" className="fld" type={show ? "text" : "password"} autoComplete={mode === "up" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
        <button type="button" className="eye" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>{show ? "Hide" : "Show"}</button>
      </div>
      {msg && <p className={msg.kind === "error" ? "lerr" : "lok"} role="alert">{msg.text}</p>}
      <button className="pbtn" disabled={busy}>{busy ? "Please wait..." : mode === "up" ? "Create account" : "Sign in"}</button>
    </form>
  );
}
