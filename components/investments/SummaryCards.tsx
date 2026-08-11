"use client";

import { RefreshCw } from "lucide-react";
import { DisclaimerNote } from "@/components/common/Disclaimer";
import { useMarketStatus } from "@/lib/hooks/useMarketStatus";
import {
  NOTIONAL_BASE,
  formatCny,
  formatPct,
  formatSignedCny,
} from "./model";

export interface SummaryTotals {
  value: number;
  dayChangeValue: number;
  dayChangePct: number;
  returnValue: number;
  returnPct: number;
  holdingCount: number;
  portfolioCount: number;
  missingQuotes: number;
}

/**
 * 三张摘要卡：模拟总市值 / 上一交易日变化 / 累计回报。
 * 转录 §3 的 Total Value / Last Session / Total Return 本地化，
 * `BUYING POWER` 在本产品不存在（不是券商账户），换成名义规模口径。
 */
export function SummaryCards({
  totals,
  loading,
  refreshing,
  onRefresh,
}: {
  totals: SummaryTotals;
  loading?: boolean;
  refreshing?: boolean;
  onRefresh: () => void;
}) {
  const marketStatus = useMarketStatus();

  if (loading) {
    return (
      <div className="mt-4 grid gap-3 sm:grid-cols-3" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-32 animate-pulse rounded-xl border border-outline-variant bg-surface-container"
          />
        ))}
      </div>
    );
  }

  const dayUp = totals.dayChangeValue >= 0;
  const totalUp = totals.returnValue >= 0;

  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-3">
      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">
            模拟总市值
          </span>
          <span className="rounded-full bg-surface-container px-2 py-0.5 text-[10px] font-semibold text-on-surface-variant">
            {marketStatus.label}
          </span>
        </div>
        <div className="mt-1 font-display text-2xl font-bold">
          {formatCny(totals.value)}
        </div>
        <dl className="mt-2 space-y-0.5 text-[11px] text-on-surface-variant">
          <div>名义规模 {formatCny(NOTIONAL_BASE)} / 组合</div>
          <div>
            {totals.holdingCount} 个标的 · {totals.portfolioCount} 个研究组合
          </div>
          <div>行情截至 {marketStatus.asOf}</div>
          {totals.missingQuotes > 0 && (
            <div className="text-j-warn">
              {totals.missingQuotes} 个标的暂无行情，已按权重计入市值
            </div>
          )}
        </dl>
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-outline-variant px-3 py-1 text-[11px] font-semibold text-on-surface-variant hover:border-primary/40 hover:text-primary disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`}
            aria-hidden
          />
          刷新行情
        </button>
      </div>

      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">
          上一交易日变化
        </span>
        <div
          className={`mt-1 font-display text-2xl font-bold ${
            dayUp ? "text-primary" : "text-error"
          }`}
        >
          {formatSignedCny(totals.dayChangeValue)}
        </div>
        <p className="mt-2 text-[11px] text-on-surface-variant">
          {formatPct(totals.dayChangePct)} · 仅统计有行情的标的
        </p>
      </div>

      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">
          累计回报
        </span>
        <div
          className={`mt-1 font-display text-2xl font-bold ${
            totalUp ? "text-primary" : "text-error"
          }`}
        >
          {formatPct(totals.returnPct)}
        </div>
        <p className="mt-2 text-[11px] text-on-surface-variant">
          {formatSignedCny(totals.returnValue)} · 相对手工录入的参考成本
        </p>
        <DisclaimerNote kind="positionEstimate" />
      </div>
    </div>
  );
}
