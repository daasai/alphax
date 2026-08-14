"use client";

/** Tab 10 财务体检 —— 转录 §13：三条评分刻度 → 分项打分 → 如何计算 + caveat。 */

import { DisclaimerBlock, DisclaimerNote } from "@/components/common/Disclaimer";
import type { HealthScale } from "@alpha/alphabase/company/types";
import { ScaleBar, ScoreDots } from "../charts";
import { Section, TabShell } from "../primitives";
import { askFor, type CompanyTabProps } from "../tabProps";

function ScaleCard({ scale }: { scale: HealthScale }) {
  return (
    <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-on-surface-variant">
          {scale.label}
        </span>
        <span className="font-display text-lg font-bold tracking-tight text-on-surface">
          {scale.display}
        </span>
      </div>
      <div className="mt-1 flex items-baseline gap-2 text-xs">
        <span className="font-medium text-primary">{scale.verdict}</span>
        <span className="text-on-surface-variant">{scale.note}</span>
      </div>
      <div className="mt-3">
        <ScaleBar value={scale.value} min={scale.min} max={scale.max} bands={scale.bands} />
      </div>
      <p className="mt-3 text-xs leading-relaxed text-on-surface-variant">{scale.explain}</p>
    </div>
  );
}

export function HealthTab({ profile, tabMeta }: CompanyTabProps) {
  const h = profile.health;

  return (
    <TabShell
      label={tabMeta.sectionLabel}
      headline={h.headline}
      quickRead={`三个独立模型的结果：综合评级 ${h.composite.display}（${h.composite.verdict}）、Piotroski ${h.piotroski.display}（${h.piotroski.verdict}）、Altman Z ${h.altman.display}（${h.altman.verdict}）。`}
      askQuestion={askFor(profile, "财务体检：这三个模型分之间有没有矛盾？")}
    >
      <Section
        index="01"
        title="三条评分刻度"
        askQuestion={askFor(profile, "01 三条评分刻度的含义")}
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <ScaleCard scale={h.composite} />
          <ScaleCard scale={h.piotroski} />
          <ScaleCard scale={h.altman} />
        </div>
        <DisclaimerNote kind="modelScore" />
      </Section>

      <Section
        index="02"
        title="分项打分"
        subtitle="综合评级由以下五项加权得到"
        askQuestion={askFor(profile, "02 分项打分里最弱的一项")}
      >
        <div className="divide-y divide-outline-variant rounded-xl border border-outline-variant bg-surface-container-lowest">
          {h.subScores.map((s) => (
            <div key={s.label} className="px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium text-on-surface">{s.label}</span>
                <div className="flex items-center gap-3">
                  <ScoreDots score={s.score} max={s.max} />
                  <span className="font-mono text-xs text-on-surface-variant">
                    {s.score}/{s.max}
                  </span>
                  <span className="text-xs font-medium text-primary">{s.grade}</span>
                </div>
              </div>
              <p className="mt-1 text-xs text-on-surface-variant">{s.note}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section
        index="03"
        title="如何计算"
        askQuestion={askFor(profile, "03 如何计算这套评分")}
      >
        <ol className="space-y-2 rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          {h.methodology.map((m, i) => (
            <li key={m} className="flex gap-3 text-sm leading-relaxed text-on-surface">
              <span className="font-mono text-xs text-on-surface-variant">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span>{m}</span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-xs leading-relaxed text-on-surface-variant">{h.caveat}</p>
      </Section>

      <DisclaimerBlock
        kinds={tabMeta.disclaimers}
        asOf={profile.identity.asOf}
        providers={profile.providers}
      />
    </TabShell>
  );
}
