import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: Request, { params }: { params: { id: string } }) {
  // Row Level Security returns the row only to its owner.
  const { data: r } = await createClient().from("resumes").select("id,user_id,shares").eq("id", params.id).single();
  if (!r) return fail("Resume not found.", 404);

  const body = await req.json().catch(() => null);
  const action = body?.action;
  const days = body?.days;
  if (action !== "create" && action !== "revoke") return fail("Unknown action.", 400);
  if (action === "create" && ![0, 7, 30].includes(days)) return fail("Choose an expiry.", 400);

  const admin = createAdminClient();
  // One live link per resume: a new link replaces the old one.
  const revoked = await admin.from("share_links").update({ revoked_at: new Date().toISOString() })
    .eq("resume_id", r.id).is("revoked_at", null);
  if (revoked.error) {
    console.error("Share link update error:", revoked.error);
    return NextResponse.json({ error: revoked.error.message }, { status: 500 });
  }
  if (action === "revoke") return NextResponse.json({ link: null });

  const { data: link, error } = await admin.from("share_links").insert({
    resume_id: r.id,
    user_id: r.user_id,
    token: randomBytes(32).toString("base64url"),
    expires_at: days ? new Date(Date.now() + days * 86400000).toISOString() : null,
    allow_download: body.allowDownload !== false,
  }).select("token,expires_at,views,allow_download").single();
  if (error) {
    console.error("Share link create error:", error);
    return NextResponse.json(
        { error: error.message, details: error.details, hint: error.hint, code: error.code },
        { status: 500 }
    );
  }

  await admin.from("resumes").update({ shares: r.shares + 1 }).eq("id", r.id);
  return NextResponse.json({ link });
}
