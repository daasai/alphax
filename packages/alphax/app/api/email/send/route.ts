import { NextResponse } from "next/server";
import { sendAlertDigest, sendDailyDigest, sendWelcome } from "@/lib/email";

type EmailKind = "welcome" | "alert_digest" | "daily_digest";

function isAuthorized(request: Request): boolean {
  const secret = process.env.INTERNAL_API_SECRET;
  if (!secret) return process.env.NODE_ENV === "development";
  return request.headers.get("x-internal-secret") === secret;
}

export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json()) as {
    kind: EmailKind;
    user: { email: string; name?: string | null };
    alerts?: Parameters<typeof sendAlertDigest>[1];
    summary?: Parameters<typeof sendDailyDigest>[1];
  };

  if (!body.user?.email) {
    return NextResponse.json({ error: "user.email is required" }, { status: 400 });
  }

  let result;
  switch (body.kind) {
    case "welcome":
      result = await sendWelcome(body.user);
      break;
    case "alert_digest":
      if (!body.alerts?.length) {
        return NextResponse.json({ error: "alerts required" }, { status: 400 });
      }
      result = await sendAlertDigest(body.user, body.alerts);
      break;
    case "daily_digest":
      if (!body.summary) {
        return NextResponse.json({ error: "summary required" }, { status: 400 });
      }
      result = await sendDailyDigest(body.user, body.summary);
      break;
    default:
      return NextResponse.json({ error: "Unknown kind" }, { status: 400 });
  }

  if (result.skipped) {
    return NextResponse.json({ ok: false, skipped: true, note: result.error });
  }
  if (!result.ok) {
    return NextResponse.json({ error: result.error ?? "send failed" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
