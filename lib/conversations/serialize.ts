import type { AiPayload, ChatMessage, Conversation, InvestmentContextChip } from "@/lib/types";

interface DbMessageShape {
  id: string;
  role: string;
  content: string;
  stages: string | null;
  providerMode: string | null;
  createdAt: Date | string;
}

export function serializeMessage(message: ChatMessage) {
  const providerMode =
    message.payload?.kind === "research" ? message.payload.providerMode : undefined;

  return {
    role: message.role,
    content: message.text ?? "",
    stages: message.payload ? JSON.stringify({ payload: message.payload }) : undefined,
    providerMode,
  };
}

export function deserializeMessage(row: DbMessageShape): ChatMessage {
  let payload: AiPayload | undefined;
  if (row.stages) {
    try {
      const parsed = JSON.parse(row.stages) as { payload?: AiPayload };
      payload = parsed.payload;
    } catch {
      payload = undefined;
    }
  }

  return {
    id: row.id,
    role: row.role as ChatMessage["role"],
    text: row.content || undefined,
    payload,
    createdAt:
      typeof row.createdAt === "string" ? row.createdAt : row.createdAt.toISOString(),
  };
}

export function mapConversation(
  row: {
    id: string;
    title: string | null;
    pinnedAt: Date | null;
    archivedAt: Date | null;
    updatedAt: Date | string;
    messages: DbMessageShape[];
  },
  context?: InvestmentContextChip[],
): Conversation {
  return {
    id: row.id,
    title: row.title ?? "新对话",
    messages: row.messages.map(deserializeMessage),
    updatedAt:
      typeof row.updatedAt === "string" ? row.updatedAt : row.updatedAt.toISOString(),
    pinned: !!row.pinnedAt,
    archived: !!row.archivedAt,
    context,
  };
}
