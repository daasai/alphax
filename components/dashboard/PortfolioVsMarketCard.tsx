"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "@/lib/store";

export function PortfolioVsMarketCard() {
  const portfolio = useAppStore((s) => s.getActivePortfolio());
  const [benchmarkPct, setBenchmarkPct] = useState<number | null>(null);
  const [benchmarkValue, setBenchmarkValue] = useState<number | null>(null);
  const portfolioHoldings = portfolio?.holdings ?? [];

  useEffect(() => {
    void fetch("/api/market/indices")
      .then((r) => r.json())
      .then((data: { cards: Array<{ id: string; value: number; changePct: number }> }) => {
        const hs300 = data.cards.find((c) => c.id === "hs300");
        if (hs300) {
          setBenchmarkValue(hs300.value);
          setBenchmarkPct(hs300.changePct);
        }
      });
  }, []);

  const portfolioDayPct =
    portfolioHoldings.length > 0 ? 0 : null;

  return (
    <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
      <div className="text-xs font-medium text-on-surface-variant">相对表现 · 近1日</div>
      {portfolioDayPct === null ? (
        <div className="font-display mt-1 text-lg font-semibold text-on-surface-variant">—</div>
      ) : (
        <div className="font-display mt-1 text-2xl font-bold tracking-tight text-primary">
          {portfolioDayPct >= 0 ? "+" : ""}{portfolioDayPct.toFixed(2)}% · 跟踪中
        </div>
      )}
      {benchmarkValue !== null && benchmarkPct !== null ? (
        <div className="mt-1 text-sm text-on-surface-variant">
          对比 沪深300 {benchmarkValue.toFixed(2)}（{benchmarkPct >= 0 ? "+" : ""}{benchmarkPct.toFixed(2)}%）
        </div>
      ) : (
        <div className="mt-1 text-sm text-on-surface-variant">加载基准中…</div>
      )}
      <p className="mt-2 text-[11px] text-on-surface-variant">模拟研究组合，非真实账户</p>
    </div>
  );
}
