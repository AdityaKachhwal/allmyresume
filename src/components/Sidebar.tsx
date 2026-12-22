type Props = { name: string; email: string; avatar?: string };

export default function Sidebar({ name, email, avatar }: Props) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return (
    <aside className="side" aria-label="Navigation">
      <div className="brand">
        <span className="logo" aria-hidden="true">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
            <path d="M14 3v5h5M9 13h6M9 17h4" />
          </svg>
        </span>
        AllMyResume
      </div>
      <p className="hint">Your resumes will appear here once you upload them.</p>
      <div className="grow" />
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
  );
}
