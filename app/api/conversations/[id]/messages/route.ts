import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { deserializeMessage, serializeMessage } from "@/lib/conversations/serialize";
import { prisma } from "@/lib/db";
import type { ChatMessage } from "@/lib/types";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const conversation = await prisma.conversation.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!conversation) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = (await request.json()) as ChatMessage | { message: ChatMessage };
  const message: ChatMessage = "message" in body ? body.message : body;

  if (!message.role) {
    return NextResponse.json({ error: "role is required" }, { status: 400 });
  }

  const data = serializeMessage(message);
  const created = await prisma.message.create({
    data: {
      conversationId: id,
      role: data.role,
      content: data.content,
      stages: data.stages ?? null,
      providerMode: data.providerMode ?? null,
    },
  });

  await prisma.conversation.update({
    where: { id },
    data: { updatedAt: new Date() },
  });

  return NextResponse.json(deserializeMessage(created), { status: 201 });
}
