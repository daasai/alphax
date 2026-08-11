"use client";

import { ArrowUpRight } from "lucide-react";
import { DisclaimerBlock } from "@/components/common/Disclaimer";
import { useAppStore } from "@/lib/store";
import type { StockNarrative } from "@/lib/stockNarrative";

/**
 * 个股叙述五段：开场 → 表现要点 → 你的组合暴露 → 风险与回报语境 → 消息面与情绪。
 * 转录依据：docs/research/magnifi-transcript/11-answer-surfaces.md §5
 * 这是「叙述式」路径的落地面；结构化的 10 tab 研究视图由右上角入口切换。
 */
export function StockNarrativeAnswer({ narrative }: { narrative: StockNarrative }) {
  const openCompany = useAppStore((s) => s.openCompany);
  const opening = narrative.sections.find((s) => s.id === "opening");
  const rest = narrative.sections.filter((s) => s.id !== "opening");

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm leading-relaxed text-on-surface">{opening?.lead}</p>
        <span className="shrink-0 rounded-md bg-surface-container px-1.5 py-0.5 text-[10px] font-medium text-on-surface-variant">
          {narrative.tsCode}
        </span>
      </div>

      <div className="mt-4 space-y-4">
        {rest.map((section) => (
          <section key={section.id}>
            <h3 className="text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">
              {section.title}
            </h3>
            {section.lead && (
              <p className="mt-1 text-xs text-on-surface-variant">{section.lead}</p>
            )}
            <ul className="mt-2 space-y-1.5">
              {section.bullets.map((b) => (
                <li key={b.label} className="text-sm leading-relaxed text-on-surface">
                  <span className="text-on-surface-variant">{b.label}</span>
                  {b.emphasis && <span className="ml-1.5 font-semibold">{b.emphasis}</span>}
                  <span className="ml-1.5 text-on-surface-variant">{b.text}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <button
        type="button"
        onClick={() => openCompany(narrative.tsCode)}
        className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 text-xs font-medium text-on-surface transition-colors hover:border-primary/40 hover:bg-surface-container"
      >
        查看 {narrative.name} 的结构化研究视图
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
      </button>

      <DisclaimerBlock
        kinds={["aiNarrative", "positionEstimate", "companyProfile"]}
        asOf={narrative.asOf}
        providers={narrative.providers}
      />
    </div>
  );
}
