import Library from "@/components/Library";
import { createClient } from "@/lib/supabase/server";
import type { Resume } from "@/lib/types";

export default async function Home() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const meta = user?.user_metadata ?? {};
  const name = (meta.full_name || meta.name || user?.email || "You") as string;
  const avatar = (meta.avatar_url || meta.picture) as string | undefined;
  const { data, error } = await supabase.from("resumes").select("*").order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load your resumes: ${error.code} ${error.message}`);  return <Library initial={data as Resume[]} name={name} email={user?.email ?? ""} avatar={avatar} />;
}
