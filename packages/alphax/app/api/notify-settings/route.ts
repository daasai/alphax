import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { DEFAULT_NOTIFY_SETTINGS, type NotifySettings } from "@/lib/notifications/settings";
import { mapNotifySettings } from "@/lib/userData/serialize";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const row = await prisma.notifyPreference.findUnique({
    where: { userId: session.user.id },
  });
  return NextResponse.json(mapNotifySettings(row?.settings));
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json()) as NotifySettings;
  const settings = { ...DEFAULT_NOTIFY_SETTINGS, ...body };
  const row = await prisma.notifyPreference.upsert({
    where: { userId: session.user.id },
    create: { userId: session.user.id, settings: JSON.stringify(settings) },
    update: { settings: JSON.stringify(settings) },
  });
  return NextResponse.json(mapNotifySettings(row.settings));
}
