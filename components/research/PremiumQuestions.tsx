"use client";

import { ASK_TEMPLATES } from "@/lib/uiConstants";
import { REAL_PROVIDERS } from "@/lib/research/providers";
import { useAskSubmit } from "@/lib/useAskSubmit";

export interface QuestionRow {
  id: string;
  question: string;
}

/**
 * 「这些研究能回答的问题」列表 —— 来自 Research 类 Ask 模板，种子用户全部可用。
 */
export function PremiumQuestions({ extra = [] }: { extra?: QuestionRow[] }) {
  const { submit, isAsking } = useAskSubmit();

  const templates = ASK_TEMPLATES.filter((a) => a.category === "Research");
  const rows: QuestionRow[] = [
    ...extra,
    ...templates.map((t) => ({ id: t.id, question: t.text })),
  ];

  return (
    <div className="space-y-2">
      {rows.map((q, i) => {
        const provider = REAL_PROVIDERS[i % REAL_PROVIDERS.length];
        return (
          <button
            key={q.id}
            type="button"
            onClick={() => {
              if (!isAsking) void submit(q.question);
            }}
            className="flex w-full items-center gap-3 overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest pr-4 text-left hover:border-primary/40"
          >
            <span aria-hidden className="h-full min-h-[3.25rem] w-1 shrink-0 bg-primary" />
            <span className="min-w-0 flex-1 py-3">
              <span className="block text-[11px] font-semibold text-on-surface-variant">
                {provider.name}
              </span>
              <span className="mt-0.5 block text-sm font-semibold">{q.question}</span>
            </span>
            <span className="shrink-0 rounded-full bg-secondary-container px-2 py-0.5 text-[11px] font-semibold text-on-secondary-container">
              可用
            </span>
          </button>
        );
      })}
    </div>
  );
}
