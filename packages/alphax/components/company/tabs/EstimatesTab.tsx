"use client";

/** Tab 8 预期 —— 转录 §11：下次财报 → 周期与期间切换 → 一致预期区间 → 对比表 → 业绩记录。 */

import { useState } from "react";
import { DisclaimerBlock, DisclaimerNote } from "@/components/common/Disclaimer";
import { STATEMENT_FREQ_LABELS, type StatementFreq } from "@alpha/alphabase/company/types";
import { ThreePointBar } from "../charts";
import {
  DASH,
  EmptyHint,
  Section,
  TabShell,
  TableShell,
  Td,
  Th,
  ToggleGroup,
} from "../primitives";
import { NextEarningsCard, TrackRecordTable } from "../shared";
import { askFor, type CompanyTabProps } from "../tabProps";

const FREQS: StatementFreq[] = ["quarterly", "annual"];

export function EstimatesTab({ profile, tabMeta }: CompanyTabProps) {
  const e = profile.estimates;
  const [freq, setFreq] = useState<StatementFreq>("quarterly");
  const [chip, setChip] = useState<string>(e.consensus.period);

  const chips = e.periodChips[freq];
  const activeChip = chips.includes(chip) ? chip : chips[0];
  const covered = activeChip === e.consensus.period;

  return (
    <TabShell
      label={tabMeta.sectionLabel}
      headline={e.headline}
      quickRead={`${e.consensus.period} 一致预期每股收益 ${e.consensus.eps}，来自 ${e.consensus.analystCount} 家机构；${e.consensus.bandNote}。`}
      askQuestion={askFor(profile, "盈利预期：市场在预期什么？")}
    >
      <NextEarningsCard data={e.nextEarnings} />

      <Section
        index="01"
        title="一致预期"
        subtitle={`${STATEMENT_FREQ_LABELS[freq]}口径 · ${activeChip}`}
        askQuestion={askFor(profile, "01 一致预期的区间与离散度")}
      >
        <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <div className="flex flex-wrap gap-2">
            <ToggleGroup
              ariaLabel="选择预期周期"
              value={freq}
              onChange={(k) => {
                setFreq(k);
                setChip(e.periodChips[k][0]);
              }}
              options={FREQS.map((k) => ({ key: k, label: STATEMENT_FREQ_LABELS[k] }))}
            />
            <ToggleGroup
              ariaLabel="选择预期期间"
              value={activeChip}
              onChange={setChip}
              options={chips.map((c) => ({ key: c, label: c }))}
            />
          </div>

          {covered ? (
            <>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <div className="font-display text-2xl font-bold tracking-tight text-on-surface">
                  {e.consensus.eps}
                </div>
                <span className="text-xs text-on-surface-variant">
                  {e.consensus.bandNote} · {e.consensus.analystCount} 家机构给出每股收益预期
                </span>
              </div>
              <ThreePointBar low={e.consensus.low} mid={e.consensus.mid} high={e.consensus.high} />
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-on-surface-variant">
                <span>一致预期</span>
                <span>最近披露实际值</span>
                <span>较最近披露的变化</span>
              </div>
            </>
          ) : (
            <EmptyHint>
              {activeChip} 期间的一致预期尚未覆盖，暂无可展示的区间数据。
            </EmptyHint>
          )}
          <DisclaimerNote kind="forwardLooking" />
        </div>
      </Section>

      <Section
        index="02"
        title="预期与最近披露对比"
        askQuestion={askFor(profile, "02 预期与最近披露的差距")}
      >
        <TableShell minWidth={620}>
          <thead>
            <tr className="border-b border-outline-variant">
              <Th>指标</Th>
              <Th align="right">最近披露</Th>
              <Th align="right">一致预期</Th>
              <Th align="right">隐含变化</Th>
              <Th align="right">离散度</Th>
            </tr>
          </thead>
          <tbody>
            {e.comparison.map((c) => (
              <tr key={c.metric} className="border-b border-outline-variant/40 last:border-0">
                <Td>{c.metric}</Td>
                <Td align="right" mono tone={c.reported == null ? "muted" : "default"}>
                  {c.reported ?? DASH}
                </Td>
                <Td align="right" mono>
                  {c.consensus}
                </Td>
                <Td
                  align="right"
                  mono
                  tone={
                    c.impliedGrowth.startsWith("+")
                      ? "up"
                      : c.impliedGrowth.startsWith("-")
                        ? "down"
                        : "muted"
                  }
                >
                  {c.impliedGrowth}
                </Td>
                <Td align="right" tone="muted">
                  {c.uncertainty} · {c.analysts} 家
                </Td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      </Section>

      <TrackRecordTable rows={e.trackRecord} />

      <DisclaimerBlock
        kinds={tabMeta.disclaimers}
        asOf={profile.identity.asOf}
        providers={profile.providers}
      />
    </TabShell>
  );
}
