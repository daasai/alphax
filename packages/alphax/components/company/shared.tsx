"use client";

/** 财务与预期两个 tab 共用的卡片 —— 转录 §9 / §11。 */

import { CalendarDays } from "lucide-react";
import type { NextEarnings, TrackRecordRow } from "@alpha/alphabase/company/types";
import { SubBlock, TableShell, Td, Th } from "./primitives";

export function NextEarningsCard({ data }: { data: NextEarnings }) {
  return (
    <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-on-surface-variant">
        <CalendarDays className="h-3.5 w-3.5" aria-hidden />
        下次财报
      </div>
      <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <div className="text-[11px] text-on-surface-variant">报告期</div>
          <div className="mt-0.5 text-sm font-semibold text-on-surface">{data.period}</div>
        </div>
        <div>
          <div className="text-[11px] text-on-surface-variant">预计披露</div>
          <div className="mt-0.5 text-sm font-semibold text-on-surface">
            {data.date} · {data.timing}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-on-surface-variant">距披露</div>
          <div className="font-display mt-0.5 text-sm font-bold text-primary">
            {data.daysUntil} 天
          </div>
        </div>
        <div>
          <div className="text-[11px] text-on-surface-variant">每股收益一致预期</div>
          <div className="mt-0.5 font-mono text-sm font-semibold text-on-surface">
            {data.epsEstimate}
          </div>
        </div>
      </div>
      <p className="mt-2 text-[11px] text-on-surface-variant">
        披露时间以公司公告为准，可能变更。
      </p>
    </div>
  );
}

export function TrackRecordTable({ rows }: { rows: TrackRecordRow[] }) {
  return (
    <SubBlock title="业绩记录">
      <TableShell minWidth={440}>
        <thead>
          <tr className="border-b border-outline-variant">
            <Th>报告期</Th>
            <Th align="right">实际</Th>
            <Th align="right">预期</Th>
            <Th align="right">差异</Th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.period} className="border-b border-outline-variant/40 last:border-0">
              <Td mono>{r.period}</Td>
              <Td align="right" mono>
                {r.actual}
              </Td>
              <Td align="right" mono tone="muted">
                {r.estimate}
              </Td>
              <Td
                align="right"
                mono
                tone={r.surprise.trim().startsWith("+") ? "up" : "down"}
              >
                {r.surprise}
              </Td>
            </tr>
          ))}
        </tbody>
      </TableShell>
    </SubBlock>
  );
}
