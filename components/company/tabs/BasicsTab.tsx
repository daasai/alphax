"use client";

/** Tab 4 公司概况 —— 转录 §7：语境段 → 主营业务（展开全文）→ 管理层 → 概览 → 标签。 */

import { useState } from "react";
import { DisclaimerBlock } from "@/components/common/Disclaimer";
import { MetricGrid, Section, TabShell, TableShell, Td, Th } from "../primitives";
import { askFor, type CompanyTabProps } from "../tabProps";

const TRUNCATE_AT = 120;

export function BasicsTab({ profile, tabMeta }: CompanyTabProps) {
  const b = profile.basics;
  const [expanded, setExpanded] = useState(false);
  const needsTruncate = b.description.length > TRUNCATE_AT;
  const shown = expanded || !needsTruncate ? b.description : `${b.description.slice(0, TRUNCATE_AT)}…`;

  return (
    <TabShell
      label={tabMeta.sectionLabel}
      headline={b.headline}
      subtitle={b.subtitle}
      askQuestion={askFor(profile, "公司概况：它靠什么赚钱？")}
    >
      <Section
        index="01"
        title="放在市场里看"
        askQuestion={askFor(profile, "01 放在市场里看这几句语境")}
      >
        <ul className="space-y-2 rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          {b.context.map((c) => (
            <li key={c} className="flex gap-2 text-sm leading-relaxed text-on-surface">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-on-surface-variant" aria-hidden />
              <span>{c}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        index="02"
        title="主营业务"
        askQuestion={askFor(profile, "02 主营业务的构成")}
      >
        <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <p className="text-sm leading-relaxed text-on-surface">{shown}</p>
          {needsTruncate ? (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="mt-2 text-xs font-medium text-primary hover:underline"
            >
              {expanded ? "收起" : "展开全文"}
            </button>
          ) : null}
        </div>
      </Section>

      <Section
        index="03"
        title="管理层"
        subtitle="取自公开披露文件；薪酬以已披露口径为准。"
        askQuestion={askFor(profile, "03 管理层结构与稳定度")}
      >
        <TableShell minWidth={420}>
          <thead>
            <tr className="border-b border-outline-variant">
              <Th>姓名</Th>
              <Th>职务</Th>
              <Th align="right">薪酬</Th>
            </tr>
          </thead>
          <tbody>
            {b.leadership.map((e) => (
              <tr key={e.name} className="border-b border-outline-variant/40 last:border-0">
                <Td>{e.name}</Td>
                <Td tone="muted">{e.title}</Td>
                <Td align="right" mono tone={e.pay ? "default" : "muted"}>
                  {e.pay ?? "薪酬未披露"}
                </Td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      </Section>

      <Section index="04" title="概览" askQuestion={askFor(profile, "04 概览这几项基础信息")}>
        <MetricGrid
          columns={3}
          items={b.glance.map((g) => ({ label: g.label, value: g.value }))}
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {b.tags.map((t) => (
            <span
              key={t}
              className="rounded-full border border-outline-variant bg-surface-container px-2.5 py-1 text-[11px] text-on-surface-variant"
            >
              {t}
            </span>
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
