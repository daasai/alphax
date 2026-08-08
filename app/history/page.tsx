"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { MoreHorizontal, Pin } from "lucide-react";
import { GlobalAskBar } from "@/components/shell/GlobalAskBar";
import { useAppStore } from "@/lib/store";

const TYPE_LABEL: Record<string, string> = {
  conversation: "对话",
  search: "搜索",
  analysis: "分析",
};

export default function HistoryPage() {
  const router = useRouter();
  const history = useAppStore((s) => s.history);
  const savedSearches = useAppStore((s) => s.savedSearches);
  const togglePin = useAppStore((s) => s.toggleHistoryPin);
  const reopenConversation = useAppStore((s) => s.reopenConversation);
  const startConversation = useAppStore((s) => s.startConversation);
  const appendMessage = useAppStore((s) => s.appendMessage);
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [typeFilter, setTypeFilter] = useState<"all" | "conversation" | "search" | "analysis">("all");
  const [menuId, setMenuId] = useState<string | null>(null);

  const items = useMemo(() => {
    let list = typeFilter === "all" ? history : history.filter((h) => h.type === typeFilter);
    const sorted = [...list].sort((a, b) => {
      const da = new Date(a.createdAt).getTime();
      const db = new Date(b.createdAt).getTime();
      return sort === "newest" ? db - da : da - db;
    });
    return sorted.sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [history, sort, typeFilter]);

  const openItem = (h: (typeof items)[number]) => {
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
  };

  return (
    <div className="flex h-full flex-col">
      <div className="custom-scrollbar flex-1 overflow-y-auto px-6 py-6 pb-36 lg:px-10">
        <div className="mx-auto max-w-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold">历史</h1>
              <p className="mt-1 text-sm text-on-surface-variant">
                跨对话、搜索与分析的活动记录——与交易页的资金流水不同。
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
                  onChange={(e) => setSort(e.target.value as "newest" | "oldest")}
                  className="ml-1 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 py-1.5 text-sm text-on-surface outline-none"
                >
                  <option value="newest">最新</option>
                  <option value="oldest">最早</option>
                </select>
              </label>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            {items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-outline-variant px-6 py-16 text-center text-sm text-on-surface-variant">
                暂无历史记录。提问或保存搜索后会出现在这里。
              </div>
            ) : (
              items.map((h) => (
                <div
                  key={h.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => openItem(h)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") openItem(h);
                  }}
                  className="relative cursor-pointer rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 hover:border-primary/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {h.pinned && (
                          <Pin className="h-3.5 w-3.5 text-primary" fill="currentColor" />
                        )}
                        <span className="text-sm font-semibold">{h.title}</span>
                        <span className="rounded-full bg-surface-container-low px-2 py-0.5 text-[10px] font-semibold uppercase text-on-surface-variant">
                          {TYPE_LABEL[h.type] ?? h.type}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-on-surface-variant">{h.preview}</p>
                      <p className="mt-1 text-[11px] text-outline">
                        {new Date(h.createdAt).toLocaleString("zh-CN")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setMenuId(menuId === h.id ? null : h.id);
                      }}
                      className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container-low"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </div>
                  {menuId === h.id && (
                    <div className="absolute right-3 top-12 z-10 w-36 overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05)]">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePin(h.id);
                          setMenuId(null);
                        }}
                        className="block w-full px-3 py-2 text-left text-xs hover:bg-surface-container-low"
                      >
                        {h.pinned ? "取消置顶" : "置顶"}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openItem(h);
                          setMenuId(null);
                        }}
                        className="block w-full px-3 py-2 text-left text-xs hover:bg-surface-container-low"
                      >
                        重新打开
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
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
