import Sidebar from "@/components/Sidebar";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const meta = user?.user_metadata ?? {};
  const name = (meta.full_name || meta.name || user?.email || "You") as string;
  const avatar = (meta.avatar_url || meta.picture) as string | undefined;

  return (
    <div className="app">
      <Sidebar name={name} email={user?.email ?? ""} avatar={avatar} />
      <main className="main">
        <header className="bar">
          <h1>Welcome, {name.split(" ")[0]}</h1>
          <p>You are signed in. Your library is private to you.</p>
        </header>
        <div className="stage">
          <section className="hero">
            <div className="sheets" aria-hidden="true"><i /><i /><i /></div>
            <h2>Every version of your career, in one place.</h2>
            <p>Upload your resumes once. Find, download and share the right one in seconds.</p>
            <div className="feat">
              <div><b>Organize</b><span>Name, tag and pin each version.</span></div>
              <div><b>Download</b><span>Get your original file back anytime.</span></div>
              <div><b>Share</b><span>Send one clean link.</span></div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
