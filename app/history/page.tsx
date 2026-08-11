"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Pin } from "lucide-react";
import { GlobalAskBar } from "@/components/shell/GlobalAskBar";
import { HistoryRowMenu, type HistoryRowMenuItem } from "@/components/shell/HistoryRowMenu";
import { useAppStore } from "@/lib/store";
import type { HistorySort } from "@/lib/store";
import type { HistoryItem } from "@/lib/types";

const TYPE_LABEL: Record<string, string> = {
  conversation: "对话",
  search: "搜索",
  analysis: "分析",
};

const SORT_OPTIONS: { value: HistorySort; label: string }[] = [
  { value: "newest", label: "最新" },
  { value: "pinned", label: "已置顶优先" },
  { value: "oldest", label: "最早" },
];

export default function HistoryPage() {
  const router = useRouter();
  const history = useAppStore((s) => s.history);
  const conversations = useAppStore((s) => s.conversations);
  const activeConversationId = useAppStore((s) => s.activeConversationId);
  const savedSearches = useAppStore((s) => s.savedSearches);
  const togglePin = useAppStore((s) => s.toggleHistoryPin);
  const pinConversation = useAppStore((s) => s.pinConversation);
  const renameConversation = useAppStore((s) => s.renameConversation);
  const archiveConversation = useAppStore((s) => s.archiveConversation);
  const reopenConversation = useAppStore((s) => s.reopenConversation);
  const startConversation = useAppStore((s) => s.startConversation);
  const appendMessage = useAppStore((s) => s.appendMessage);
  const sort = useAppStore((s) => s.historySort);
  const setSort = useAppStore((s) => s.setHistorySort);
  const [typeFilter, setTypeFilter] = useState<"all" | "conversation" | "search" | "analysis">("all");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState("");
  const renameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (renamingId) renameInputRef.current?.focus();
  }, [renamingId]);

  const items = useMemo(() => {
    const list = typeFilter === "all" ? history : history.filter((h) => h.type === typeFilter);
    const sorted = [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    if (sort === "oldest") sorted.reverse();
    // 置顶优先：在时间序基础上把 pinned 提前（Array#sort 稳定，组内仍是最新在前）
    if (sort === "pinned") sorted.sort((a, b) => Number(b.pinned) - Number(a.pinned));
    return sorted;
  }, [history, sort, typeFilter]);

  const openItem = useCallback((h: HistoryItem) => {
    if (h.conversationId) {
      reopenConversation(h.conversationId);
      router.push("/conversations");
      return;
    }
    if (h.savedSearchId) {
      const saved = savedSearches.find((s) => s.id === h.savedSearchId);
      if (!saved) {
        router.push("/search");
        return;
      }
      const convId = startConversation(saved.title, saved.utterance);
      appendMessage(convId, {
        id: `msg-${Date.now()}`,
        role: "ai",
        payload: {
          kind: "research",
          result: saved.result,
          utterance: saved.utterance,
          compiledCriteria: saved.compiledCriteria,
          providerMode: saved.providerMode,
          isSnapshot: true,
          savedSearchId: saved.id,
        },
        createdAt: new Date().toISOString(),
      });
      router.push("/conversations");
    }
  }, [appendMessage, reopenConversation, router, savedSearches, startConversation]);

  const buildMenu = (h: HistoryItem): HistoryRowMenuItem[] => {
    const conv = h.conversationId
      ? conversations.find((c) => c.id === h.conversationId)
      : undefined;
    return [
      {
        key: "rename",
        label: "重命名",
        disabled: !conv,
        hint: conv ? undefined : "仅对话记录支持重命名",
        onSelect: () => {
          setRenamingId(h.id);
          setRenameText(h.title);
        },
      },
      {
        key: "pin",
        label: h.pinned ? "取消置顶" : "置顶",
        onSelect: () => {
          togglePin(h.id);
          if (conv) pinConversation(conv.id);
        },
      },
      {
        key: "archive",
        label: conv?.archived ? "取消归档" : "归档",
        disabled: !conv,
        hint: conv ? undefined : "仅对话记录支持归档",
        onSelect: () => {
          if (conv) archiveConversation(conv.id);
        },
      },
    ];
  };

  const submitRename = (h: HistoryItem) => {
    const next = renameText.trim();
    if (next && h.conversationId) renameConversation(h.conversationId, next);
    setRenamingId(null);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="custom-scrollbar flex-1 overflow-y-auto px-6 py-6 pb-36 lg:px-10">
        <div className="mx-auto max-w-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold">历史</h1>
              <p className="mt-1 text-sm text-on-surface-variant">
                回顾你此前的对话——跨对话、搜索与分析的活动记录，与交易页的资金流水不同。
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-xs text-on-surface-variant">
                类型：{" "}
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}
                  className="ml-1 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 py-1.5 text-sm text-on-surface outline-none"
                >
                  <option value="all">全部</option>
                  <option value="conversation">对话</option>
                  <option value="search">搜索</option>
                  <option value="analysis">分析</option>
                </select>
              </label>
              <label className="text-xs text-on-surface-variant">
                排序：{" "}
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as HistorySort)}
                  className="ml-1 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 py-1.5 text-sm text-on-surface outline-none"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {items.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-outline-variant px-6 py-16 text-center text-sm text-on-surface-variant">
              暂无历史记录。提问或保存搜索后会出现在这里。
            </div>
          ) : (
            <>
              <ul className="mt-5 space-y-2">
                {items.map((h) => {
                  const current = !!h.conversationId && h.conversationId === activeConversationId;
                  const renaming = renamingId === h.id;
                  return (
                    <li
                      key={h.id}
                      className={`relative rounded-xl border px-4 py-3 ${
                        current
                          ? "border-primary/40 bg-primary-fixed/40"
                          : "border-outline-variant bg-surface-container-lowest"
                      }`}
                    >
                      {renaming ? (
                        <form
                          className="flex items-center gap-2 pr-14"
                          onSubmit={(e) => {
                            e.preventDefault();
                            submitRename(h);
                          }}
                        >
                          <input
                            ref={renameInputRef}
                            value={renameText}
                            onChange={(e) => setRenameText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Escape") setRenamingId(null);
                            }}
                            aria-label="重命名对话"
                            className="flex-1 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 py-1.5 text-sm outline-none focus:border-primary"
                          />
                          <button
                            type="button"
                            onClick={() => setRenamingId(null)}
                            className="rounded-lg px-2 py-1 text-xs text-on-surface-variant hover:bg-surface-container-low"
                          >
                            取消
                          </button>
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold text-on-primary"
                          >
                            <Check className="h-3 w-3" />
                            保存
                          </button>
                        </form>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openItem(h)}
                          className="block w-full pr-14 text-left"
                        >
                          <span className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-sm font-semibold ${
                                current ? "text-primary" : "text-on-surface"
                              }`}
                            >
                              {h.title}
                            </span>
                            <span className="rounded-full bg-surface-container-low px-2 py-0.5 text-[10px] font-semibold uppercase text-on-surface-variant">
                              {TYPE_LABEL[h.type] ?? h.type}
                            </span>
                            {current ? (
                              <span className="rounded-full bg-primary-fixed px-2 py-0.5 text-[10px] font-semibold text-primary">
                                进行中
                              </span>
                            ) : null}
                          </span>
                          <span className="mt-1 block text-xs text-on-surface-variant">
                            {h.preview}
                          </span>
                          <span className="mt-1 block text-[11px] text-outline">
                            {new Date(h.createdAt).toLocaleString("zh-CN")}
                          </span>
                        </button>
                      )}

                      <div className="absolute right-3 top-3 flex flex-col items-center gap-1">
                        {h.pinned ? (
                          <span title="已置顶" className="text-primary">
                            <Pin className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
                            <span className="sr-only">已置顶</span>
                          </span>
                        ) : null}
                        <HistoryRowMenu label={h.title} items={buildMenu(h)} />
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="py-6 text-center text-xs text-on-surface-variant">
                已经到底了 —— 这是你全部的对话记录。
              </p>
            </>
          )}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-surface via-surface/95 to-transparent px-4 pb-5 pt-10">
        <div className="pointer-events-auto">
          <GlobalAskBar />
        </div>
      </div>
    </div>
  );
}
