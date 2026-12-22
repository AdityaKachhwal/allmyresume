"use client";
import { useEffect, useState, type FormEvent } from "react";
import Sidebar from "@/components/Sidebar";
import { createClient } from "@/lib/supabase/client";
import { COLORS, grad, mono } from "@/lib/look";
import { BUCKET, MAX_FILE_BYTES, MIME, TAGS, type Format, type Resume, type Tag } from "@/lib/types";

async function api(url: string, init?: RequestInit) {
  const res = await fetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Try again.");
  return data;
}

export default function Library({ initial, name, email, avatar }: { initial: Resume[]; name: string; email: string; avatar?: string }) {
  const [list, setList] = useState(initial);
  const [tag, setTag] = useState<Tag | "All">("All");
  const [sort, setSort] = useState<"recent" | "name">("recent");
  const [file, setFile] = useState<File | null>(null);
  const [open, setOpen] = useState(false);
  const [doomed, setDoomed] = useState<Resume | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [picked, setPicked] = useState<Tag>("General");

  const start = (f: File | null) => { setFile(f); setPicked("General"); setOpen(true); };
  const run = async (job: () => Promise<void>) => {
    setBusy(true);
    try { await job(); } catch (e) { setToast(e instanceof Error ? e.message : "Something went wrong."); }
    setBusy(false);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); setDoomed(null); }
    };
    const over = (e: DragEvent) => e.preventDefault();
    const drop = (e: DragEvent) => { e.preventDefault(); const f = e.dataTransfer?.files[0]; if (f) start(f); };
    window.addEventListener("keydown", key);
    window.addEventListener("dragover", over);
    window.addEventListener("drop", drop);
    return () => { window.removeEventListener("keydown", key); window.removeEventListener("dragover", over); window.removeEventListener("drop", drop); };
  }, []);

  const upload = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    run(async () => {
      if (!file) throw new Error("Choose a file first.");
      const format: Format | null = /\.pdf$/i.test(file.name) ? "PDF" : /\.docx$/i.test(file.name) ? "DOCX" : null;
      if (!format) throw new Error("Choose a PDF or DOCX file.");
      if (file.size > MAX_FILE_BYTES) throw new Error("The file must be 10 MB or smaller.");
      const { path, token } = await api("/api/resumes/upload-url", { method: "POST", body: JSON.stringify({ fileName: file.name, size: file.size }) });
      const db = createClient();
      const sent = await db.storage.from(BUCKET).uploadToSignedUrl(path, token, new File([file], file.name, { type: MIME[format] }));
      if (sent.error) throw new Error("Upload failed. Try again.");
      const { data, error } = await db.from("resumes").insert({
        name: String(form.get("name")).trim(), description: String(form.get("description")).trim(), tag: picked,
        format, file_name: file.name.slice(-255), file_size: file.size, storage_path: path,
      }).select().single();
      if (error) { await db.storage.from(BUCKET).remove([path]); throw new Error("Could not save the resume. Try again."); }
      setList((l) => [data as Resume, ...l]);
      setOpen(false);
      setToast("Resume uploaded.");
    });
  };

  const pin = (r: Resume) => run(async () => {
    const { error } = await createClient().from("resumes").update({ pinned: !r.pinned }).eq("id", r.id);
    if (error) throw new Error("Could not update the pin.");
    setList((l) => l.map((x) => (x.id === r.id ? { ...x, pinned: !r.pinned } : x)));
  });
  const download = (r: Resume) => run(async () => {
    const { url } = await api(`/api/resumes/${r.id}/download`);
    window.location.assign(url);
    setList((l) => l.map((x) => (x.id === r.id ? { ...x, downloads: x.downloads + 1 } : x)));
  });
  const remove = (r: Resume) => run(async () => {
    await api(`/api/resumes/${r.id}`, { method: "DELETE" });
    setList((l) => l.filter((x) => x.id !== r.id));
    setDoomed(null);
    setToast("Resume deleted.");
  });

  const shown = list
    .filter((r) => tag === "All" || r.tag === tag)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || (sort === "name" ? a.name.localeCompare(b.name) : b.created_at.localeCompare(a.created_at)));
  const stats = [["Resumes", list.length], ["Downloads", list.reduce((n, r) => n + r.downloads, 0)], ["Links shared", list.reduce((n, r) => n + r.shares, 0)], ["Pinned", list.filter((r) => r.pinned).length]];

  return (
    <div className="app">
      <Sidebar name={name} email={email} avatar={avatar} resumes={list} />
      <main className="main">
        <header className="bar row">
          <h1>My resumes</h1>
          <button className="btn primary" onClick={() => start(null)}>Upload Resume</button>
        </header>
        <div className="stage" id="top">
          <section className="banner">
            <h2>Welcome, {name.split(" ")[0]}</h2>
            <div className="row">{stats.map(([label, n]) => <div key={label}><b>{n}</b>{label}</div>)}</div>
          </section>
          {list.length === 0 ? (
            <section className="hero">
              <div className="sheets" aria-hidden="true"><i /><i /><i /></div>
              <h2>Every version of your career, in one place.</h2>
              <button className="btn primary" onClick={() => start(null)}>Upload your first resume</button>
            </section>
          ) : (
            <>
              <div className="row tools">
                {(["All", ...TAGS] as const).map((t) => <button key={t} className="chip" aria-pressed={tag === t} onClick={() => setTag(t)}>{t}</button>)}
                <select className="chip" value={sort} onChange={(e) => setSort(e.target.value as "recent" | "name")} aria-label="Sort">
                  <option value="recent">Most recent</option><option value="name">Name</option>
                </select>
              </div>
              {shown.length === 0 && <p>No resumes match. Choose All.</p>}
              <div className="tiles">
                {shown.map((r) => (
                  <article key={r.id} id={`r-${r.id}`} className="tile">
                    <div className="thumb" style={{ background: grad(r.id) }}>{mono(r.name)}</div>
                    <a className="open" href={`/resume/${r.id}`}>{r.name}</a>
                    <p>{r.description}</p>
                    <span style={{ color: COLORS[r.tag] }}>{r.tag}, {r.format}</span>
                    <div className="row">
                      <button className="btn" disabled={busy} onClick={() => download(r)}>Download</button>
                      <button className="btn" disabled={busy} aria-pressed={r.pinned} onClick={() => pin(r)}>{r.pinned ? "★ Pinned" : "☆ Pin"}</button>
                      <button className="btn" onClick={() => setDoomed(r)}>Delete</button>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </main>
      {open && (
        <div className="veil">
          <form className="modal eform" onSubmit={upload} role="dialog" aria-modal="true" aria-label="Upload resume">
            <h2>Upload resume</h2>
            <label>File (PDF or DOCX, up to 10 MB)<input type="file" accept=".pdf,.docx" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></label>
            {file && <small>Selected: {file.name}</small>}
            <label>Name<input className="fld" name="name" required maxLength={60} /></label>
            <label>Purpose (optional)<input className="fld" name="description" maxLength={160} /></label>
            <div className="row tools">{TAGS.map((t) => <button type="button" key={t} className="chip" aria-pressed={picked === t} onClick={() => setPicked(t)}>{t}</button>)}</div>
            <div className="row"><button type="button" className="btn" onClick={() => setOpen(false)}>Cancel</button><button className="btn primary" disabled={busy}>{busy ? "Uploading…" : "Upload"}</button></div>
          </form>
        </div>
      )}
      {doomed && (
        <div className="veil">
          <div className="modal" role="alertdialog" aria-modal="true" aria-label="Delete resume">
            <h2>Delete “{doomed.name}”?</h2>
            <p>The file is removed permanently.</p>
            <div className="row"><button className="btn" onClick={() => setDoomed(null)}>Cancel</button><button className="btn primary" disabled={busy} onClick={() => remove(doomed)}>Delete</button></div>
          </div>
        </div>
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
