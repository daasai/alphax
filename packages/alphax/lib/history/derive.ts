import type { Conversation, HistoryItem, SavedSearch } from "@/lib/types";

export function deriveHistory(
  conversations: Conversation[],
  savedSearches: SavedSearch[],
): HistoryItem[] {
  const fromConversations: HistoryItem[] = conversations
    .filter((c) => !c.archived)
    .map((c) => ({
      id: `hist-conv-${c.id}`,
      title: c.title,
      preview: (c.messages.find((m) => m.text)?.text ?? "").slice(0, 80),
      createdAt: c.updatedAt,
      pinned: Boolean(c.pinned),
      type: "conversation",
      conversationId: c.id,
    }));

  const fromSaved: HistoryItem[] = savedSearches.map((s) => ({
    id: `hist-ss-${s.id}`,
    title: s.title,
    preview: `已保存筛选 · ${s.compiledCriteria.slice(0, 2).join("；")}`,
    createdAt: s.savedAt,
    pinned: Boolean(s.pinned),
    type: "search",
    savedSearchId: s.id,
  }));

  return [...fromConversations, ...fromSaved].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}
