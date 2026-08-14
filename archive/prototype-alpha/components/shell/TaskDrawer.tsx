"use client";

import { useMemo, useState } from "react";
import { TASKS } from "@/lib/mockData";

const CATS = ["今日研究", "主题研究", "公司穿透", "比较与筛选", "判断复核", "策略回看", "研究整理"];

export function TaskDrawer({
  onSelect,
  onClose,
}: {
  onSelect: (text: string, taskId: string) => void;
  onClose: () => void;
}) {
  const [cat, setCat] = useState(CATS[0]);
  const items = useMemo(() => TASKS.filter((t) => t.category === cat), [cat]);

  return (
    <div className="absolute bottom-full left-0 right-0 mb-2 max-h-96 overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05)]">
      <div className="flex items-center justify-between border-b border-outline-variant/60 px-3 py-2">
        <span className="text-sm font-semibold tracking-normal">研究任务</span>
        <button type="button" onClick={onClose} className="text-xs text-on-surface-variant">
          关闭
        </button>
      </div>
      <div className="flex gap-1 overflow-x-auto border-b border-outline-variant/60 px-2 py-2 custom-scrollbar">
        {CATS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
              cat === c ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface-variant"
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="max-h-64 overflow-y-auto p-2 custom-scrollbar">
        {items.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              onSelect(t.text, t.id);
              onClose();
            }}
            className="mb-1 w-full rounded-lg px-3 py-2.5 text-left hover:bg-surface-container-low"
          >
            <div className="text-sm font-semibold">{t.name}</div>
            <div className="mt-0.5 text-xs text-on-surface-variant">{t.text}</div>
            <div className="mt-1 text-[11px] text-outline">
              适用：{t.appliesTo} · 产出：{t.expected}
              {t.lastRun ? ` · 上次：${t.lastRun}` : ""}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
