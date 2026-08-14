"use client";

/** Tab 2 我的持仓（仅持有可见）—— 转录 §5。 */

import { useState } from "react";
import { DisclaimerBlock, DisclaimerNote } from "@/components/common/Disclaimer";
import { PERIOD_KEYS, PERIOD_LABELS, type PeriodKey } from "@alpha/alphabase/company/types";
import {
  EmptyHint,
  MetricGrid,
  Section,
  SignedPct,
  SubBlock,
  TabShell,
  ToggleGroup,
} from "../primitives";
import { askFor, type CompanyTabProps } from "../tabProps";

export function PositionTab({ profile, tabMeta }: CompanyTabProps) {
  const position = profile.position;
  const [period, setPeriod] = useState<PeriodKey>(profile.performance.defaultPeriod);

  if (!position) {
    return <EmptyHint>该标的当前不在研究组合中，没有可展示的持仓测算。</EmptyHint>;
  }

  const row =
    profile.performance.returns.find((r) => r.period === period) ??
    profile.performance.returns[0];
  const gainUp = position.unrealizedPct.trim().startsWith("+");

  return (
    <TabShell
      label={tabMeta.sectionLabel}
      headline={position.headline}
      quickRead={position.quickRead}
      askQuestion={askFor(profile, "我的持仓：这笔仓位现在是什么状态？")}
    >
      <Section
        index="01"
        title="仓位指标"
        subtitle="基于手工录入的研究组合权重测算"
        askQuestion={askFor(profile, "01 仓位指标这组数字")}
      >
        <MetricGrid
          columns={3}
          items={[
            { label: "参考市值", value: position.marketValue },
            { label: "股数", value: position.shares },
            { label: "录入成本", value: position.avgCost },
            {
              label: "浮动盈亏",
              value: `${position.unrealizedAbs} / ${position.unrealizedPct}`,
              tone: gainUp ? "up" : "down",
            },
            { label: "组合权重", value: position.portfolioWeight },
          ]}
        />
        <SubBlock title="现价与成本对比">
          <p className="text-sm text-on-surface">{position.costCompare}</p>
        </SubBlock>
        <DisclaimerNote kind="positionEstimate" />
      </Section>

      <Section
        index="02"
        title="区间表现"
        subtitle={`对比基准：${profile.performance.benchmarkLabel}`}
        askQuestion={askFor(profile, "02 区间表现相对基准的差距")}
      >
        <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <ToggleGroup
            ariaLabel="选择区间"
            value={period}
            onChange={setPeriod}
            options={PERIOD_KEYS.map((k) => ({ key: k, label: PERIOD_LABELS[k] }))}
          />
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="text-[11px] text-on-surface-variant">本股</div>
              <div className="font-display mt-1 text-base font-bold">
                <SignedPct value={row.self} />
              </div>
            </div>
            <div>
              <div className="text-[11px] text-on-surface-variant">
                {profile.performance.benchmarkLabel}
              </div>
              <div className="font-display mt-1 text-base font-bold">
                <SignedPct value={row.benchmark} />
              </div>
            </div>
            <div>
              <div className="text-[11px] text-on-surface-variant">相对</div>
              <div className="font-display mt-1 text-base font-bold">
                <SignedPct value={row.relative} />
              </div>
            </div>
          </div>
          <p className="text-[11px] text-on-surface-variant">
            区间回报为价格口径，未计入分红与交易成本，也未按持仓时点加权。
          </p>
        </div>
      </Section>

      <Section
        index="03"
        title="组合暴露"
        askQuestion={askFor(profile, "03 组合暴露的口径")}
      >
        <MetricGrid
          columns={2}
          items={[
            { label: "占研究组合", value: position.portfolioWeight },
            { label: "直接暴露", value: position.directExposure, note: "不含基金穿透部分" },
          ]}
        />
      </Section>

      <Section
        index="04"
        title="归属组合"
        askQuestion={askFor(profile, "04 归属组合的分布")}
      >
        <div className="divide-y divide-outline-variant rounded-xl border border-outline-variant bg-surface-container-lowest">
          {position.heldIn.map((h) => (
            <div key={h.name} className="flex items-center justify-between px-4 py-3 text-sm">
              <span className="text-on-surface">{h.name}</span>
              <span className="font-mono text-xs text-on-surface-variant">{h.value}</span>
            </div>
          ))}
        </div>
      </Section>

      <DisclaimerBlock
        kinds={tabMeta.disclaimers}
        asOf={profile.identity.asOf}
        providers={profile.providers}
      />
    </TabShell>
  );
}
