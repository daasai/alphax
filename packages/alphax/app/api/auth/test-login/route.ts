import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// NextAuth v5 (authjs) cookie names — must match @auth/core defaultCookies(useSecureCookies)
function sessionCookieOptions() {
  const secure = process.env.NEXTAUTH_URL?.startsWith("https") ?? false;
  return {
    name: secure ? "__Secure-authjs.session-token" : "authjs.session-token",
    secure,
  };
}

const SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

function isTestModeEnabled() {
  return (
    process.env.AUTH_TEST_MODE === "true" || !process.env.WECHAT_APP_ID
  );
}

export async function GET() {
  if (!isTestModeEnabled()) {
    return NextResponse.json({ enabled: false });
  }
  return NextResponse.json({ enabled: true });
}

export async function POST(request: Request) {
  if (!isTestModeEnabled()) {
    return NextResponse.json({ error: "Test mode is not enabled" }, { status: 403 });
  }

  const body = await request.json().catch(() => ({})) as { name?: string; testIdentity?: string };
  const name = (body.name ?? "").trim();
  const testIdentity = body.testIdentity?.trim();

  if (!name) {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }

  // Find or create test user
  let user = await prisma.user.findFirst({ where: testIdentity ? { email: `${testIdentity}@e2e.local` } : { name } });
  if (!user) {
    user = await prisma.user.create({
      data: { name, image: null, email: testIdentity ? `${testIdentity}@e2e.local` : null },
    });
  }

  // Create a session record in DB (compatible with NextAuth database strategy)
  const sessionToken = crypto.randomUUID();
  const expires = new Date(Date.now() + SESSION_MAX_AGE_MS);

  await prisma.session.create({
    data: { sessionToken, userId: user.id, expires },
  });

  const response = NextResponse.json({ ok: true, userId: user.id });
  const { name: cookieName, secure } = sessionCookieOptions();
  response.cookies.set(cookieName, sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    expires,
    secure,
    path: "/",
  });

  return response;
}
