import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Reports which region this function runs in and how long Supabase takes to answer.
// Small dbMs (a few milliseconds to ~40 ms) means the app and database are close together.
export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const region = process.env.VERCEL_REGION ?? "local";
  if (!url || !key) {
    return NextResponse.json({ ok: false, region, error: "Supabase keys are not set" }, { status: 500 });
  }
  const t0 = performance.now();
  try {
    const res = await fetch(`${url}/auth/v1/health`, { headers: { apikey: key }, cache: "no-store" });
    const dbMs = Math.round(performance.now() - t0);
    return NextResponse.json({ ok: res.ok, region, dbMs, supabaseStatus: res.status });
  } catch {
    return NextResponse.json({ ok: false, region, error: "Could not reach Supabase" }, { status: 502 });
  }
}
