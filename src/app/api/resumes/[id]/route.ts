import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { BUCKET } from "@/lib/types";

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const db = createClient();
  const { data: r } = await db.from("resumes").select("storage_path").eq("id", params.id).single();
  if (!r) return NextResponse.json({ error: "Resume not found." }, { status: 404 });
  const file = await createAdminClient().storage.from(BUCKET).remove([r.storage_path]);
  const row = file.error ? file : await db.from("resumes").delete().eq("id", params.id);
  if (row.error) return NextResponse.json({ error: "Could not delete. Try again." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
