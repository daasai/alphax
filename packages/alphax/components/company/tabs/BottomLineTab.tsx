"use client";

/** Tab 1 结论速览 —— 转录 §4：QUICK READ → 01 结论 → 四信号卡（未就绪显示 —）。 */

import { DisclaimerBlock, DisclaimerNote } from "@/components/common/Disclaimer";
import { DASH, Section, TabShell } from "../primitives";
import { askFor, type CompanyTabProps } from "../tabProps";

export function BottomLineTab({ profile, tabMeta }: CompanyTabProps) {
  const { bottomLine, identity } = profile;

  return (
    <TabShell
      label={tabMeta.sectionLabel}
      headline={bottomLine.headline}
      quickRead={bottomLine.quickRead}
      askQuestion={askFor(profile, "结论速览：现在最值得关注的是什么？")}
    >
      <Section index="01" title="结论" askQuestion={askFor(profile, "01 结论这段判断")}>
        <p className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4 text-sm leading-relaxed text-on-surface">
          {bottomLine.take}
        </p>
        <DisclaimerNote kind="aiNarrative" />
      </Section>

      <Section
        index="02"
        title="四个信号"
        subtitle="一致预期 · 消息面 · 财务体检 · 主要股东"
        askQuestion={askFor(profile, "02 四个信号分别在说什么？")}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {bottomLine.signals.map((s) => {
            const ready = s.verdict != null;
            return (
              <div
                key={s.id}
                className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4"
              >
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-on-surface-variant">
                  {s.label}
                </div>
                <div
                  className={`mt-2 text-sm font-semibold ${
                    ready ? "text-on-surface" : "text-on-surface-variant"
                  }`}
                >
                  {ready ? s.verdict : DASH}
                </div>
                <div className="mt-1 text-xs text-on-surface-variant">
                  {s.anchor ?? "该信号数据尚未就绪，暂不展示定量锚点。"}
                </div>
              </div>
            );
          })}
        </div>
        <DisclaimerNote kind="modelScore" />
      </Section>

      <DisclaimerBlock
        kinds={tabMeta.disclaimers}
        asOf={identity.asOf}
        providers={profile.providers}
      />
    </TabShell>
  );
}
