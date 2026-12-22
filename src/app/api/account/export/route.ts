import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { BUCKET } from "@/lib/types";

export async function GET() {
  const db = createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in again." }, { status: 401 });
  const resumes = await db.from("resumes").select("*");
  const links = await db.from("share_links").select("*");
  if (resumes.error || links.error) return NextResponse.json({ error: "Export failed." }, { status: 500 });
  const files = await Promise.all(resumes.data.map(async (r) => ({
    ...r, download_url: (await db.storage.from(BUCKET).createSignedUrl(r.storage_path, 3600, { download: r.file_name })).data?.signedUrl ?? null,
  })));
  const account = { id: user.id, email: user.email, created_at: user.created_at, providers: user.app_metadata.providers, profile: user.user_metadata };
  return NextResponse.json({ account, resumes: files, share_links: links.data }, { headers: { "Content-Disposition": 'attachment; filename="allmyresume-export.json"', "Cache-Control": "no-store" } });
}
