import SignInButton from "@/components/SignInButton";
import EmailAuth from "@/components/EmailAuth";
import { safeNext } from "@/lib/safe-next";

export const metadata = { title: "Sign in | AllMyResume" };

export default function LoginPage({ searchParams }: { searchParams: { next?: string; error?: string } }) {
  const next = safeNext(searchParams.next);
  return (
    <div className="login">
      <section className="lbrand" aria-hidden="true">
        <div className="brand"><span className="logo">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></svg>
        </span>AllMyResume</div>
        <div className="sheets"><i /><i /><i /></div>
        <p className="ltag">Every version of your career, in one place.</p>
      </section>
      <section className="lform">
        <div className="lcard">
          <h1>Welcome back</h1>
          <p>Sign in to open your resume library.</p>
          {searchParams.error && <p className="lerr" role="alert">Sign-in did not complete. Please try again.</p>}
          <SignInButton next={next} />
          <div className="or"><span>or use email</span></div>
          <EmailAuth next={next} />
          <p className="lnote">Your resumes are private to your account. Nobody else can see them unless you share a link.</p>
        </div>
      </section>
    </div>
  );
}
