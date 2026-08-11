import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { mapConversation } from "@/lib/conversations/serialize";
import { prisma } from "@/lib/db";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const conversation = await prisma.conversation.findFirst({
    where: { id, userId: session.user.id },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });

  if (!conversation) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(mapConversation(conversation));
}

export async function PATCH(request: Request, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = (await request.json()) as {
    title?: string;
    pinned?: boolean;
    archived?: boolean;
  };

  const existing = await prisma.conversation.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const now = new Date();
  const data: {
    title?: string;
    pinnedAt?: Date | null;
    archivedAt?: Date | null;
  } = {};

  if (body.title !== undefined) data.title = body.title.trim() || existing.title || "新对话";
  if (body.pinned !== undefined) data.pinnedAt = body.pinned ? now : null;
  if (body.archived !== undefined) data.archivedAt = body.archived ? now : null;

  const updated = await prisma.conversation.update({
    where: { id },
    data,
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });

  return NextResponse.json(mapConversation(updated));
}

export async function DELETE(_req: Request, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const existing = await prisma.conversation.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.conversation.delete({ where: { id } });
  return new Response(null, { status: 204 });
}
