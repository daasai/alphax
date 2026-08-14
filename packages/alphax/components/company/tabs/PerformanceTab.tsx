"use client";

/** Tab 3 表现 —— 转录 §6：价格表现 → 区间回报表 → 52 周区间 → 风险与流动性。 */

import { useState } from "react";
import { DisclaimerBlock, DisclaimerNote } from "@/components/common/Disclaimer";
import { PERIOD_KEYS, PERIOD_LABELS, type PeriodKey } from "@alpha/alphabase/company/types";
import { RangeBar } from "../charts";
import {
  MetricGrid,
  Section,
  SignedPct,
  TabShell,
  TableShell,
  Td,
  Th,
  ToggleGroup,
} from "../primitives";
import { askFor, type CompanyTabProps } from "../tabProps";

export function PerformanceTab({ profile, tabMeta }: CompanyTabProps) {
  const p = profile.performance;
  const [period, setPeriod] = useState<PeriodKey>(p.defaultPeriod);
  const row = p.returns.find((r) => r.period === period) ?? p.returns[0];

  return (
    <TabShell
      label={tabMeta.sectionLabel}
      headline={p.headline}
      subtitle={p.subtitle}
      quickRead={`${PERIOD_LABELS[period]}区间内本股 ${row.self.toFixed(2)}%，${p.benchmarkLabel} ${row.benchmark.toFixed(2)}%，相对 ${row.relative.toFixed(2)}%。`}
      askQuestion={askFor(profile, "近期表现：涨跌主要来自什么？")}
    >
      <Section
        index="01"
        title="价格表现"
        subtitle={`${PERIOD_LABELS[period]} · 对比 ${p.benchmarkLabel}`}
        askQuestion={askFor(profile, "01 价格表现与基准的差异")}
      >
        <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <ToggleGroup
            ariaLabel="选择区间"
            value={period}
            onChange={setPeriod}
            options={PERIOD_KEYS.map((k) => ({ key: k, label: PERIOD_LABELS[k] }))}
          />
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <div className="font-display text-2xl font-bold tracking-tight">
              <SignedPct value={row.self} />
            </div>
            <div className="text-sm text-on-surface-variant">
              相对 {p.benchmarkLabel} <SignedPct value={row.relative} />
            </div>
          </div>
          <div className="flex h-2 overflow-hidden rounded-full bg-surface-container">
            <div
              className={`h-full ${row.self >= 0 ? "bg-primary" : "bg-error"}`}
              style={{
                width: `${Math.min(100, Math.abs(row.self) / Math.max(Math.abs(row.self), Math.abs(row.benchmark), 1) * 100)}%`,
              }}
            />
          </div>
          <p className="text-[11px] text-on-surface-variant">
            价格口径回报，未计入分红与交易成本。基准为 {p.benchmarkLabel}。
          </p>
        </div>
      </Section>

      <Section
        index="02"
        title="分区间回报"
        subtitle="区间累计回报"
        askQuestion={askFor(profile, "02 分区间回报里哪一段最异常？")}
      >
        <TableShell minWidth={480}>
          <thead>
            <tr className="border-b border-outline-variant">
              <Th>区间</Th>
              <Th align="right">本股</Th>
              <Th align="right">{p.benchmarkLabel}</Th>
              <Th align="right">相对</Th>
            </tr>
          </thead>
          <tbody>
            {p.returns.map((r) => (
              <tr key={r.period} className="border-b border-outline-variant/40 last:border-0">
                <Td>{PERIOD_LABELS[r.period]}</Td>
                <Td align="right" mono tone={r.self >= 0 ? "up" : "down"}>
                  {r.self >= 0 ? "+" : ""}
                  {r.self.toFixed(2)}%
                </Td>
                <Td align="right" mono tone={r.benchmark >= 0 ? "up" : "down"}>
                  {r.benchmark >= 0 ? "+" : ""}
                  {r.benchmark.toFixed(2)}%
                </Td>
                <Td align="right" mono tone={r.relative >= 0 ? "up" : "down"}>
                  {r.relative >= 0 ? "+" : ""}
                  {r.relative.toFixed(2)}%
                </Td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      </Section>

      <Section
        index="03"
        title="52 周区间"
        askQuestion={askFor(profile, "03 现价在 52 周区间中的位置")}
      >
        <div className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 pb-4 pt-8">
          <RangeBar
            low={p.range52w.low}
            high={p.range52w.high}
            positionPct={p.range52w.positionPct}
            currentLabel={`现价 ${profile.identity.price.toLocaleString("zh-CN")}`}
          />
        </div>
      </Section>

      <Section
        index="04"
        title="风险与流动性"
        askQuestion={askFor(profile, "04 风险与流动性这六项指标")}
      >
        <MetricGrid
          columns={3}
          items={[
            { label: "贝塔", value: p.risk.beta },
            { label: "波动率 · 3 月", value: p.risk.vol3m },
            { label: "夏普 · 3 月", value: p.risk.sharpe3m },
            { label: "最大回撤", value: p.risk.maxDrawdown },
            { label: "成交量", value: p.risk.volume },
            { label: "平均成交量", value: p.risk.avgVolume },
          ]}
        />
        <p className="mt-3 text-sm text-on-surface">{p.riskNote}</p>
        <DisclaimerNote kind="modelScore" />
      </Section>

      <DisclaimerBlock
        kinds={tabMeta.disclaimers}
        asOf={profile.identity.asOf}
        providers={profile.providers}
      />
    </TabShell>
  );
}
