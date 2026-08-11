"use client";

/** Tab 7 一致预期 —— 转录 §10：01 结论 → 02 预期分布 → 03 三派对比 → 04 近期机构动作。 */

import { DisclaimerBlock, DisclaimerNote } from "@/components/common/Disclaimer";
import { TargetScatter } from "../charts";
import { MetricGrid, Section, SubBlock, TabShell } from "../primitives";
import { askFor, type CompanyTabProps } from "../tabProps";

const MOVE_LABELS: Record<"raised" | "lowered" | "initiated", string> = {
  raised: "上调",
  lowered: "下调",
  initiated: "首次覆盖",
};

/** 从密集区文案里取回区间端点，取不到时按均值 ±7% 估一个带宽 */
function clusterBand(note: string, avg: number): [number, number] {
  const m = note.match(/([\d,.]+)\s*[–—-]\s*([\d,.]+)/);
  if (m) {
    const lo = Number(m[1].replace(/,/g, ""));
    const hi = Number(m[2].replace(/,/g, ""));
    if (Number.isFinite(lo) && Number.isFinite(hi) && hi > lo) return [lo, hi];
  }
  return [avg * 0.93, avg * 1.07];
}

export function RatingsTab({ profile, tabMeta }: CompanyTabProps) {
  const r = profile.ratings;
  const d = r.distribution;
  const [clusterLow, clusterHigh] = clusterBand(d.clusterNote, d.avg);

  return (
    <TabShell
      label={tabMeta.sectionLabel}
      headline={r.headline}
      quickRead={`${r.verdict.analystCount} 家机构覆盖，聚合评级「${r.verdict.rating}」，预期均值 ${r.verdict.avgTarget}（较现价 ${r.verdict.impliedPct}）。以下均为第三方聚合，非本产品结论。`}
      askQuestion={askFor(profile, "卖方一致预期：分歧点在哪里？")}
    >
      <Section
        index="01"
        title="结论"
        subtitle={`${r.verdict.analystCount} 家分析师 · ${r.verdict.sourceCount} 个数据源 · 更新于 ${r.verdict.updatedAt}`}
        askQuestion={askFor(profile, "01 结论里的聚合评级")}
      >
        <MetricGrid
          columns={3}
          items={[
            { label: "聚合评级", value: r.verdict.rating },
            {
              label: "预期均值",
              value: r.verdict.avgTarget,
              note: `较现价 ${r.verdict.impliedPct}`,
            },
            {
              label: "预期区间",
              value: `${r.verdict.rangeLow} – ${r.verdict.rangeHigh}`,
              note: `${r.verdict.rangeLowPct} / ${r.verdict.rangeHighPct}`,
            },
          ]}
        />
        <DisclaimerNote kind="analystAggregate" />
      </Section>

      <Section
        index="02"
        title="预期分布"
        subtitle="12 个月目标价预期 · 近期更新"
        askQuestion={askFor(profile, "02 预期分布的密集区")}
      >
        <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <TargetScatter
            dots={d.dots}
            axisMin={d.axisMin}
            axisMax={d.axisMax}
            now={d.now}
            avg={d.avg}
            clusterLow={clusterLow}
            clusterHigh={clusterHigh}
          />
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-on-surface-variant">
            <span>增持及以上 {d.buy}</span>
            <span>中性 {d.hold}</span>
            <span>减持 {d.sell}</span>
            <span className="font-mono">
              区间 {d.rangeLow.toLocaleString("zh-CN")} – {d.rangeHigh.toLocaleString("zh-CN")}
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-on-surface-variant">{d.note}</p>
          <p className="mt-1 text-xs font-medium text-on-surface">{d.clusterNote}</p>
          <DisclaimerNote kind="forwardLooking" />
        </div>
      </Section>

      <Section
        index="03"
        title="三派对比"
        subtitle="每一派在赌什么"
        askQuestion={askFor(profile, "03 三派对比的核心分歧")}
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {r.camps.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4"
            >
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold text-on-surface">{c.label}</span>
                <span className="font-mono text-xs text-on-surface-variant">{c.sharePct}%</span>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-surface-container">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${c.sharePct}%` }}
                />
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-on-surface-variant">
                <span>{c.analysts} 家</span>
                <span className="font-mono">均值 {c.avgTarget ?? "—"}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-on-surface-variant">{c.thesis}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section
        index="04"
        title="近期机构动作"
        subtitle="评级与预期变动"
        askQuestion={askFor(profile, "04 近期机构动作的方向")}
      >
        <div className="space-y-2">
          {r.streetMoves.map((m) => (
            <div
              key={m.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    m.kind === "raised"
                      ? "bg-primary text-on-primary"
                      : m.kind === "lowered"
                        ? "bg-error-container text-on-error-container"
                        : "border border-outline-variant text-on-surface-variant"
                  }`}
                >
                  {MOVE_LABELS[m.kind]}
                </span>
                <span className="text-sm text-on-surface">{m.firm}</span>
              </div>
              <div className="flex items-center gap-3 font-mono text-xs text-on-surface-variant">
                <span>
                  {m.from ? `${m.from} → ` : ""}
                  <span className="font-semibold text-on-surface">{m.to}</span>
                </span>
                {m.deltaPct ? (
                  <span className={m.deltaPct.startsWith("+") ? "text-primary" : "text-error"}>
                    {m.deltaPct}
                  </span>
                ) : null}
                <span>{m.date}</span>
              </div>
            </div>
          ))}
        </div>
        <SubBlock title="口径说明">
          <p className="text-xs leading-relaxed text-on-surface-variant">
            机构动作为第三方聚合的评级与预期变动记录，本产品不输出自有目标价，也不对上述变动作出评价。
          </p>
        </SubBlock>
      </Section>

      <DisclaimerBlock
        kinds={tabMeta.disclaimers}
        asOf={profile.identity.asOf}
        providers={profile.providers}
      />
    </TabShell>
  );
}
