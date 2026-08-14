"use client";

/** Tab 6 财务 —— 转录 §9：下次财报 → 01 报表矩阵 → 02 收入结构 → 业绩记录 → 03 关键比率。 */

import { useState } from "react";
import { DisclaimerBlock, DisclaimerNote } from "@/components/common/Disclaimer";
import {
  STATEMENT_FREQ_LABELS,
  STATEMENT_KIND_LABELS,
  type StatementFreq,
  type StatementKind,
} from "@alpha/alphabase/company/types";
import { MiniBarChart, ShareBar } from "../charts";
import {
  AskChip,
  DASH,
  Section,
  SubBlock,
  TabShell,
  TableShell,
  Td,
  Th,
  ToggleGroup,
} from "../primitives";
import { NextEarningsCard, TrackRecordTable } from "../shared";
import { askFor, type CompanyTabProps } from "../tabProps";

const KINDS: StatementKind[] = ["income", "balance", "cashflow"];
const FREQS: StatementFreq[] = ["quarterly", "annual"];

export function FinancialsTab({ profile, tabMeta }: CompanyTabProps) {
  const f = profile.financials;
  const [kind, setKind] = useState<StatementKind>("income");
  const [freq, setFreq] = useState<StatementFreq>("quarterly");

  const periods = f.periods[freq];
  const rows = f.statements[freq][kind];

  return (
    <TabShell
      label={tabMeta.sectionLabel}
      headline={f.headline}
      quickRead={`按 ${STATEMENT_FREQ_LABELS[freq]}口径展示最近 ${periods.length} 期${STATEMENT_KIND_LABELS[kind]}；下次财报预计 ${f.nextEarnings.date} 披露。`}
      askQuestion={askFor(profile, "已披露财务：这份报表里最值得注意的变化")}
    >
      <NextEarningsCard data={f.nextEarnings} />

      <Section
        index="01"
        title="报表"
        subtitle={`${STATEMENT_FREQ_LABELS[freq]} · 最近 ${periods.length} 期`}
        askQuestion={askFor(profile, `01 报表中的${STATEMENT_KIND_LABELS[kind]}`)}
      >
        <div className="flex flex-wrap gap-2">
          <ToggleGroup
            ariaLabel="选择报表类型"
            value={kind}
            onChange={setKind}
            options={KINDS.map((k) => ({ key: k, label: STATEMENT_KIND_LABELS[k] }))}
          />
          <ToggleGroup
            ariaLabel="选择报表周期"
            value={freq}
            onChange={setFreq}
            options={FREQS.map((k) => ({ key: k, label: STATEMENT_FREQ_LABELS[k] }))}
          />
        </div>

        <TableShell minWidth={640}>
          <thead>
            <tr className="border-b border-outline-variant">
              <Th>科目</Th>
              {periods.map((p) => (
                <Th key={p} align="right">
                  {p}
                </Th>
              ))}
              <Th align="right">同比</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.metric} className="border-b border-outline-variant/40 last:border-0">
                <Td>
                  {r.metric}
                  {r.note ? (
                    <span className="ml-2 text-[11px] text-on-surface-variant">{r.note}</span>
                  ) : null}
                </Td>
                {periods.map((p, i) => (
                  <Td key={p} align="right" mono tone={r.values[i] == null ? "muted" : "default"}>
                    {r.values[i] ?? DASH}
                  </Td>
                ))}
                <Td
                  align="right"
                  mono
                  tone={r.yoy == null ? "muted" : r.yoy.startsWith("+") ? "up" : "down"}
                >
                  {r.yoy ?? DASH}
                </Td>
              </tr>
            ))}
          </tbody>
        </TableShell>

        <SubBlock title="营收趋势">
          <MiniBarChart data={f.revenueTrend} unit="亿" />
          <DisclaimerNote kind="companyProfile" />
        </SubBlock>
      </Section>

      <Section
        index="02"
        title="收入结构"
        subtitle={f.revenueMix.window}
        askQuestion={askFor(profile, "02 收入结构的变化趋势")}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <SubBlock title="按产品">
            <div className="space-y-3">
              {f.revenueMix.byProduct.map((s) => (
                <ShareBar key={s.label} {...s} />
              ))}
            </div>
          </SubBlock>
          <SubBlock title="按地区 / 渠道">
            <div className="space-y-3">
              {f.revenueMix.byGeography.map((s) => (
                <ShareBar key={s.label} {...s} />
              ))}
            </div>
          </SubBlock>
        </div>
      </Section>

      <TrackRecordTable rows={f.trackRecord} />

      <Section
        index="03"
        title="关键比率"
        askQuestion={askFor(profile, "03 关键比率这四组")}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {f.ratioGroups.map((g) => (
            <div
              key={g.id}
              className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-on-surface-variant">
                  {g.label}
                </div>
                <AskChip label={g.prompt} question={`${g.prompt}（${askFor(profile, `${g.label}比率`)}）`} />
              </div>
              <dl className="mt-3 space-y-1.5">
                {g.items.map((it) => (
                  <div key={it.label} className="flex items-baseline justify-between gap-2 text-sm">
                    <dt className="text-on-surface-variant">{it.label}</dt>
                    <dd className="font-mono text-xs font-semibold text-on-surface">{it.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-on-surface-variant">{f.scoreFootnote}</p>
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
