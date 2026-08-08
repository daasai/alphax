"use client";

import Link from "next/link";
import { Compass } from "lucide-react";
import { RESEARCH_SIMULATION_LABEL } from "@/lib/mockData";
import { useAppStore } from "@/lib/store";

export function PortfolioValueCard() {
  const portfolio = useAppStore((s) => s.getActivePortfolio());
  const holdings = portfolio?.holdings ?? [];
  const empty = holdings.length === 0;

  if (empty) {
    return (
      <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest p-4">
        <div className="text-xs font-medium text-on-surface-variant">模拟研究组合市值</div>
        <div className="font-display mt-1 text-2xl font-bold tracking-tight text-on-surface-variant">
          —
        </div>
        <p className="mt-2 text-sm text-on-surface-variant">
          尚未添加模拟持仓。布局保留，便于后续接入真实研究组合。
        </p>
        <Link
          href="/search"
          className="mt-3 inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-on-primary"
        >
          <Compass className="h-3.5 w-3.5" />
          引导我 · 开始研究
        </Link>
        <p className="mt-2 text-[11px] text-on-surface-variant">{RESEARCH_SIMULATION_LABEL}</p>
      </div>
    );
  }

  const totalWeight = holdings.reduce((sum, h) => sum + (h.weight ?? 0), 0);
  const simulatedValue = Math.round(100_000 * (totalWeight / 100));

  return (
    <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
      <div className="text-xs font-medium text-on-surface-variant">模拟研究组合市值</div>
      <div className="font-display mt-1 text-2xl font-bold tracking-tight">
        ¥{simulatedValue.toLocaleString("zh-CN")}
      </div>
      <div className="mt-1 text-sm font-semibold text-primary">
        {portfolio?.name ?? "研究组合"} · {holdings.length} 只标的
      </div>
      <p className="mt-2 text-[11px] text-on-surface-variant">{RESEARCH_SIMULATION_LABEL}</p>
    </div>
  );
}
