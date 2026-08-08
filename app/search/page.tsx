"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Compass, Search as SearchIcon } from "lucide-react";
import { AiMessage } from "@/components/ask/AiMessage";
import { SearchProgress } from "@/components/ask/SearchProgress";
import { GlobalAskBar } from "@/components/shell/GlobalAskBar";
import { INTENT_CARDS, TRENDING_SEARCHES } from "@/lib/mockData";
import { useAskSubmit } from "@/lib/useAskSubmit";
import { useAppStore } from "@/lib/store";
import type { SavedSearch } from "@/lib/types";

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function SearchPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"search" | "saved">("search");
  const [scope, setScope] = useState<"forYou" | "stocks" | "funds">("forYou");
  const [q, setQ] = useState("");
  const [viewSaved, setViewSaved] = useState<SavedSearch | null>(null);

  const savedSearches = useAppStore((s) => s.savedSearches);
  const pendingStages = useAppStore((s) => s.pendingStages);
  const startConversation = useAppStore((s) => s.startConversation);
  const appendMessage = useAppStore((s) => s.appendMessage);
  const { submit, rerun, isAsking: askBusy } = useAskSubmit();
  const isAsking = useAppStore((s) => s.isAsking) || askBusy;

  const cards = useMemo(
    () => INTENT_CARDS.filter((c) => scope === "forYou" || c.scope === scope),
    [scope],
  );

  const run = async (text: string) => {
    router.push("/conversations");
    await submit(text);
  };

  const reopenInConversation = (saved: SavedSearch) => {
    const convId = startConversation(saved.title, saved.utterance);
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
  };

  const groupLabel = (g: "motivation" | "event") => (g === "motivation" ? "动机" : "事件");

  return (
    <div className="flex h-full flex-col">
      <div className="custom-scrollbar flex-1 overflow-y-auto px-6 py-6 pb-36 lg:px-10">
        <div className="mx-auto max-w-4xl">
          <div className="flex gap-4 border-b border-outline-variant/60">
            {(
              [
                ["search", "搜索"],
                ["saved", "已保存搜索"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTab(id);
                  if (id === "search") setViewSaved(null);
                }}
                className={`pb-2 text-sm font-semibold ${
                  tab === id
                    ? "border-b-2 border-primary text-primary"
                    : "text-on-surface-variant"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "search" ? (
            <>
              <div className="mt-6">
                <div className="flex items-center gap-2 rounded-2xl border border-on-surface/70 bg-surface-container-lowest px-4 py-3">
                  <SearchIcon className="h-4 w-4 text-outline" />
                  <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && q.trim()) void run(q.trim());
                    }}
                    placeholder="搜索 A 股代码/名称，或描述筛选条件…"
                    className="w-full bg-transparent text-sm outline-none placeholder:text-outline"
                  />
                </div>
              </div>

              <div className="mt-6">
                <div className="mb-2 text-xs font-bold uppercase tracking-wide text-on-surface-variant">
                  趋势搜索
                </div>
                <div className="flex flex-wrap gap-2">
                  {TRENDING_SEARCHES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => void run(t)}
                      className="rounded-full bg-surface-container-low px-3 py-1.5 text-xs font-medium text-on-surface-variant hover:bg-primary-fixed hover:text-primary"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => void run("引导我 · 好股票")}
                className="mt-5 flex w-full items-center gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-left hover:border-primary/40"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-fixed text-primary">
                  <Compass className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold">引导我</div>
                  <div className="text-xs text-on-surface-variant">
                    先澄清研究目标，再给出中性下一步问题（非买卖推荐）
                  </div>
                </div>
              </button>

              <div className="mt-6 flex gap-2">
                {(
                  [
                    ["forYou", "为你推荐"],
                    ["stocks", "股票"],
                    ["funds", "基金"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setScope(id)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      scope === id
                        ? "bg-primary text-on-primary"
                        : "bg-surface-container-low text-on-surface-variant"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {cards.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => void run(c.title)}
                    className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4 text-left hover:border-primary/40"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-semibold">{c.title}</div>
                      <span className="rounded-full bg-secondary-container px-2 py-0.5 text-[11px] font-semibold text-on-secondary-container">
                        {c.resultCount}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-on-surface-variant">{c.description}</p>
                    <p className="mt-2 text-[11px] uppercase tracking-wide text-outline">
                      {groupLabel(c.group)}
                    </p>
                  </button>
                ))}
              </div>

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
                        onClick={() => {
                          const convId = startConversation(viewSaved.title, viewSaved.utterance);
                          void rerun(viewSaved.utterance, convId, viewSaved.id);
                          router.push("/conversations");
                        }}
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
                    onRerun={() => {
                      const convId = startConversation(viewSaved.title, viewSaved.utterance);
                      void rerun(viewSaved.utterance, convId, viewSaved.id);
                      router.push("/conversations");
                    }}
                  />
                </div>
              ) : savedSearches.length === 0 ? (
                <div className="rounded-xl border border-dashed border-outline-variant px-6 py-16 text-center text-sm text-on-surface-variant">
                  还没有已保存的搜索。运行一次搜索后，在结果表点「保存」。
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
                          onClick={() => reopenInConversation(s)}
                          className="rounded-lg border border-outline-variant px-2.5 py-1 text-xs hover:bg-surface-container-low"
                        >
                          在对话中打开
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
