"use client";

import { Lock } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { GlobalAskBar } from "@/components/shell/GlobalAskBar";
import { ResearchProviderList } from "@/components/research/ResearchProvider";
import { DisclosureResearchCards } from "@/components/research/DisclosureResearchCards";
import { RESEARCH_QUESTIONS } from "@/lib/mockData";

type DisclosureQuestion = {
  id: string;
  question: string;
  locked: boolean;
};

export default function ResearchPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [disclosureQuestions, setDisclosureQuestions] = useState<DisclosureQuestion[]>([]);

  const loadDisclosures = useCallback(() => {
    setLoading(true);
    setError(false);
    void import("@/lib/research/disclosureFeed")
      .then((mod) => {
        setDisclosureQuestions(
          mod.getDisclosureFeedCards(4).map((c) => ({
            id: c.id,
            question: c.suggestedQuestion,
            locked: c.locked,
          })),
        );
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadDisclosures();
  }, [loadDisclosures]);

  return (
    <div className="flex h-full flex-col">
      <div className="custom-scrollbar flex-1 overflow-y-auto px-6 py-6 pb-36 lg:px-10">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-xl border border-outline-variant bg-gradient-to-r from-primary-container to-primary p-5 text-on-primary">
            <div className="text-[11px] font-bold uppercase tracking-wide text-on-primary-container">
              Premium 研究
            </div>
            <h1 className="font-display mt-1 text-xl font-bold">
              授权研究与 AI 问答并置
            </h1>
            <p className="mt-1 max-w-xl text-sm text-on-primary/85">
              看清谁能回答哪些问题——以及升级会解锁哪些来源。
            </p>
            <button
              type="button"
              className="mt-3 rounded-lg bg-on-tertiary-container px-3 py-2 text-xs font-semibold text-tertiary"
            >
              升级到 Premium
            </button>
          </div>

          <div className="mt-6">
            <div className="mb-2 text-xs font-bold uppercase tracking-wide text-on-surface-variant">
              研究提供方
            </div>
            <ResearchProviderList />
          </div>

          <div className="mt-6">
            <div className="mb-2 text-xs font-bold uppercase tracking-wide text-on-surface-variant">
              官方 A 股披露（fixture）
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
                onClick={loadDisclosures}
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
              <div className="space-y-2">
                {[...disclosureQuestions, ...RESEARCH_QUESTIONS.filter((q) => !q.locked)].map((q) => (
                  <div
                    key={q.id}
                    className="flex items-center justify-between rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3"
                  >
                    <span className="text-sm">{q.question}</span>
                    {q.locked ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-tertiary-container px-2 py-0.5 text-[11px] font-semibold text-on-tertiary-container">
                        <Lock className="h-3 w-3" /> 已锁定
                      </span>
                    ) : (
                      <span className="rounded-full bg-secondary-container px-2 py-0.5 text-[11px] font-semibold text-on-secondary-container">
                        可用
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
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
