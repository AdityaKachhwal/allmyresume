export default function Doc({ title, parts }: { title: string; parts: [string, string][] }) {
  return (
    <main className="doc" id="content">
      <a href="/">← AllMyResume</a>
      <h1>{title}</h1>
      {parts.map(([h, p]) => <section key={h}><h2>{h}</h2><p>{p}</p></section>)}
      <nav><a href="/about">About</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></nav>
    </main>
  );
}
