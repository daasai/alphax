"use client";

import { useState } from "react";
import { MessageSquare } from "lucide-react";
import {
  type HoldingRow,
  NO_QUOTE,
  formatCny,
  formatPct,
  formatPrice,
} from "./model";

type View = "ownership" | "overview" | "performance";

const VIEWS: { id: View; label: string }[] = [
  { id: "ownership", label: "持仓构成" },
  { id: "overview", label: "概览" },
  { id: "performance", label: "表现" },
];

/**
 * 重仓标的 —— 转录 §8：`#N` 排名列表 + Ownership / Overview / Performance 分组视图。
 * 行点击进入对话（非个股 overlay），这是转录记录的双路径中的对话侧。
 */
export function TopPositions({
  rows,
  loading,
  onAsk,
}: {
  rows: HoldingRow[];
  loading?: boolean;
  onAsk: (row: HoldingRow) => void;
}) {
  const [view, setView] = useState<View>("ownership");
  const ranked = [...rows].sort((a, b) => b.value - a.value).slice(0, 10);

  if (loading) {
    return (
      <div className="space-y-2" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-12 animate-pulse rounded-xl border border-outline-variant bg-surface-container"
          />
        ))}
      </div>
    );
  }

  if (ranked.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest px-4 py-10 text-center text-sm text-on-surface-variant">
        暂无持仓，无法生成重仓排名。
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex overflow-hidden rounded-full border border-outline-variant">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={view === v.id}
              onClick={() => setView(v.id)}
              className={`px-3 py-1 text-xs font-semibold ${
                view === v.id
                  ? "bg-primary text-on-primary"
                  : "text-on-surface-variant hover:bg-surface-container"
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] text-on-surface-variant">
          <MessageSquare className="h-3 w-3" aria-hidden />
          点击任意一行会带着该标的发起对话式研究
        </span>
      </div>

      <ul className="space-y-2">
        {ranked.map((row, i) => (
          <li key={`${row.portfolioId}-${row.tsCode}`}>
            <button
              type="button"
              onClick={() => onAsk(row)}
              aria-label={`用对话研究 ${row.name}`}
              className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-left hover:border-primary/40"
            >
              <div className="flex items-center gap-3">
                <span className="w-8 shrink-0 font-mono text-xs text-outline">
                  #{i + 1}
                </span>
                <span className="font-mono text-xs font-semibold text-primary">
                  {row.tsCode}
                </span>
                <span className="text-sm">{row.name}</span>
                {view === "overview" && (
                  <span className="text-[11px] text-on-surface-variant">
                    {row.board} · {row.industry}
                  </span>
                )}
              </div>
              <div className="text-right">
                {view === "performance" ? (
                  <>
                    <span
                      className={`font-mono text-xs font-semibold ${
                        (row.quote?.changePct ?? 0) >= 0
                          ? "text-primary"
                          : "text-error"
                      }`}
                    >
                      {row.quote ? formatPct(row.quote.changePct) : NO_QUOTE}
                    </span>
                    <span className="block text-[11px] text-on-surface-variant">
                      累计 {row.returnPct != null ? formatPct(row.returnPct) : "—"}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="font-mono text-xs">{formatCny(row.value)}</span>
                    <span className="block text-[11px] text-on-surface-variant">
                      {view === "ownership"
                        ? `权重 ${row.weight}% · ${row.portfolioName}`
                        : formatPrice(row.quote)}
                    </span>
                  </>
                )}
              </div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
