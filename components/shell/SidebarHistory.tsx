"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pin } from "lucide-react";
import { useAppStore } from "@/lib/store";
import type { HistoryItem } from "@/lib/types";

/** 侧栏只放最近子集，全量在 /history（转录 09 §4）。 */
const SIDEBAR_HISTORY_LIMIT = 6;

export function SidebarHistory() {
  const router = useRouter();
  const history = useAppStore((s) => s.history);
  const conversations = useAppStore((s) => s.conversations);
  const activeConversationId = useAppStore((s) => s.activeConversationId);
  const setActiveConversation = useAppStore((s) => s.setActiveConversation);

  const items = history.slice(0, SIDEBAR_HISTORY_LIMIT);

  function open(h: HistoryItem) {
    if (h.conversationId && conversations.some((c) => c.id === h.conversationId)) {
      setActiveConversation(h.conversationId);
      router.push("/conversations");
      return;
    }
    router.push("/history");
  }

  return (
    <div className="mt-3 flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between px-2 pb-1">
        <span className="text-[11px] font-semibold tracking-wide text-on-surface-variant">
          历史
        </span>
        <Link
          href="/history"
          className="rounded px-1 text-[11px] text-on-surface-variant hover:text-primary"
        >
          查看全部
        </Link>
      </div>

      <ul className="custom-scrollbar min-h-0 flex-1 space-y-0.5 overflow-y-auto">
        {items.length === 0 ? (
          <li className="px-2 py-3 text-[11px] leading-snug text-on-surface-variant">
            还没有记录，点「新对话」开始提问。
          </li>
        ) : (
          items.map((h) => {
            const active = !!h.conversationId && h.conversationId === activeConversationId;
            return (
              <li key={h.id}>
                <button
                  type="button"
                  onClick={() => open(h)}
                  title={h.title}
                  aria-current={active ? "true" : undefined}
                  className={`flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-xs transition-colors ${
                    active
                      ? "bg-primary-fixed font-semibold text-primary"
                      : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                  }`}
                >
                  {h.pinned ? (
                    <Pin className="h-3 w-3 shrink-0 text-primary" aria-hidden="true" />
                  ) : null}
                  <span className="truncate">{h.title}</span>
                </button>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}
