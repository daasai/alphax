"use client";

import { useMemo, useState } from "react";
import { Modal } from "./Modal";
import { useSecuritySearch } from "@/lib/hooks/useSecuritySearch";
import type { SecurityMeta } from "./model";

/** 添加标的弹层 —— 转录 §10「Add Ticker」四元素：标题 / 搜索输入 / 结果列 / 双按钮 */
export function AddTickerDialog({
  existing,
  onClose,
  onAdd,
}: {
  existing: string[];
  onClose: () => void;
  onAdd: (security: SecurityMeta) => void;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const { results, loading } = useSecuritySearch(query);

  const filtered = useMemo(
    () => results.filter((s) => !existing.includes(s.tsCode)),
    [results, existing],
  );

  const picked = filtered.find((s) => s.tsCode === selected);

  return (
    <Modal
      title="添加标的"
      description="搜索 A 股代码或名称，加入自选不代表持有或权重分配。"
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-outline-variant px-4 py-1.5 text-xs font-semibold text-on-surface-variant"
          >
            取消
          </button>
          <button
            type="button"
            disabled={!picked}
            onClick={() => {
              if (picked) onAdd(picked);
            }}
            className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-on-primary disabled:opacity-40"
          >
            加入自选
          </button>
        </>
      }
    >
      <input
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setSelected(null);
        }}
        placeholder="输入代码或名称，如 600519 或 茅台"
        className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm outline-none focus:border-primary"
        autoFocus
      />
      <div className="mt-3 max-h-56 overflow-y-auto rounded-xl border border-outline-variant">
        {loading && query.trim() ? (
          <p className="px-4 py-3 text-xs text-on-surface-variant">搜索中…</p>
        ) : filtered.length === 0 ? (
          <p className="px-4 py-3 text-xs text-on-surface-variant">
            {query.trim() ? "无匹配结果" : "输入关键词开始搜索"}
          </p>
        ) : (
          filtered.map((s) => (
            <button
              key={s.tsCode}
              type="button"
              onClick={() => setSelected(s.tsCode)}
              className={`flex w-full items-center justify-between border-b border-outline-variant/40 px-4 py-2.5 text-left text-sm last:border-b-0 ${
                selected === s.tsCode ? "bg-primary-fixed" : "hover:bg-surface-container-low"
              }`}
            >
              <span>
                <span className="font-medium">{s.name}</span>
                <span className="ml-2 font-mono text-xs text-on-surface-variant">{s.tsCode}</span>
              </span>
              <span className="text-[11px] text-on-surface-variant">{s.industry}</span>
            </button>
          ))
        )}
      </div>
    </Modal>
  );
}
