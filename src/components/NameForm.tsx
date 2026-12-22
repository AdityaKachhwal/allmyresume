"use client";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

export default function NameForm({ current }: { current: string }) {
  const [name, setName] = useState(current.includes("@") ? "" : current);
  const [error, setError] = useState("");
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Enter your name.");
    const res = await createClient().auth.updateUser({ data: { full_name: name.trim() } });
    if (res.error) return setError("Could not save your name. Try again.");
    window.location.reload();
  };
  return (
    <form className="sheet" onSubmit={save}>
      <h2>Display name</h2>
      <input className="fld" aria-label="Display name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
      <button className="btn primary">Save</button>
      {error && <p className="lerr" role="alert">{error}</p>}
    </form>
  );
}
