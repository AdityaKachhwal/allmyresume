"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function AccountActions() {
  const [word, setWord] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const remove = async () => {
    setBusy(true); setError("");
    const res = await fetch("/api/account", { method: "DELETE" }).catch(() => null);
    if (!res?.ok) { setBusy(false); return setError("Could not delete the account. Try again."); }
    await createClient().auth.signOut({ scope: "local" });
    window.location.assign("/login");
  };
  return (
    <>
      <section className="sheet"><h2>Export my data</h2><p>A JSON file with your account details and resumes. File links in it work for one hour.</p><a className="btn" href="/api/account/export" download>Export</a></section>
      <section className="sheet">
        <h2>Delete account</h2>
        <p>This permanently removes your files, records and account.</p>
        <label>Type DELETE to confirm <input className="fld" value={word} onChange={(e) => setWord(e.target.value)} /></label>
        <button className="btn primary" disabled={busy || word !== "DELETE"} onClick={remove}>Delete my account</button>
        {error && <p className="lerr" role="alert">{error}</p>}
      </section>
    </>
  );
}
