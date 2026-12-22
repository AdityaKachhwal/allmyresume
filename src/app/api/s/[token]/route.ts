import { NextResponse } from "next/server";
import { findShare, signFile } from "@/lib/share";
export const fetchCache = "force-no-store";

export const dynamic = "force-dynamic";
const headers = { "X-Robots-Tag": "noindex", "Cache-Control": "no-store" };

export async function GET(req: Request, { params }: { params: { token: string } }) {
  const s = await findShare(params.token);
  if (!s) return NextResponse.json({ error: "This link is not available." }, { status: 404, headers });

  if (new URL(req.url).searchParams.has("download")) {
    if (!s.allowDownload) return NextResponse.json({ error: "Download is turned off." }, { status: 403, headers });
    return NextResponse.redirect(await signFile(s.storage_path, s.file_name), { headers });
  }
  return NextResponse.json({
    name: s.name,
    format: s.format,
    previewUrl: s.format === "PDF" ? await signFile(s.storage_path) : null,
    allowDownload: s.allowDownload,
  }, { headers });
}
