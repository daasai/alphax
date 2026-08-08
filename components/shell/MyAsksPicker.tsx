"use client";

import { useMemo, useState } from "react";
import { ASK_TEMPLATES, MY_ASKS_CATEGORY_LABELS } from "@/lib/mockData";
import { useAppStore } from "@/lib/store";
import type { MyAsksCategory } from "@/lib/types";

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

export function MyAsksPicker({
  onSelect,
  onClose,
}: {
  onSelect: (text: string) => void;
  onClose: () => void;
}) {
  const customAsks = useAppStore((s) => s.customAsks);
  const addCustomAsk = useAppStore((s) => s.addCustomAsk);
  const updateCustomAsk = useAppStore((s) => s.updateCustomAsk);
  const deleteCustomAsk = useAppStore((s) => s.deleteCustomAsk);
  const [category, setCategory] = useState<MyAsksCategory>("Popular");
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  const items = useMemo(() => {
    const all = [...customAsks, ...ASK_TEMPLATES];
    return all.filter((a) => a.category === category);
  }, [category, customAsks]);

  return (
    <div
      role="dialog"
      aria-label="我的提问"
      className="absolute bottom-full left-0 right-0 mb-2 max-h-96 overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05)]"
    >
      <div className="flex items-center justify-between border-b border-outline-variant/60 px-3 py-2">
        <span className="font-display text-sm font-semibold text-on-surface">我的提问</span>
        <button
          type="button"
          onClick={onClose}
          className="text-xs text-on-surface-variant hover:text-on-surface"
        >
          关闭
        </button>
      </div>
      <div className="flex gap-1 overflow-x-auto border-b border-outline-variant/60 px-2 py-2 custom-scrollbar">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
              category === c
                ? "bg-primary text-on-primary"
                : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
            }`}
          >
            {MY_ASKS_CATEGORY_LABELS[c]}
          </button>
        ))}
      </div>

      <div className="border-b border-outline-variant/60 px-3 py-2">
        <div className="flex gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="保存个人提问模板…"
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
        {category === "Trade" ? (
          <p className="mt-1 text-[10px] text-on-surface-variant">
            交易类模板仅用于交易前研究预览，不执行真实下单。
          </p>
        ) : null}
      </div>

      <div className="max-h-52 overflow-y-auto p-2 custom-scrollbar">
        {items.length === 0 ? (
          <p className="px-2 py-4 text-center text-xs text-on-surface-variant">该分类暂无提问</p>
        ) : (
          items.map((item) => {
            const isCustom = !SYSTEM_TEMPLATE_IDS.has(item.id);
            const editing = editingId === item.id;
            return (
              <div
                key={item.id}
                className="mb-1 flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-surface-container-low"
              >
                {editing ? (
                  <>
                    <input
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="flex-1 rounded border border-outline-variant px-2 py-1 text-sm"
                      aria-label="编辑提问"
                    />
                    <button
                      type="button"
                      className="text-xs text-primary"
                      onClick={() => {
                        updateCustomAsk(item.id, editText.trim());
                        setEditingId(null);
                      }}
                    >
                      保存
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => onSelect(item.text)}
                      className="flex-1 rounded-lg px-2 py-2 text-left text-sm text-on-surface"
                    >
                      {item.text}
                    </button>
                    {isCustom ? (
                      <>
                        <button
                          type="button"
                          className="text-[10px] text-on-surface-variant hover:text-primary"
                          onClick={() => {
                            setEditingId(item.id);
                            setEditText(item.text);
                          }}
                        >
                          编辑
                        </button>
                        <button
                          type="button"
                          className="text-[10px] text-on-surface-variant hover:text-error"
                          onClick={() => deleteCustomAsk(item.id)}
                        >
                          删除
                        </button>
                      </>
                    ) : (
                      <span className="text-[10px] text-outline">系统</span>
                    )}
                  </>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
