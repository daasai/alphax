import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

type Params = { params: Promise<{ tsCode: string }> };

export async function DELETE(_req: Request, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { tsCode } = await params;

  await prisma.watchlistItem.deleteMany({
    where: { userId: session.user.id, tsCode },
  });

  return new Response(null, { status: 204 });
}
