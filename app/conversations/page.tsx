"use client";

import { useCallback } from "react";
import { AiMessage } from "@/components/ask/AiMessage";
import { SearchProgress } from "@/components/ask/SearchProgress";
import { GlobalAskBar } from "@/components/shell/GlobalAskBar";
import { useAskFollowUp } from "@/lib/useAskFollowUp";
import { useAppStore } from "@/lib/store";

export default function ConversationsPage() {
  const conversations = useAppStore((s) => s.conversations);
  const activeId = useAppStore((s) => s.activeConversationId);
  const setActive = useAppStore((s) => s.setActiveConversation);
  const pendingStages = useAppStore((s) => s.pendingStages);
  const isAsking = useAppStore((s) => s.isAsking);

  const active = conversations.find((c) => c.id === activeId) ?? conversations[0];
  const { submit, rerun } = useAskFollowUp();

  const handleRerun = useCallback(
    (utterance: string, savedSearchId?: string) => {
      if (!active?.id || isAsking) return;
      void rerun(utterance, active.id, savedSearchId);
    },
    [active?.id, isAsking, rerun],
  );

  return (
    <div className="flex h-full">
      <aside className="hidden w-64 shrink-0 border-r border-outline-variant/60 bg-surface-container-lowest md:flex md:flex-col">
        <div className="border-b border-outline-variant/60 px-4 py-3 font-display text-sm font-semibold">
          对话
        </div>
        <div className="custom-scrollbar flex-1 overflow-y-auto p-2">
          {conversations.length === 0 ? (
            <p className="px-2 py-6 text-center text-xs text-on-surface-variant">
              在下方提问栏开始一条新对话。
            </p>
          ) : (
            conversations.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActive(c.id)}
                className={`mb-1 w-full rounded-lg px-3 py-2.5 text-left text-sm ${
                  active?.id === c.id
                    ? "bg-primary-fixed text-primary"
                    : "hover:bg-surface-container-low"
                }`}
              >
                <div className="line-clamp-2 font-medium">{c.title}</div>
                <div className="mt-0.5 text-[11px] text-on-surface-variant">
                  {new Date(c.updatedAt).toLocaleString("zh-CN")}
                </div>
              </button>
            ))
          )}
        </div>
      </aside>

      <div className="relative flex min-w-0 flex-1 flex-col">
        <div className="custom-scrollbar flex-1 overflow-y-auto px-4 py-6 pb-36 lg:px-10">
          <div className="mx-auto max-w-3xl space-y-5">
            {!active && (
              <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-low px-6 py-16 text-center">
                <h1 className="font-display text-xl font-semibold">开始对话</h1>
                <p className="mt-2 text-sm text-on-surface-variant">
                  试试 A 股筛选、指标趋势，或从搜索页进入「引导我」澄清流程。
                </p>
              </div>
            )}

            {active?.messages.map((m) => {
              if (m.role === "user") {
                return (
                  <div key={m.id} className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl bg-surface-container px-4 py-2.5 text-sm text-on-surface">
                      {m.text}
                    </div>
                  </div>
                );
              }
              if (m.role === "ai" && m.payload) {
                const utterance =
                  m.payload.kind === "research" ? m.payload.utterance : undefined;
                const savedSearchId =
                  m.payload.kind === "research" ? m.payload.savedSearchId : undefined;
                return (
                  <AiMessage
                    key={m.id}
                    payload={m.payload}
                    onFollowUp={(t) => void submit(t, active.id)}
                    onRerun={
                      utterance ? () => handleRerun(utterance, savedSearchId) : undefined
                    }
                  />
                );
              }
              return null;
            })}

            {isAsking && pendingStages && <SearchProgress stages={pendingStages} />}

            {active && !isAsking && (
              <div className="flex flex-wrap gap-2 pt-2">
                {[
                  "通信设备里市盈率低于40的股票",
                  "新易盛最近公告",
                  "引导我 · 好股票",
                ].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void submit(q, active.id)}
                    className="rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-xs text-on-surface-variant hover:border-primary/40 hover:text-primary"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-surface via-surface/95 to-transparent px-4 pb-5 pt-10">
          <div className="pointer-events-auto">
            <GlobalAskBar inheritContext />
          </div>
        </div>
      </div>
    </div>
  );
}
