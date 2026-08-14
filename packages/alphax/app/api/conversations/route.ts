import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { mapConversation } from "@/lib/conversations/serialize";
import { prisma } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const conversations = await prisma.conversation.findMany({
    where: { userId: session.user.id },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
    },
    orderBy: { updatedAt: "desc" },
    take: 20,
  });

  return NextResponse.json(conversations.map((c) => mapConversation(c)));
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json()) as {
    title?: string;
    message?: string;
  };

  const title = body.title?.trim() || "新对话";
  const messageText = body.message?.trim();

  const conversation = await prisma.conversation.create({
    data: {
      userId: session.user.id,
      title,
      messages: messageText
        ? {
            create: {
              role: "user",
              content: messageText,
            },
          }
        : undefined,
    },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
    },
  });

  return NextResponse.json(mapConversation(conversation), { status: 201 });
}
