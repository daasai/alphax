"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { stockNarrativeAsk } from "@/lib/stockNarrative";
import { EMPTY_HOLDINGS } from "@/lib/constants/empty";
import { useAppStore } from "@/lib/store";
import { useAskSubmit } from "@/lib/useAskSubmit";

interface QuoteRow {
  tsCode: string;
  name: string;
  price: number;
  changePct: number;
}

/**
 * 持仓行情条 —— 双阅读路径的「叙述式」一侧。
 * 点击这里进入的是对话式研究；结构化的个股 overlay 由自选表的公司名入口打开。
 */
export function HoldingsTicker() {
  const { submit, isAsking } = useAskSubmit();
  const portfolio = useAppStore((s) => s.getActivePortfolio());
  const holdings = portfolio?.holdings ?? EMPTY_HOLDINGS;
  const [quotes, setQuotes] = useState<QuoteRow[]>([]);
  const [loading, setLoading] = useState(false);

  const loadQuotes = useCallback(() => {
    if (holdings.length === 0) {
      setQuotes([]);
      return;
    }
    setLoading(true);
    const codes = holdings.map((h) => h.tsCode).join(",");
    void fetch(`/api/market/quote?codes=${encodeURIComponent(codes)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: { quotes: QuoteRow[] }) => setQuotes(data.quotes ?? []))
      .catch(() => setQuotes([]))
      .finally(() => setLoading(false));
  }, [holdings]);

  useEffect(() => {
    loadQuotes();
  }, [loadQuotes]);

  if (holdings.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-outline-variant px-4 py-6 text-center">
        <p className="text-sm text-on-surface-variant">暂无持仓数据</p>
        <Link
          href="/investments"
          className="mt-2 inline-block text-xs font-semibold text-primary hover:underline"
        >
          导入持仓 →
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-[11px] text-on-surface-variant">
        <span>我的持仓 · 点击任一标的用对话方式研究</span>
        <span>{loading ? "刷新中…" : `共 ${holdings.length} 只`}</span>
      </div>
      <div className="-mx-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6">
        <div className="flex min-w-max gap-2">
          {holdings.map((h) => {
            const q = quotes.find((x) => x.tsCode === h.tsCode);
            const changePct = q?.changePct ?? 0;
            const price = q?.price ?? 0;
            const up = changePct >= 0;
            const ask = stockNarrativeAsk(h.name);
            return (
              <button
                key={h.tsCode}
                type="button"
                disabled={isAsking}
                onClick={() => void submit(ask)}
                aria-label={`发起提问：${ask}`}
                className="flex shrink-0 items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-1.5 transition-colors hover:border-primary/40 hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="rounded-full bg-secondary-container px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-on-secondary-container">
                  持有
                </span>
                <span className="text-xs font-semibold text-on-surface">{h.name}</span>
                <span className="text-xs tabular-nums text-on-surface-variant">
                  {price > 0 ? price.toFixed(2) : "—"}
                </span>
                {q && (
                  <span
                    className={`text-xs font-semibold tabular-nums ${up ? "text-primary" : "text-error"}`}
                  >
                    {up ? "↑" : "↓"} {Math.abs(changePct).toFixed(2)}%
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
