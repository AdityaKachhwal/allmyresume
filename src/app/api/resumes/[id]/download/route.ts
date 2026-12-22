import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { BUCKET } from "@/lib/types";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  // Row Level Security returns a row only to its owner.
  const { data: r } = await createClient().from("resumes").select("storage_path,file_name,downloads").eq("id", params.id).single();
  if (!r) return NextResponse.json({ error: "Resume not found." }, { status: 404 });
  const admin = createAdminClient();
  const signed = await admin.storage.from(BUCKET).createSignedUrl(r.storage_path, 60, { download: r.file_name });
  if (signed.error) return NextResponse.json({ error: "Could not download the file." }, { status: 500 });
  await admin.from("resumes").update({ downloads: r.downloads + 1 }).eq("id", params.id);
  return NextResponse.json({ url: signed.data.signedUrl });
}
