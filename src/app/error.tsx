"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="doc" id="content"><h1>Something went wrong</h1><p>Please try again.</p><button className="btn" onClick={reset}>Try again</button></main>;
}
