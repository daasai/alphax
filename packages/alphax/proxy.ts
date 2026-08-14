import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_PATHS = [
  "/auth/",
  "/_next/",
  "/favicon",
  "/api/auth/",        // NextAuth + test-login
  "/api/market/indices", // public ticker strip
];

export default auth(function proxy(req) {
  const { nextUrl } = req;
  const session = req.auth;

  const isPublic = PUBLIC_PATHS.some((p) => nextUrl.pathname.startsWith(p));
  if (isPublic) return NextResponse.next();

  // Authenticated via NextAuth session
  if (session?.user) return NextResponse.next();

  // Legacy beta access code fallback
  const betaCode = process.env.BETA_ACCESS_CODE;
  if (betaCode) {
    const cookieVal = req.cookies.get("alphax_beta")?.value;
    const queryCode = nextUrl.searchParams.get("code");

    if (cookieVal === betaCode) return NextResponse.next();

    if (queryCode === betaCode) {
      const res = NextResponse.next();
      res.cookies.set("alphax_beta", betaCode, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 30,
      });
      return res;
    }
  }

  // API routes return 401
  if (nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Redirect to login
  const loginUrl = new URL("/auth/login", nextUrl);
  loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico).*)"],
};
