"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { List } from "lucide-react";
import { AiMessage } from "@/components/ask/AiMessage";
import { SearchProgress } from "@/components/ask/SearchProgress";
import { GlobalAskBar } from "@/components/shell/GlobalAskBar";
import { getFollowUps } from "@/lib/followUps";
import { useAskFollowUp } from "@/lib/useAskFollowUp";
import { useAppStore } from "@/lib/store";
import type { Conversation } from "@/lib/types";

function sortConversations(items: Conversation[]) {
  return [...items].sort((a, b) => {
    const aPinned = a.pinned ?? false;
    const bPinned = b.pinned ?? false;
    if (aPinned !== bPinned) return bPinned ? 1 : -1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

function ConversationItem({
  conv,
  isActive,
  onSelect,
}: {
  conv: Conversation;
  isActive: boolean;
  onSelect: () => void;
}) {
  const renameConversation = useAppStore((s) => s.renameConversation);
  const pinConversation = useAppStore((s) => s.pinConversation);
  const archiveConversation = useAppStore((s) => s.archiveConversation);

  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(conv.title);
  const renameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (renaming) renameInputRef.current?.focus();
  }, [renaming]);

  const commitRename = () => {
    const trimmed = renameValue.trim();
    if (trimmed && trimmed !== conv.title) renameConversation(conv.id, trimmed);
    setRenaming(false);
    setMenuOpen(false);
  };

  return (
    <div
      className={`group relative mb-1 rounded-lg ${
        isActive ? "bg-primary-fixed text-primary" : "hover:bg-surface-container-low"
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        className="w-full rounded-lg px-3 py-2.5 pr-8 text-left text-sm"
      >
        {renaming ? (
          <input
            ref={renameInputRef}
            type="text"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitRename();
              if (e.key === "Escape") {
                setRenameValue(conv.title);
                setRenaming(false);
              }
            }}
            className="w-full rounded border border-outline-variant bg-surface px-1 py-0.5 text-sm font-medium text-on-surface"
          />
        ) : (
          <>
            <div className="line-clamp-2 font-medium">
              {conv.pinned && <span className="mr-1">📌</span>}
              {conv.title}
            </div>
            <div
              className={`mt-0.5 text-[11px] ${
                isActive ? "text-primary/70" : "text-on-surface-variant"
              }`}
            >
              {new Date(conv.updatedAt).toLocaleString("zh-CN")}
            </div>
          </>
        )}
      </button>

      {!renaming && (
        <div className="absolute right-1 top-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((v) => !v);
            }}
            className={`rounded p-1 text-xs opacity-0 transition-opacity hover:bg-surface-container group-hover:opacity-100 ${
              menuOpen ? "opacity-100" : ""
            } ${isActive ? "text-primary" : "text-on-surface-variant"}`}
            aria-label="对话操作"
          >
            ⋯
          </button>
          {menuOpen && (
            <div
              className="absolute right-0 z-10 mt-0.5 min-w-[7rem] rounded-lg border border-outline-variant/60 bg-surface-container-lowest py-1 shadow-md"
            >
              <button
                type="button"
                className="block w-full px-3 py-1.5 text-left text-xs hover:bg-surface-container-low"
                onClick={() => {
                  setRenameValue(conv.title);
                  setRenaming(true);
                  setMenuOpen(false);
                }}
              >
                重命名
              </button>
              <button
                type="button"
                className="block w-full px-3 py-1.5 text-left text-xs hover:bg-surface-container-low"
                onClick={() => {
                  pinConversation(conv.id);
                  setMenuOpen(false);
                }}
              >
                {conv.pinned ? "取消固定" : "固定"}
              </button>
              <button
                type="button"
                className="block w-full px-3 py-1.5 text-left text-xs hover:bg-surface-container-low"
                onClick={() => {
                  archiveConversation(conv.id);
                  setMenuOpen(false);
                }}
              >
                {conv.archived ? "取消归档" : "归档"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function ConversationsPage() {
  const conversations = useAppStore((s) => s.conversations);
  const activeId = useAppStore((s) => s.activeConversationId);
  const setActive = useAppStore((s) => s.setActiveConversation);
  const pendingStages = useAppStore((s) => s.pendingStages);
  const isAsking = useAppStore((s) => s.isAsking);

  const [showArchived, setShowArchived] = useState(false);
  const [showMobileList, setShowMobileList] = useState(false);

  const activeList = sortConversations(conversations.filter((c) => !c.archived));
  const archivedList = sortConversations(conversations.filter((c) => c.archived));

  const active =
    conversations.find((c) => c.id === activeId) ??
    activeList[0] ??
    archivedList[0];
  const { submit, rerun } = useAskFollowUp();

  const lastAiMessage = active?.messages.filter((m) => m.role === "ai").at(-1);
  const followUpChips = useMemo(
    () =>
      getFollowUps(
        lastAiMessage?.payload?.kind === "research" ? lastAiMessage.payload.plan : undefined,
      ),
    [lastAiMessage],
  );

  const handleRerun = useCallback(
    (utterance: string, savedSearchId?: string) => {
      if (!active?.id || isAsking) return;
      void rerun(utterance, active.id, savedSearchId);
    },
    [active?.id, isAsking, rerun],
  );

  const conversationSidebar = (
    <>
      <div className="border-b border-outline-variant/60 px-4 py-3 font-display text-sm font-semibold">
        对话
      </div>
      {archivedList.length > 0 && (
        <div className="border-b border-outline-variant/60 px-3 py-2">
          <button
            type="button"
            onClick={() => setShowArchived((v) => !v)}
            className="text-xs text-on-surface-variant hover:text-primary"
          >
            已归档 ({archivedList.length})
            <span className="ml-1">{showArchived ? "▾" : "▸"}</span>
          </button>
        </div>
      )}
      <div className="custom-scrollbar flex-1 overflow-y-auto p-2">
        {conversations.length === 0 ? (
          <p className="px-2 py-6 text-center text-xs text-on-surface-variant">
            在下方提问栏开始一条新对话。
          </p>
        ) : (
          <>
            {activeList.map((c) => (
              <ConversationItem
                key={c.id}
                conv={c}
                isActive={active?.id === c.id}
                onSelect={() => {
                  setActive(c.id);
                  setShowMobileList(false);
                }}
              />
            ))}
            {archivedList.length > 0 && showArchived && (
              <div className="mt-2 border-t border-outline-variant/40 pt-2">
                <div className="mb-1 px-2 text-[11px] font-medium text-on-surface-variant">
                  已归档 ({archivedList.length})
                </div>
                {archivedList.map((c) => (
                  <ConversationItem
                    key={c.id}
                    conv={c}
                    isActive={active?.id === c.id}
                    onSelect={() => {
                      setActive(c.id);
                      setShowMobileList(false);
                    }}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );

  return (
    <div className="flex h-full">
      <aside className="hidden w-64 shrink-0 border-r border-outline-variant/60 bg-surface-container-lowest md:flex md:flex-col">
        {conversationSidebar}
      </aside>

      {showMobileList && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="关闭对话列表"
            onClick={() => setShowMobileList(false)}
          />
          <aside className="relative flex w-[min(85vw,20rem)] flex-col bg-surface-container-lowest shadow-xl">
            {conversationSidebar}
          </aside>
        </div>
      )}

      <div className="relative flex min-w-0 flex-1 flex-col">
        <header className="flex min-h-11 shrink-0 items-center gap-2 border-b border-outline-variant/60 px-4 py-2 md:hidden">
          <button
            type="button"
            onClick={() => setShowMobileList(true)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low"
            aria-label="打开对话列表"
          >
            <List className="h-5 w-5" />
          </button>
          <h1 className="min-w-0 flex-1 truncate font-display text-sm font-semibold text-on-surface">
            {active?.title ?? "对话"}
          </h1>
        </header>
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
                    runId={
                      m.payload.kind === "research" ? m.payload.result.runId : m.id
                    }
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
                {followUpChips.map((q) => (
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
