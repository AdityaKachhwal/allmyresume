import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Analytics", robots: { index: false } };

export default async function Admin() {
  const { data: { user } } = await createClient().auth.getUser();
  const allowed = (process.env.ADMIN_EMAILS ?? "").toLowerCase().split(",").map((e) => e.trim()).filter(Boolean);
  if (!user?.email || !user.email_confirmed_at || !allowed.includes(user.email.toLowerCase())) notFound();

  const db = createAdminClient();
  const users: { created_at: string; last_sign_in_at?: string }[] = [];
  for (let page = 1; ; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw new Error("Could not load users.");
    users.push(...data.users);
    if (data.users.length < 1000) break;
  }
  const resumes = await db.from("resumes").select("downloads", { count: "exact" });
  const links = await db.from("share_links").select("views", { count: "exact" });
  if (resumes.error || links.error) throw new Error("Could not load totals.");
  const since = (d: string | undefined, days: number) => !!d && Date.now() - Date.parse(d) < days * 86400000;
  const stats: [string, number][] = [
    ["Total users", users.length],
    ["New in 7 days", users.filter((u) => since(u.created_at, 7)).length],
    ["Signed in, last 30 days", users.filter((u) => since(u.last_sign_in_at, 30)).length],
    ["Resumes", resumes.count ?? 0],
    ["Downloads", resumes.data.reduce((n, r) => n + r.downloads, 0)],
    ["Share links", links.count ?? 0],
    ["Share views", links.data.reduce((n, l) => n + l.views, 0)],
  ];
  return (
    <main className="doc" id="content">
      <a href="/">← AllMyResume</a>
      <h1>Analytics</h1>
      {stats.map(([label, n]) => <section className="sheet" key={label}><h2>{n}</h2>{label}</section>)}
    </main>
  );
}
