import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const items = await prisma.watchlistItem.findMany({
    where: { userId: session.user.id },
    orderBy: { addedAt: "desc" },
  });

  return NextResponse.json(items);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { tsCode, name } = await request.json() as { tsCode: string; name: string };

  if (!tsCode || !name) {
    return NextResponse.json({ error: "tsCode and name are required" }, { status: 400 });
  }

  const item = await prisma.watchlistItem.upsert({
    where: { userId_tsCode: { userId: session.user.id, tsCode } },
    create: { userId: session.user.id, tsCode, name },
    update: { name },
  });

  return NextResponse.json(item, { status: 201 });
}
