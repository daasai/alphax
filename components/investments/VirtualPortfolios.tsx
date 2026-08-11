"use client";

import { MessageSquare, PenLine, RefreshCw } from "lucide-react";
import { useMarketStatus } from "@/lib/hooks/useMarketStatus";
import { RowMenu } from "./RowMenu";
import {
  type PortfolioSummary,
  formatCny,
  formatPct,
  formatSignedCny,
} from "./model";

/**
 * 虚拟组合列表 —— 转录 §9：`PORTFOLIO / HOLDINGS / MKT VALUE / TODAY` 四列，
 * 页头带闭市状态、行情时间与创建入口。
 *
 * 创建入口保留两条：转录实测的对话式创建，以及本产品需要的表单式创建。
 */
export function VirtualPortfolios({
  summaries,
  activeId,
  loading,
  refreshing,
  onRefresh,
  onSelect,
  onAsk,
  onDelete,
  onCreateByConversation,
  onCreateByForm,
}: {
  summaries: PortfolioSummary[];
  activeId: string;
  loading?: boolean;
  refreshing?: boolean;
  onRefresh: () => void;
  onSelect: (id: string) => void;
  onAsk: (summary: PortfolioSummary) => void;
  onDelete: (id: string) => void;
  onCreateByConversation: () => void;
  onCreateByForm: () => void;
}) {
  const marketStatus = useMarketStatus();

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
          <span className="rounded-full bg-surface-container px-2 py-0.5 font-semibold">
            {marketStatus.label}
          </span>
          <span>行情截至 {marketStatus.asOf}</span>
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1 font-semibold hover:text-primary disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`}
              aria-hidden
            />
            立即刷新
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onCreateByConversation}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary"
          >
            <MessageSquare className="h-3.5 w-3.5" aria-hidden />
            用对话创建虚拟组合
          </button>
          <button
            type="button"
            onClick={onCreateByForm}
            className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant px-3 py-1.5 text-xs font-semibold text-on-surface-variant hover:border-primary/40 hover:text-primary"
          >
            <PenLine className="h-3.5 w-3.5" aria-hidden />
            手动录入创建
          </button>
        </div>
      </div>

      <p className="rounded-lg border border-outline-variant/60 bg-surface-container-low px-3 py-2 text-xs text-on-surface-variant">
        想说清目标就用对话创建，AI 会带着你把组合搭出来；已经想好持仓与权重，用手动录入更快，
        并且当场就能看到权重是否归一化。
      </p>

      {loading ? (
        <div className="space-y-2" aria-busy="true">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-12 animate-pulse rounded-xl border border-outline-variant bg-surface-container"
            />
          ))}
        </div>
      ) : summaries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest px-4 py-10 text-center">
          <p className="text-sm font-semibold">还没有虚拟组合</p>
          <p className="mt-1 text-xs text-on-surface-variant">
            用一句话描述你的研究思路，或者直接手动录入持仓。
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-outline-variant bg-surface-container-lowest">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-outline-variant/60 text-[11px] uppercase tracking-wide text-on-surface-variant">
                <th className="px-4 py-2.5 font-semibold">组合</th>
                <th className="px-4 py-2.5 text-right font-semibold">标的数</th>
                <th className="px-4 py-2.5 text-right font-semibold">模拟市值</th>
                <th className="px-4 py-2.5 text-right font-semibold">当日</th>
                <th className="px-4 py-2.5 text-right font-semibold">操作</th>
              </tr>
            </thead>
            <tbody>
              {summaries.map((s) => {
                const up = s.dayChangeValue >= 0;
                return (
                  <tr
                    key={s.id}
                    className="border-b border-outline-variant/40 hover:bg-surface-container-low"
                  >
                    <td className="px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => onSelect(s.id)}
                        className={`text-sm font-semibold hover:text-primary ${
                          s.id === activeId ? "text-primary" : ""
                        }`}
                      >
                        {s.name}
                      </button>
                      {s.id === activeId && (
                        <span className="ml-2 rounded-full bg-primary-fixed px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                          当前
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-xs">
                      {s.holdingCount}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-xs">
                      {formatCny(s.value)}
                    </td>
                    <td
                      className={`px-4 py-2.5 text-right font-mono text-xs ${
                        up ? "text-primary" : "text-error"
                      }`}
                    >
                      {formatSignedCny(s.dayChangeValue)}
                      <span className="block text-[11px]">
                        {formatPct(s.dayChangePct)}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <RowMenu
                        label={`${s.name} 行操作`}
                        items={[
                          { label: "设为当前组合", onSelect: () => onSelect(s.id) },
                          { label: "用对话研究", onSelect: () => onAsk(s) },
                          {
                            label: "删除组合",
                            onSelect: () => onDelete(s.id),
                            danger: true,
                          },
                        ]}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
