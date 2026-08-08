import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_PREFIXES = ["/_next", "/favicon", "/api/market/indices"];

export function middleware(request: NextRequest) {
  const code = process.env.BETA_ACCESS_CODE;
  if (!code) return NextResponse.next();

  const { pathname } = request.nextUrl;
  if (PUBLIC_PREFIXES.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  const cookie = request.cookies.get("alphax_beta")?.value;
  const query = request.nextUrl.searchParams.get("code");
  if (cookie === code || query === code) {
    const res = NextResponse.next();
    if (query === code) {
      res.cookies.set("alphax_beta", code, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 30,
      });
    }
    return res;
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Beta access required" }, { status: 401 });
  }

  return new NextResponse(
    `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"/><title>AlphaX Beta</title></head><body style="font-family:system-ui;padding:2rem;max-width:420px;margin:auto"><h1>AlphaX 内测</h1><p>请输入邀请码访问测试环境。</p><form method="GET"><input name="code" placeholder="邀请码" style="padding:.5rem;width:100%;margin-bottom:.5rem"/><button type="submit" style="padding:.5rem 1rem">进入</button></form></body></html>`,
    { status: 401, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
