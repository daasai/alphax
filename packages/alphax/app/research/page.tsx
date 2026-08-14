"use client";

import { useCallback, useEffect, useState } from "react";
import { GlobalAskBar } from "@/components/shell/GlobalAskBar";
import { DisclaimerBlock } from "@/components/common/Disclaimer";
import { DisclosureResearchCards } from "@/components/research/DisclosureResearchCards";
import { LatestResearch } from "@/components/research/LatestResearch";
import { PremiumQuestions, type QuestionRow } from "@/components/research/PremiumQuestions";
import { ResearchHero } from "@/components/research/ResearchHero";
import { ResearchMethodology } from "@/components/research/ResearchMethodology";
import { ResearchProviderList } from "@/components/research/ResearchProvider";

export default function ResearchPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [disclosureQuestions, setDisclosureQuestions] = useState<QuestionRow[]>([]);

  const loadDisclosures = useCallback(() => {
    void fetch("/api/research/disclosures")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("disclosures failed"))))
      .then((data: { cards: Array<{ id: string; suggestedQuestion: string }> }) => {
        setDisclosureQuestions(
          (data.cards ?? []).slice(0, 4).map((c) => ({
            id: c.id,
            question: c.suggestedQuestion,
          })),
        );
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadDisclosures();
  }, [loadDisclosures]);

  const retry = () => {
    setLoading(true);
    setError(false);
    loadDisclosures();
  };

  return (
    <div className="flex h-full flex-col">
      <div className="custom-scrollbar flex-1 overflow-y-auto px-6 py-6 pb-36 lg:px-10">
        <div className="mx-auto max-w-5xl">
          <ResearchHero />

          <div className="mt-6">
            <div className="mb-2 text-xs font-bold uppercase tracking-wide text-on-surface-variant">
              研究提供方
            </div>
            <ResearchProviderList />
          </div>

          <div className="mt-6">
            <LatestResearch />
          </div>

          <div className="mt-6">
            <div className="mb-2 text-xs font-bold uppercase tracking-wide text-on-surface-variant">
              官方 A 股披露
            </div>
            <p className="mb-3 text-xs text-on-surface-variant">
              点击卡片将附带公司上下文并进入公告研究对话；摘要来自元数据，不构成投资建议。
            </p>
            {loading ? (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-72 shrink-0 animate-pulse rounded-xl border border-outline-variant bg-surface-container-lowest p-4"
                  >
                    <div className="h-3 w-2/3 rounded bg-surface-container-low" />
                    <div className="mt-3 h-4 w-full rounded bg-surface-container-low" />
                    <div className="mt-2 h-3 w-1/2 rounded bg-surface-container-low" />
                  </div>
                ))}
              </div>
            ) : error ? (
              <button
                type="button"
                onClick={retry}
                className="text-xs text-on-surface-variant hover:text-primary"
              >
                加载研究内容失败 · 重试
              </button>
            ) : (
              <DisclosureResearchCards />
            )}
          </div>

          <div className="mt-6">
            <div className="mb-2 text-xs font-bold uppercase tracking-wide text-on-surface-variant">
              这些研究能回答的问题
            </div>
            <p className="mb-3 text-xs text-on-surface-variant">
              以下问题可直接进入 Ask 对话，基于真实行情与披露数据回答。
            </p>
            {loading ? (
              <div className="space-y-2">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="animate-pulse rounded-xl border border-outline-variant bg-surface-container-lowest p-4"
                  >
                    <div className="h-4 w-3/4 rounded bg-surface-container-low" />
                    <div className="mt-2 h-3 w-1/2 rounded bg-surface-container-low" />
                  </div>
                ))}
              </div>
            ) : error ? null : (
              <PremiumQuestions extra={disclosureQuestions} />
            )}
          </div>

          <div className="mt-8">
            <ResearchMethodology />
          </div>

          <DisclaimerBlock
            kinds={["aiNarrative", "analystAggregate", "regulatory"]}
            asOf="2026-08-08"
            providers={["巨潮资讯", "Tushare Pro", "上交所", "深交所"]}
          />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-surface via-surface/95 to-transparent px-4 pb-5 pt-10">
        <div className="pointer-events-auto">
          <GlobalAskBar />
        </div>
      </div>
    </div>
  );
}
