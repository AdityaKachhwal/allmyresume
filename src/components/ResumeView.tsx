"use client";
import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import { createClient } from "@/lib/supabase/client";
import { COLORS, grad } from "@/lib/look";
import type { Resume } from "@/lib/types";
import ShareButton from "@/components/ShareButton";

type Props = { list: Resume[]; initial: Resume; preview?: string; name: string; email: string; avatar?: string };
const day = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export default function ResumeView({ list, initial, preview, name, email, avatar }: Props) {
  const [r, setR] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState("");

  const run = async (job: () => Promise<void>) => {
    setBusy(true); setError("");
    try { await job(); } catch { setError("That did not work. Try again."); }
    setBusy(false);
  };
  const pin = () => run(async () => {
    const res = await createClient().from("resumes").update({ pinned: !r.pinned }).eq("id", r.id);
    if (res.error) throw res.error;
    setR({ ...r, pinned: !r.pinned });
  });
  const download = () => run(async () => {
    const res = await fetch(`/api/resumes/${r.id}/download`);
    if (!res.ok) throw new Error();
    window.location.assign((await res.json()).url);
    setR({ ...r, downloads: r.downloads + 1 });
  });
  const remove = () => run(async () => {
    const res = await fetch(`/api/resumes/${r.id}`, { method: "DELETE" });
    if (!res.ok) throw new Error();
    window.location.assign("/");
  });
  const size = r.file_size < 1048576 ? `${Math.ceil(r.file_size / 1024)} KB` : `${(r.file_size / 1048576).toFixed(1)} MB`;
  const details = [["File name", r.file_name], ["Format", r.format], ["Size", size], ["Added", day(r.created_at)], ["Last updated", day(r.updated_at)], ["Downloads", r.downloads], ["Links shared", r.shares]];

  return (
    <div className="app">
      <Sidebar name={name} email={email} avatar={avatar} current={r.id} resumes={list.map((x) => (x.id === r.id ? r : x))} />
      <main className="main">
        <header className="bar row">
          <h1>{r.name}</h1>
          <div className="row">
            <button className="btn" disabled={busy} aria-pressed={r.pinned} onClick={pin}>{r.pinned ? "★ Pinned" : "☆ Pin"}</button>
            <button className="btn" disabled={busy} onClick={() => setConfirm(true)}>Delete</button>
            <button className="btn primary" disabled={busy} onClick={download}>Download</button>
            <ShareButton id={r.id} name={r.name} onCreated={() => setR((prev) => ({ ...prev, shares: prev.shares + 1 }))} />
          </div>
        </header>
        <div className="stage">
          {error && <p className="lerr" role="alert">{error}</p>}
          <article className="sheet">
            <div className="band" style={{ background: grad(r.id) }} />
            <div className="glyph" style={{ background: grad(r.id) }}>{r.format}</div>
            <span style={{ color: COLORS[r.tag] }}>{r.tag}</span>
            <h2>{r.name}</h2>
            <p>{r.description}</p>
            <dl>{details.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </article>
          {preview ? (
            <>
              <p><a href={preview} target="_blank" rel="noreferrer">Open the PDF in a new tab</a></p>
              <iframe className="preview" src={preview} title={`Preview of ${r.name}`} />
            </>
          ) : (
            <p className="sheet">{r.format === "DOCX" ? "Word files can't be previewed here. Download the file to open it." : "Preview is unavailable. Reload the page or download the file."}</p>
          )}
        </div>
      </main>
      {confirm && (
        <div className="veil">
          <div className="modal" role="alertdialog" aria-modal="true" aria-label="Delete resume">
            <h2>Delete “{r.name}”?</h2>
            <p>The file is removed permanently.</p>
            <div className="row"><button className="btn" onClick={() => setConfirm(false)}>Cancel</button><button className="btn primary" disabled={busy} onClick={remove}>Delete</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
