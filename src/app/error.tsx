"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div style={{ padding: 30 }}><p>Could not load your resumes.</p><button className="btn" onClick={reset}>Try again</button></div>;
}
