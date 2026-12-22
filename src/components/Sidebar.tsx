"use client";
import { useEffect, useRef, useState } from "react";
import { COLORS, grad, mono } from "@/lib/look";
import type { Resume } from "@/lib/types";

type Props = { name: string; email: string; avatar?: string; resumes: Resume[]; current?: string };

export default function Sidebar({ name, email, avatar, resumes, current }: Props) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => {
    try { const t = localStorage.getItem("theme"); if (t) document.documentElement.dataset.theme = t; } catch {}
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "/" && !(e.target as HTMLElement).matches("input,textarea")) { e.preventDefault(); setOpen(true); setTimeout(() => box.current?.focus(), 50); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const toggle = () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch {}
  };
  const found = resumes.filter((r) => `${r.name} ${r.description} ${r.tag}`.toLowerCase().includes(q.trim().toLowerCase()));
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return (
    <>
    <button className="menu" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>☰</button>
    {open && <div className="scrim" onClick={() => setOpen(false)} />}
    <aside className={open ? "side open" : "side"} aria-label="Navigation">
      <div className="brand">
        <span className="logo" aria-hidden="true">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
            <path d="M14 3v5h5M9 13h6M9 17h4" />
          </svg>
        </span>
        All My Resumes
      </div>
      <input ref={box} className="find" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search (press /)" aria-label="Search resumes" />
      <nav className="slist">
        <a className="item" href="/" aria-current={current ? undefined : "page"}>Overview</a>
        <p className="head">My Resumes</p>
        {found.map((r) => (
          <a key={r.id} className="item" href={`/resume/${r.id}`} aria-current={current === r.id ? "page" : undefined}>
            <span className="mono" style={{ background: grad(r.id) }}>{mono(r.name)}</span>
            <span className="text">{r.name}<small>{r.format} <em style={{ color: COLORS[r.tag] }}>{r.tag}</em></small></span>
            {r.pinned && <span aria-label="Pinned">★</span>}
          </a>
        ))}
        {found.length === 0 && <p className="head">{q ? "No matches" : "Nothing uploaded yet"}</p>}
      </nav>
      <div className="grow" />
      <a className="foot" href="/settings">Settings</a>
      <a className="foot" href="/about">About Us</a>
      <button className="theme" onClick={toggle}>◐ Switch theme</button>
      <div className="me">
        {avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="av" src={avatar} alt="" referrerPolicy="no-referrer" />
        ) : (
          <span className="av">{initials || "?"}</span>
        )}
        <div className="who">
          <b>{name}</b>
          <small>{email}</small>
        </div>
        <form action="/auth/signout" method="post">
          <button className="out" aria-label="Sign out" title="Sign out">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></svg>
          </button>
        </form>
      </div>
    </aside>
    </>
  );
}
