"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import "@/components/share.css";

type Link = { token: string; expires_at: string | null; views: number; allow_download: boolean };
type Props = { id: string; name: string; onCreated: () => void };

export default function ShareButton({ id, name, onCreated }: Props) {
  const [open, setOpen] = useState(false);
  const [link, setLink] = useState<Link | null>(null);
  const [days, setDays] = useState(0);
  const [allow, setAllow] = useState(true);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setBusy(true); setError(""); setCopied(false);
    createClient().from("share_links").select("token,expires_at,views,allow_download")
      .eq("resume_id", id).is("revoked_at", null)
      .order("created_at", { ascending: false }).limit(1).maybeSingle()
      .then(({ data, error }) => {
        const l = data as Link | null;
        setLink(l && (!l.expires_at || new Date(l.expires_at) > new Date()) ? l : null);
        if (error) setError("Could not load your link. Close this and try again.");
        setBusy(false);
      });
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open, id]);

  const send = async (action: "create" | "revoke") => {
    setBusy(true); setError(""); setCopied(false);
    try {
      const res = await fetch(`/api/resumes/${id}/share`, { method: "POST", body: JSON.stringify({ action, days, allowDownload: allow }) });
      if (!res.ok) throw new Error();
      setLink((await res.json()).link);
      if (action === "create") onCreated();
    } catch { setError("That did not work. Try again."); }
    setBusy(false);
  };

  const url = link ? `${process.env.NEXT_PUBLIC_SITE_URL || window.location.origin}/s/${link.token}` : "";
  const text = encodeURIComponent(`My resume: ${url}`);
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); }
    catch { setError("Select the link and copy it."); }
  };

  return (
    <>
      <button className="btn" onClick={() => setOpen(true)}>Share</button>
      {open && (
        <div className="veil">
          <div className="modal share-box" role="dialog" aria-modal="true" aria-label="Share resume">
            <h2>Share “{name}”</h2>
            {error && <p className="lerr" role="alert">{error}</p>}
            {link ? (
              <>
                <input type="text" readOnly value={url} aria-label="Share link" onFocus={(e) => e.target.select()} />
                <p>
                  {link.expires_at ? `Expires ${new Date(link.expires_at).toLocaleDateString("en-IN")}.` : "Never expires."}{" "}
                  Downloads {link.allow_download ? "on" : "off"}. Views: {link.views}.
                </p>
                <div className="row">
                  <button className="btn primary" onClick={copy}>{copied ? "Copied" : "Copy link"}</button>
                  <a className="btn" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${text}`}>WhatsApp</a>
                  <a className="btn" target="_blank" rel="noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}>LinkedIn</a>
                  <a className="btn" href={`mailto:?subject=${encodeURIComponent(name)}&body=${text}`}>Email</a>
                </div>
                <button className="btn" disabled={busy} onClick={() => send("revoke")}>Turn off link</button>
              </>
            ) : (
              <>
                <label>Link expires
                  <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
                    <option value={0}>Never</option><option value={7}>In 7 days</option><option value={30}>In 30 days</option>
                  </select>
                </label>
                <label><input type="checkbox" checked={allow} onChange={(e) => setAllow(e.target.checked)} /> Allow download</label>
                <button className="btn primary" disabled={busy} onClick={() => send("create")}>Create link</button>
              </>
            )}
            <button className="btn" onClick={() => setOpen(false)}>Close</button>
          </div>
        </div>
      )}
    </>
  );
}
