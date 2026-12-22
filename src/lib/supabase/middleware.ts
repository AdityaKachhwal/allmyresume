import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Pages anyone may open without signing in. Share links and legal pages are added now so later modules need no change here.
const PUBLIC_EXACT = ["/login", "/privacy", "/terms", "/about", "/opengraph-image", "/api/health"];
const PUBLIC_PREFIX = ["/auth/", "/s/", "/api/s/"];

const isPublic = (path: string) => PUBLIC_EXACT.includes(path) || PUBLIC_PREFIX.some((p) => path.startsWith(p));

// Basic limit: 10 upload requests per minute per IP, counted per server instance.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  hits.set(ip, [...recent, now].slice(-11));
  return recent.length >= 10;
}

export async function updateSession(request: NextRequest) {
  if (/^\/api\/resumes\/(upload-url|[^/]+\/share)$/.test(request.nextUrl.pathname) && limited(request.headers.get("x-forwarded-for") ?? "local")) {
    return NextResponse.json({ error: "Too many requests. Wait a minute and try again." }, { status: 429 });
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const path = request.nextUrl.pathname;

  if (!url || !key) {
    if (path === "/api/health") return NextResponse.next();
    return new NextResponse("Supabase keys are not set. Check your environment variables.", { status: 500 });
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list: { name: string; value: string; options: CookieOptions }[]) => {
        list.forEach(({ name, value }: { name: string; value: string }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // getUser() asks Supabase to verify the session, so a forged cookie is not trusted.
  const { data: { user } } = await supabase.auth.getUser();

  if (!user && !isPublic(path)) {
    const to = request.nextUrl.clone();
    to.pathname = "/login";
    to.search = path === "/" ? "" : `?next=${encodeURIComponent(path + request.nextUrl.search)}`;
    return NextResponse.redirect(to);
  }
  if (user && path === "/login") {
    const to = request.nextUrl.clone();
    to.pathname = "/";
    to.search = "";
    return NextResponse.redirect(to);
  }
  return response;
}
