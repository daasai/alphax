"use client";

/** fixture 未覆盖的标的 —— 诚实空态，不编造结构化数据。 */

import { MessageCircleQuestion } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { useAskSubmit } from "@/lib/useAskSubmit";

export function CompanyEmptyState({
  tsCode,
  name,
  failed = false,
}: {
  tsCode: string;
  name?: string;
  failed?: boolean;
}) {
  const { submit, isAsking } = useAskSubmit();
  const closeCompany = useAppStore((s) => s.closeCompany);
  const label = name ? `${name}（${tsCode}）` : tsCode;

  return (
    <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest p-6">
      <h2 className="font-display text-base font-bold tracking-tight text-on-surface">
        {failed ? `${label} 档案加载失败` : `${label} 暂无结构化研究数据`}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
        {failed
          ? "行情或披露数据暂时无法获取。请稍后重试，或先用对话方式逐项查询。"
          : "这个标的还没有接入个股页所需的十类结构化数据（财务、一致预期、股东结构等），因此这里不展示任何拼凑出来的指标。你可以先用对话的方式研究它，我们会用可核查的查询逐项回答。"}
      </p>
      <button
        type="button"
        disabled={isAsking}
        onClick={() => {
          closeCompany();
          void submit(`帮我研究一下 ${label}：主营业务、最近一期财务表现和当前的市场分歧在哪里？`);
        }}
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-on-primary disabled:opacity-50"
      >
        <MessageCircleQuestion className="h-3.5 w-3.5" aria-hidden />
        用对话方式研究它
      </button>
    </div>
  );
}
