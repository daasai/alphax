"use client";

import { useCallback, useEffect, useState } from "react";
import { useAppStore } from "@/lib/store";
import { useLiveQuotes } from "@/lib/hooks/useLiveQuotes";

export function PortfolioVsMarketCard() {
  const portfolio = useAppStore((s) => s.getActivePortfolio());
  const portfolioHoldings = portfolio?.holdings ?? [];
  const tsCodes = portfolioHoldings.map((h) => h.tsCode);
  const { quotes, loading: quotesLoading } = useLiveQuotes(tsCodes);

  const [benchmarkPct, setBenchmarkPct] = useState<number | null>(null);
  const [benchmarkValue, setBenchmarkValue] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadBenchmark = useCallback(() => {
    setLoading(true);
    setError(false);
    void fetch("/api/market/indices")
      .then((r) => {
        if (!r.ok) throw new Error("fetch failed");
        return r.json();
      })
      .then((data: { cards: Array<{ id: string; value: number; changePct: number }> }) => {
        const hs300 = data.cards.find((c) => c.id === "hs300");
        if (hs300) {
          setBenchmarkValue(hs300.value);
          setBenchmarkPct(hs300.changePct);
        }
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadBenchmark();
  }, [loadBenchmark]);

  const portfolioDayPct = (() => {
    if (portfolioHoldings.length === 0) return null;
    const weightHoldings = portfolioHoldings.filter(
      (h) => h.mode === "weight" && h.weight != null && h.weight > 0,
    );
    if (weightHoldings.length === 0) return null;

    let totalWeight = 0;
    let weightedChange = 0;
    for (const h of weightHoldings) {
      const q = quotes.find((x) => x.tsCode === h.tsCode);
      if (!q) continue;
      const w = h.weight ?? 0;
      totalWeight += w;
      weightedChange += w * q.changePct;
    }
    if (totalWeight === 0) return null;
    return weightedChange / totalWeight;
  })();

  const isLoading = loading || quotesLoading;

  return (
    <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
      <div className="text-xs font-medium text-on-surface-variant">相对表现 · 近1日</div>
      {isLoading ? (
        <div className="mt-1 h-8 w-32 animate-pulse rounded bg-surface-container-low" />
      ) : portfolioDayPct === null ? (
        <div className="font-display mt-1 text-lg font-semibold text-on-surface-variant">—</div>
      ) : (
        <div className="font-display mt-1 text-2xl font-bold tracking-tight text-primary">
          {portfolioDayPct >= 0 ? "+" : ""}{portfolioDayPct.toFixed(2)}% · 跟踪中
        </div>
      )}
      {isLoading ? (
        <div className="mt-1 h-4 w-48 animate-pulse rounded bg-surface-container-low" />
      ) : error ? (
        <div className="mt-1 text-sm text-on-surface-variant">
          — <span className="text-[11px]">数据暂时不可用</span>
        </div>
      ) : benchmarkValue !== null && benchmarkPct !== null ? (
        <div className="mt-1 text-sm text-on-surface-variant">
          对比 沪深300 {benchmarkValue.toFixed(2)}（{benchmarkPct >= 0 ? "+" : ""}{benchmarkPct.toFixed(2)}%）
        </div>
      ) : (
        <div className="mt-1 text-sm text-on-surface-variant">—</div>
      )}
      <p className="mt-2 text-[11px] text-on-surface-variant">基于你的研究组合权重与市场行情</p>
    </div>
  );
}
