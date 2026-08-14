"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search as SearchIcon, TrendingUp } from "lucide-react";
import { AiMessage } from "@/components/ask/AiMessage";
import { SearchProgress } from "@/components/ask/SearchProgress";
import { GlobalAskBar } from "@/components/shell/GlobalAskBar";
import { SEARCH_INTENT_CARDS, TRENDING_EMPTY_HINT } from "@/lib/uiConstants";
import { useAskSubmit } from "@/lib/useAskSubmit";
import { useAppStore } from "@/lib/store";
import type { SavedSearch } from "@/lib/types";

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function SearchPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"search" | "saved">("search");
  const [q, setQ] = useState("");
  const [viewSaved, setViewSaved] = useState<SavedSearch | null>(null);
  const [trending, setTrending] = useState<string[]>([]);
  const [trendingLoading, setTrendingLoading] = useState(true);

  const savedSearches = useAppStore((s) => s.savedSearches);
  const watchlist = useAppStore((s) => s.watchlist);
  const deleteSavedSearch = useAppStore((s) => s.deleteSavedSearch);
  const renameSavedSearch = useAppStore((s) => s.renameSavedSearch);
  const pendingStages = useAppStore((s) => s.pendingStages);
  const setActiveConversation = useAppStore((s) => s.setActiveConversation);
  const startConversation = useAppStore((s) => s.startConversation);
  const appendMessage = useAppStore((s) => s.appendMessage);
  const { submit, rerun, isAsking: askBusy } = useAskSubmit();
  const isAsking = useAppStore((s) => s.isAsking) || askBusy;

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/search/trending")
      .then((res) => (res.ok ? res.json() : { trending: [] }))
      .then((data: { trending?: string[] }) => {
        if (!cancelled) setTrending(data.trending ?? []);
      })
      .catch(() => {
        if (!cancelled) setTrending([]);
      })
      .finally(() => {
        if (!cancelled) setTrendingLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const run = async (text: string) => {
    router.push("/conversations");
    await submit(text);
  };

  const handleIntent = async (card: (typeof SEARCH_INTENT_CARDS)[number]) => {
    const { action } = card;
    if (action.type === "navigate") {
      if (action.href === "/conversations") {
        setActiveConversation(null);
      }
      router.push(action.href);
      return;
    }
    if (action.type === "ask_watchlist_disclosures") {
      const names = watchlist.slice(0, 4).map((w) => w.name);
      const prompt =
        names.length > 0
          ? `${names.join("、")} 最新公告与披露摘要`
          : "我关注的公司最新公告与披露摘要";
      router.push("/conversations");
      await submit(prompt);
      return;
    }
    router.push("/conversations");
    await submit(action.prompt);
  };

  const renameSaved = (id: string, current: string) => {
    const next = window.prompt("重命名已保存筛选", current);
    if (next && next.trim() && next.trim() !== current) renameSavedSearch(id, next.trim());
  };

  const removeSaved = (id: string, title: string) => {
    if (!window.confirm(`删除已保存筛选「${title}」？指向它的历史条目会一并移除。`)) return;
    deleteSavedSearch(id);
    setViewSaved((cur) => (cur?.id === id ? null : cur));
  };

  const rerunSaved = (saved: SavedSearch) => {
    void (async () => {
      const convId = await startConversation(saved.title, saved.utterance);
      void rerun(saved.utterance, convId, saved.id);
      router.push("/conversations");
    })();
  };

  const reopenInConversation = (saved: SavedSearch) => {
    void (async () => {
      const convId = await startConversation(saved.title, saved.utterance);
      appendMessage(convId, {
        id: uid("msg"),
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
    })();
  };

  return (
    <div className="flex h-full flex-col">
      <div className="custom-scrollbar flex-1 overflow-y-auto px-6 py-6 pb-36 lg:px-10">
        <div className="mx-auto max-w-4xl">
          <div className="flex gap-4 border-b border-outline-variant/60">
            {(
              [
                ["search", "搜索"],
                ["saved", "已保存筛选"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTab(id);
                  if (id === "search") setViewSaved(null);
                }}
                className={`flex items-center gap-1.5 pb-2 text-sm font-semibold ${
                  tab === id
                    ? "border-b-2 border-primary text-primary"
                    : "text-on-surface-variant"
                }`}
              >
                {label}
                {id === "saved" && savedSearches.length > 0 && (
                  <span className="rounded-full bg-surface-container px-1.5 py-0.5 text-[10px] font-bold text-on-surface-variant">
                    {savedSearches.length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {tab === "search" ? (
            <>
              <h1 className="font-display mt-6 text-xl font-bold uppercase tracking-wide">
                你想研究哪一类投资标的？
              </h1>

              <div className="mt-3">
                <div className="flex items-center gap-2 rounded-2xl border border-on-surface/70 bg-surface-container-lowest px-4 py-3">
                  <SearchIcon className="h-4 w-4 text-outline" aria-hidden />
                  <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && q.trim()) void run(q.trim());
                    }}
                    placeholder="你想找什么？可输入 A 股代码/名称，或直接描述筛选条件"
                    aria-label="搜索投资标的"
                    className="w-full bg-transparent text-sm outline-none placeholder:text-outline"
                  />
                </div>
              </div>

              <div className="mt-6">
                <div className="mb-2 text-xs font-bold uppercase tracking-wide text-on-surface-variant">
                  热门搜索
                </div>
                {trendingLoading ? (
                  <div className="text-xs text-on-surface-variant">加载中…</div>
                ) : trending.length === 0 ? (
                  <p className="text-xs text-on-surface-variant">{TRENDING_EMPTY_HINT}</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {trending.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => void run(t)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-low px-3 py-1.5 text-xs font-medium text-on-surface-variant hover:bg-primary-fixed hover:text-primary"
                      >
                        <TrendingUp className="h-3 w-3" aria-hidden />
                        {t}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-8">
                <h2 className="text-sm font-bold">从这里开始</h2>
                <p className="mt-1 text-xs text-on-surface-variant">
                  四条核心路径，对齐 AlphaX 的研究—判断—复核工作流。
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {SEARCH_INTENT_CARDS.map((card) => {
                    const Icon = card.icon;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => void handleIntent(card)}
                        className="flex items-start gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-4 text-left hover:border-primary/40"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-fixed text-primary">
                          <Icon className="h-4 w-4" aria-hidden />
                        </span>
                        <span className="min-w-0">
                          <span className="text-sm font-semibold">{card.title}</span>
                          <span className="mt-1 block text-xs text-on-surface-variant">
                            {card.description}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {savedSearches.length > 0 && (
                <div className="mt-8">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold uppercase tracking-wide text-on-surface-variant">
                      回到已保存的筛选
                    </div>
                    <button
                      type="button"
                      onClick={() => setTab("saved")}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      全部 {savedSearches.length} 条
                    </button>
                  </div>
                  <div className="mt-2 space-y-2">
                    {savedSearches.slice(0, 3).map((s) => (
                      <div
                        key={s.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-2.5"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium">{s.title}</div>
                          <div className="mt-0.5 truncate text-[11px] text-on-surface-variant">
                            快照 {new Date(s.snapshotAt).toLocaleDateString("zh-CN")} ·{" "}
                            {s.compiledCriteria.slice(0, 2).join(" · ")}
                          </div>
                        </div>
                        <div className="flex shrink-0 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setTab("saved");
                              setViewSaved(s);
                            }}
                            className="rounded-lg border border-outline-variant px-2.5 py-1 text-xs hover:bg-surface-container-low"
                          >
                            打开快照
                          </button>
                          <button
                            type="button"
                            disabled={isAsking}
                            onClick={() => rerunSaved(s)}
                            className="rounded-lg bg-primary px-2.5 py-1 text-xs text-on-primary disabled:opacity-50"
                          >
                            重跑
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {isAsking && pendingStages && (
                <div className="mt-6">
                  <SearchProgress stages={pendingStages} />
                </div>
              )}
            </>
          ) : (
            <div className="mt-6 space-y-3">
              {viewSaved ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold">{viewSaved.title}</div>
                      <div className="text-xs text-on-surface-variant">
                        快照 {new Date(viewSaved.snapshotAt).toLocaleString("zh-CN")} ·{" "}
                        {viewSaved.providerMode}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setViewSaved(null)}
                        className="rounded-lg border border-outline-variant px-3 py-1.5 text-xs"
                      >
                        返回列表
                      </button>
                      <button
                        type="button"
                        onClick={() => rerunSaved(viewSaved)}
                        className="rounded-lg bg-primary px-3 py-1.5 text-xs text-on-primary"
                      >
                        重跑
                      </button>
                    </div>
                  </div>
                  <AiMessage
                    runId={viewSaved.result.runId ?? viewSaved.id}
                    payload={{
                      kind: "research",
                      result: viewSaved.result,
                      utterance: viewSaved.utterance,
                      compiledCriteria: viewSaved.compiledCriteria,
                      providerMode: viewSaved.providerMode,
                      isSnapshot: true,
                      savedSearchId: viewSaved.id,
                    }}
                    onRerun={() => rerunSaved(viewSaved)}
                  />
                </div>
              ) : savedSearches.length === 0 ? (
                <div className="rounded-xl border border-dashed border-outline-variant px-6 py-16 text-center text-sm text-on-surface-variant">
                  还没有已保存的筛选。运行一次搜索后，在结果表点「保存」。
                </div>
              ) : (
                savedSearches.map((s) => (
                  <div
                    key={s.id}
                    className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold">{s.title}</div>
                        <div className="mt-1 text-xs text-on-surface-variant">
                          {s.compiledCriteria.slice(0, 2).join(" · ")} · 保存于{" "}
                          {new Date(s.savedAt).toLocaleString("zh-CN")}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setViewSaved(s)}
                          className="rounded-lg border border-outline-variant px-2.5 py-1 text-xs hover:bg-surface-container-low"
                        >
                          打开快照
                        </button>
                        <button
                          type="button"
                          disabled={isAsking}
                          onClick={() => rerunSaved(s)}
                          className="rounded-lg border border-outline-variant px-2.5 py-1 text-xs hover:bg-surface-container-low disabled:opacity-50"
                        >
                          重跑
                        </button>
                        <button
                          type="button"
                          onClick={() => reopenInConversation(s)}
                          className="rounded-lg border border-outline-variant px-2.5 py-1 text-xs hover:bg-surface-container-low"
                        >
                          在对话中打开
                        </button>
                        <button
                          type="button"
                          onClick={() => renameSaved(s.id, s.title)}
                          className="rounded-lg border border-outline-variant px-2.5 py-1 text-xs hover:bg-surface-container-low"
                        >
                          重命名
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSaved(s.id, s.title)}
                          className="rounded-lg border border-outline-variant px-2.5 py-1 text-xs text-error hover:bg-error-container"
                        >
                          删除
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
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
