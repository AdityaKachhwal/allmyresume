import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Pages anyone may open without signing in. Share links and legal pages are added now so later modules need no change here.
const PUBLIC_EXACT = ["/login", "/privacy", "/terms", "/api/health"];
const PUBLIC_PREFIX = ["/auth/", "/s/", "/api/s/"];

const isPublic = (path: string) => PUBLIC_EXACT.includes(path) || PUBLIC_PREFIX.some((p) => path.startsWith(p));

export async function updateSession(request: NextRequest) {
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
