"use client";

import { useMemo, useState } from "react";
import { Check, Crown, Maximize2, Minimize2, Pencil, Trash2, X } from "lucide-react";
import { ASK_TEMPLATES, MY_ASKS_CATEGORY_LABELS } from "@/lib/uiConstants";
import { buildPopularAsks } from "@/lib/recentAsks";
import { useAppStore } from "@/lib/store";
import type { MyAsksCategory } from "@/lib/types";
import { AskIcon } from "./AskIcon";

const CATEGORIES: MyAsksCategory[] = [
  "Popular",
  "Portfolio",
  "Research",
  "Ideas",
  "Fast Actions",
  "Trade",
  "Education",
];

const SYSTEM_TEMPLATE_IDS = new Set(ASK_TEMPLATES.map((a) => a.id));

const TEMPLATE_COUNT = CATEGORIES.reduce<Record<string, number>>((acc, c) => {
  acc[c] = ASK_TEMPLATES.filter((a) => a.category === c).length;
  return acc;
}, {});

export function MyAsksPicker({
  onSelect,
  onClose,
}: {
  onSelect: (text: string) => void;
  onClose: () => void;
}) {
  const history = useAppStore((s) => s.history);
  const customAsks = useAppStore((s) => s.customAsks);
  const addCustomAsk = useAppStore((s) => s.addCustomAsk);
  const updateCustomAsk = useAppStore((s) => s.updateCustomAsk);
  const deleteCustomAsk = useAppStore((s) => s.deleteCustomAsk);
  const [category, setCategory] = useState<MyAsksCategory>("Popular");
  const [expanded, setExpanded] = useState(false);
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  // 「热门」是最近使用的动态列表，账户有历史后由历史填充（转录 02 §6.9）
  const popular = useMemo(() => buildPopularAsks(history), [history]);
  const fromRecent = category === "Popular" && popular.dynamic;

  const items = useMemo(() => {
    const custom = customAsks.filter((a) => a.category === category);
    const base =
      category === "Popular"
        ? popular.items
        : ASK_TEMPLATES.filter((a) => a.category === category);
    return [...custom, ...base];
  }, [category, customAsks, popular]);

  return (
    <>
      {expanded ? (
        <button
          type="button"
          aria-label="关闭我的提问"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-on-surface/20 backdrop-blur-sm"
        />
      ) : null}

      <div
        role="dialog"
        aria-label="我的提问"
        className={`flex flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05)] ${
          expanded
            ? "fixed inset-x-4 inset-y-6 z-50 lg:inset-x-[12vw]"
            : "absolute bottom-full left-0 right-0 mb-2 max-h-[28rem]"
        }`}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-outline-variant/60 px-3 py-2">
          <span className="font-display text-sm font-semibold text-on-surface">我的提问</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-pressed={expanded}
              aria-label={expanded ? "退出全屏" : "展开全屏"}
              title={expanded ? "退出全屏" : "展开全屏"}
              className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
            >
              {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭"
              title="关闭"
              className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="提问分类"
          className="custom-scrollbar flex shrink-0 gap-1 overflow-x-auto border-b border-outline-variant/60 px-2 py-2"
        >
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={category === c}
              onClick={() => setCategory(c)}
              className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                category === c
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
              }`}
            >
              {MY_ASKS_CATEGORY_LABELS[c]}
              <span className="ml-1 opacity-60">{TEMPLATE_COUNT[c]}</span>
            </button>
          ))}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 px-3 pt-2">
          <span className="text-xs font-semibold text-on-surface">
            {MY_ASKS_CATEGORY_LABELS[category]}
          </span>
          <span className="text-[11px] text-on-surface-variant">{items.length} 条</span>
          {fromRecent ? (
            <span className="rounded-full bg-primary-fixed px-2 py-0.5 text-[10px] font-medium text-primary">
              来自最近使用
            </span>
          ) : null}
        </div>

        <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto px-3 py-2">
          {items.length === 0 ? (
            <p className="px-2 py-6 text-center text-xs text-on-surface-variant">该分类暂无提问</p>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2">
              {items.map((item) => {
                const isCustom = !SYSTEM_TEMPLATE_IDS.has(item.id) && !item.id.startsWith("recent-");
                if (editingId === item.id) {
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-2 rounded-xl border border-primary/40 bg-surface-container-lowest p-3"
                    >
                      <input
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        aria-label="编辑提问"
                        className="w-full rounded-lg border border-outline-variant px-2 py-1 text-xs outline-none focus:border-primary"
                      />
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-lg px-2 py-1 text-[11px] text-on-surface-variant hover:bg-surface-container-low"
                        >
                          取消
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = editText.trim();
                            if (next) updateCustomAsk(item.id, next);
                            setEditingId(null);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-primary px-2 py-1 text-[11px] font-semibold text-on-primary"
                        >
                          <Check className="h-3 w-3" />
                          保存
                        </button>
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={item.id} className="relative">
                    <button
                      type="button"
                      onClick={() => onSelect(item.text)}
                      className="flex h-full w-full flex-col items-start gap-2 rounded-xl border border-outline-variant bg-surface-container-lowest p-3 pr-7 text-left transition-colors hover:border-primary/40 hover:bg-surface-container-low"
                    >
                      <AskIcon name={item.icon} className="h-4 w-4 text-primary" />
                      <span className="text-xs font-medium leading-snug text-on-surface">
                        {item.text}
                      </span>
                    </button>
                    {item.premium ? (
                      <span
                        title="Premium 功能"
                        className="pointer-events-none absolute right-2 top-2 text-primary"
                      >
                        <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="sr-only">Premium</span>
                      </span>
                    ) : null}
                    {isCustom ? (
                      <div className="absolute bottom-1.5 right-1.5 flex gap-0.5">
                        <button
                          type="button"
                          aria-label={`编辑「${item.text}」`}
                          onClick={() => {
                            setEditingId(item.id);
                            setEditText(item.text);
                          }}
                          className="rounded p-1 text-on-surface-variant hover:bg-surface-container hover:text-primary"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          aria-label={`删除「${item.text}」`}
                          onClick={() => deleteCustomAsk(item.id)}
                          className="rounded p-1 text-on-surface-variant hover:bg-surface-container hover:text-error"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-outline-variant/60 px-3 py-2">
          <div className="flex gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="本次会话的提问模板…"
              aria-label="新提问模板"
              className="flex-1 rounded-lg border border-outline-variant px-2 py-1.5 text-sm outline-none focus:border-primary"
            />
            <button
              type="button"
              disabled={!draft.trim()}
              onClick={() => {
                addCustomAsk(draft.trim(), category);
                setDraft("");
              }}
              className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary disabled:opacity-40"
            >
              保存
            </button>
          </div>
          <p className="mt-1 text-[10px] text-on-surface-variant">
            自定义提问仅保存在本次会话，刷新页面后会消失。
            {category === "Trade" ? " 交易类模板仅用于交易前研究预览，不执行真实下单。" : ""}
          </p>
        </div>
      </div>
    </>
  );
}
