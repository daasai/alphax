"use client";

/** Tab 9 股东结构 —— 转录 §12：三流合一速读 → 跳转导读 → 01 机构 → 02 董监高 → 03 陆股通。 */

import { DisclaimerBlock, DisclaimerNote } from "@/components/common/Disclaimer";
import {
  EmptyHint,
  MetricGrid,
  Section,
  SubBlock,
  TabShell,
  TableShell,
  Td,
  Th,
} from "../primitives";
import { askFor, type CompanyTabProps } from "../tabProps";

function jumpTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function OwnershipTab({ profile, tabMeta }: CompanyTabProps) {
  const o = profile.ownership;
  const inst = o.institutional;
  const insider = o.insider;
  const nb = o.northbound;
  const hasInsiderMoves = insider.buys > 0 || insider.sells > 0;

  return (
    <TabShell
      label={tabMeta.sectionLabel}
      headline={o.headline}
      subtitle={o.subtitle}
      quickRead={o.quickRead}
      askQuestion={askFor(profile, "谁在买卖：三条资金线索能不能相互印证？")}
    >
      <div className="flex flex-wrap gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-on-surface-variant">
          跳转到
        </span>
        {o.sections.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => jumpTo(s.id)}
            className="rounded-full border border-outline-variant px-2.5 py-1 text-[11px] text-primary hover:border-primary"
          >
            {s.part} · {s.label}
          </button>
        ))}
      </div>

      <Section
        id={o.sections[0]?.id}
        index="01"
        title="基金与机构持仓"
        subtitle="基金季报披露口径"
        askQuestion={askFor(profile, "01 基金与机构持仓的变化")}
      >
        <MetricGrid
          columns={4}
          items={[
            {
              label: "季度持股市值变动",
              value: inst.stakeChange,
              tone: inst.stakeChange.startsWith("+") ? "up" : "down",
            },
            { label: "机构持股比例", value: inst.ownershipPct },
            { label: "披露基金数", value: inst.fundsReporting },
            { label: "合计持股市值", value: inst.totalStake },
          ]}
        />

        <SubBlock title="仓位变动只数">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "新进", value: inst.newCount },
              { label: "加仓", value: inst.increasedCount },
              { label: "减仓", value: inst.reducedCount },
              { label: "清仓", value: inst.closedCount },
            ].map((c) => (
              <div key={c.label}>
                <div className="text-[11px] text-on-surface-variant">{c.label}</div>
                <div className="font-display mt-0.5 text-base font-bold">
                  {c.value.toLocaleString("zh-CN")}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-on-surface-variant">{inst.netNote}</p>
        </SubBlock>

        <TableShell minWidth={560}>
          <thead>
            <tr className="border-b border-outline-variant">
              <Th>持有人</Th>
              <Th align="right">股数</Th>
              <Th align="right">市值</Th>
              <Th align="right">变动</Th>
            </tr>
          </thead>
          <tbody>
            {inst.holders.map((h) => (
              <tr key={h.name} className="border-b border-outline-variant/40 last:border-0">
                <Td>{h.name}</Td>
                <Td align="right" mono>
                  {h.shares}
                </Td>
                <Td align="right" mono>
                  {h.value}
                </Td>
                <Td
                  align="right"
                  mono
                  tone={
                    h.change.startsWith("+")
                      ? "up"
                      : h.change.startsWith("-")
                        ? "down"
                        : "muted"
                  }
                >
                  {h.change}
                </Td>
              </tr>
            ))}
          </tbody>
        </TableShell>
        <DisclaimerNote kind="positionEstimate" />
      </Section>

      <Section
        id={o.sections[1]?.id}
        index="02"
        title="董监高增减持"
        subtitle="按交易所披露的权益变动记录"
        askQuestion={askFor(profile, "02 董监高增减持的信号意义")}
      >
        <MetricGrid
          columns={3}
          items={[
            { label: "本期增持笔数", value: String(insider.buys) },
            { label: "本期减持笔数", value: String(insider.sells) },
            { label: "净变动股数", value: insider.netShares },
          ]}
        />

        {hasInsiderMoves ? null : (
          <EmptyHint>本期没有董监高增减持披露记录，下方仅列出关键人物基本信息。</EmptyHint>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          {insider.keyInsiders.map((k) => (
            <div
              key={k.name}
              className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-container text-sm font-semibold text-on-surface">
                  {k.initials}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-on-surface">{k.name}</div>
                  <div className="truncate text-[11px] text-on-surface-variant">{k.titles}</div>
                </div>
                <span className="ml-auto font-mono text-xs text-on-surface-variant">{k.net}</span>
              </div>

              {k.filings.length > 0 ? (
                <table className="mt-3 w-full text-left text-xs">
                  <thead>
                    <tr className="text-[11px] uppercase tracking-wide text-on-surface-variant">
                      <th className="py-1 font-semibold">类型</th>
                      <th className="py-1 text-right font-semibold">金额</th>
                      <th className="py-1 text-right font-semibold">日期</th>
                    </tr>
                  </thead>
                  <tbody>
                    {k.filings.map((f) => (
                      <tr key={`${f.type}-${f.date}`} className="border-t border-outline-variant/40">
                        <td className="py-1.5">{f.type}</td>
                        <td className="py-1.5 text-right font-mono">{f.value}</td>
                        <td className="py-1.5 text-right font-mono text-on-surface-variant">
                          {f.date}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="mt-3 text-xs text-on-surface-variant">本期无披露记录。</p>
              )}
            </div>
          ))}
        </div>
      </Section>

      <Section
        id={o.sections[2]?.id}
        index="03"
        title={nb.label}
        subtitle="交易所每日托管数据"
        askQuestion={askFor(profile, "03 陆股通持股的变化")}
      >
        <MetricGrid
          columns={2}
          items={[
            { label: "持股比例", value: nb.holdingPct },
            {
              label: "季度变动",
              value: nb.changeNote,
              tone: nb.changeNote.includes("+") ? "up" : "down",
            },
          ]}
        />
        <TableShell minWidth={360}>
          <thead>
            <tr className="border-b border-outline-variant">
              <Th>日期</Th>
              <Th align="right">持股比例</Th>
              <Th align="right">日变动</Th>
            </tr>
          </thead>
          <tbody>
            {nb.rows.map((row) => (
              <tr key={row.date} className="border-b border-outline-variant/40 last:border-0">
                <Td mono>{row.date}</Td>
                <Td align="right" mono>
                  {row.sharesPct}
                </Td>
                <Td align="right" mono tone={row.delta.startsWith("+") ? "up" : "down"}>
                  {row.delta}
                </Td>
              </tr>
            ))}
          </tbody>
        </TableShell>
        <p className="mt-3 text-xs leading-relaxed text-on-surface-variant">{nb.note}</p>
      </Section>

      <DisclaimerBlock
        kinds={tabMeta.disclaimers}
        asOf={profile.identity.asOf}
        providers={profile.providers}
      />
    </TabShell>
  );
}
