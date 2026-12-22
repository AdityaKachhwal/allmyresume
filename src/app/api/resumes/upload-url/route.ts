import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { BUCKET, MAX_FILE_BYTES, MAX_RESUMES } from "@/lib/types";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  const db = createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return fail("Sign in again.", 401);
  const body = await req.json().catch(() => null);
  const ext = String(body?.fileName ?? "").split(".").pop()?.toLowerCase();
  const size = Number(body?.size);
  if (ext !== "pdf" && ext !== "docx") return fail("Choose a PDF or DOCX file.");
  if (!(size > 0 && size <= MAX_FILE_BYTES)) return fail("The file must be 10 MB or smaller.");
  const { count, error } = await db.from("resumes").select("id", { count: "exact", head: true });
  if (error) return fail("Could not check your library. Try again.", 500);
  if ((count ?? 0) >= MAX_RESUMES) return fail(`You have reached the limit of ${MAX_RESUMES} resumes.`);
  const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
  const signed = await createAdminClient().storage.from(BUCKET).createSignedUploadUrl(path);
  if (signed.error) return fail("Could not start the upload. Try again.", 500);
  return NextResponse.json({ path, token: signed.data.token });
}
