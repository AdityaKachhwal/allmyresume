import Doc from "@/components/Doc";
import Sidebar from "@/components/Sidebar";
import { createClient } from "@/lib/supabase/server";
import type { Resume } from "@/lib/types";

export const metadata = { title: "About Us", description: "Every version of your career, in one place." };

export default async function Page() {
  const doc = <Doc title="About Us" parts={[
    ["Every version of your career, in one place.", "AllMyResume keeps all your resumes together."],
    ["The problem", "Each application needs its own resume. Files pile up, versions get confused and the right one is hard to find."],
    ["The solution", "One private place to manage every version."],
    ["Organize", "Name, tag and pin each resume."], ["Access", "Open your library from any device."], ["Download", "Get your original file back."], ["Share", "Send a read-only link to one resume, with optional expiry, and revoke it at any time."]
  ]} />;
  const db = createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return doc;
  const { data } = await db.from("resumes").select("*").order("created_at", { ascending: false });
  const meta = user.user_metadata;
  return (
    <div className="app">
      <Sidebar name={(meta.full_name || meta.name || user.email || "You") as string} email={user.email ?? ""} avatar={(meta.avatar_url || meta.picture) as string | undefined} resumes={(data ?? []) as Resume[]} current="about" />
      {doc}
    </div>
  );
}
