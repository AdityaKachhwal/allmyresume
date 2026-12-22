import Sidebar from "@/components/Sidebar";
import NameForm from "@/components/NameForm";
import AccountActions from "@/components/AccountActions";
import { createClient } from "@/lib/supabase/server";
import type { Resume } from "@/lib/types";

export const metadata = { title: "Settings", robots: { index: false } };

export default async function Settings() {
  const db = createClient();
  const { data: { user } } = await db.auth.getUser();
  const { data } = await db.from("resumes").select("*").order("created_at", { ascending: false });
  const meta = user?.user_metadata ?? {};
  const name = (meta.full_name || meta.name || user?.email || "You") as string;
  const how = (user?.app_metadata.providers as string[] | undefined)?.join(", ") || user?.app_metadata.provider;
  return (
    <div className="app">
      <Sidebar name={name} email={user?.email ?? ""} avatar={(meta.avatar_url || meta.picture) as string | undefined} resumes={(data ?? []) as Resume[]} current="settings" />
      <main className="main">
        <header className="bar"><h1>Settings</h1></header>
        <div className="stage" id="content">
          <section className="sheet"><h2>Profile</h2><p>{name}<br />{user?.email}<br />Sign-in method: {how}</p><p>Change the theme with the button in the left panel.</p></section>
          <NameForm current={name} />
          <AccountActions />
        </div>
      </main>
    </div>
  );
}
