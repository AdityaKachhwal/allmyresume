import { notFound } from "next/navigation";
import ResumeView from "@/components/ResumeView";
import { createClient } from "@/lib/supabase/server";
import { BUCKET, type Resume } from "@/lib/types";

export default async function Page({ params }: { params: { id: string } }) {
  const db = createClient();
  const { data: { user } } = await db.auth.getUser();
  const { data, error } = await db.from("resumes").select("*").order("created_at", { ascending: false });
  if (error) throw new Error("Could not load your resumes.");
  const list = data as Resume[];
  const resume = list.find((r) => r.id === params.id);
  if (!resume) notFound();
  // Signed link to the private file, valid for 10 minutes.
  const preview = resume.format === "PDF" ? (await db.storage.from(BUCKET).createSignedUrl(resume.storage_path, 600)).data?.signedUrl : undefined;
  const meta = user?.user_metadata ?? {};
  return <ResumeView key={resume.id} list={list} initial={resume} preview={preview}
    name={(meta.full_name || meta.name || user?.email || "You") as string} email={user?.email ?? ""}
    avatar={(meta.avatar_url || meta.picture) as string | undefined} />;
}
