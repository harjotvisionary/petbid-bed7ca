import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIX = "/app";
const SESSION_COOKIE_NAMES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
];

/**
 * Unified middleware:
 *   - sets x-lang header for the landing route so the landing page can
 *     localise its copy from the Accept-Language header (i18n hint).
 *   - for routes under PROTECTED_PREFIX, redirects to /sign-in when no
 *     Better Auth session cookie is present. Cookie presence is a
 *     pre-check only - API handlers re-verify via auth.api.getSession().
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === "/") {
    const accept = req.headers.get("accept-language") ?? "";
    const lang = accept.split(",")[0]?.split("-")[0]?.toLowerCase() || "en";
    const res = NextResponse.next();
    res.headers.set("x-lang", lang);
    return res;
  }

  if (pathname.startsWith(PROTECTED_PREFIX)) {
    const hasSession = SESSION_COOKIE_NAMES.some((n) => req.cookies.get(n)?.value);
    if (!hasSession) {
      const url = req.nextUrl.clone();
      url.pathname = "/sign-in";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/app", "/app/:path*"],
};
