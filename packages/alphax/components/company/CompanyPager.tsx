"use client";

/** 底部分页器 —— 转录 §3：`3 / 10` + 下一个 tab 名。 */

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CompanyTabMeta } from "@alpha/alphabase/company/types";
import { pagerState } from "@/lib/company";

export function CompanyPager({
  tabs,
  activeId,
  onNavigate,
}: {
  tabs: CompanyTabMeta[];
  activeId: string;
  onNavigate: (id: string) => void;
}) {
  const { position, next, prev } = pagerState(tabs, activeId);

  return (
    <div className="mt-6 flex items-center justify-between gap-3 border-t border-outline-variant pt-4">
      {prev ? (
        <button
          type="button"
          onClick={() => onNavigate(prev.id)}
          className="inline-flex items-center gap-1 rounded-lg border border-outline-variant px-3 py-2 text-xs font-medium text-on-surface-variant hover:text-on-surface"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden />
          上一个：{prev.label}
        </button>
      ) : (
        <span />
      )}

      <span className="font-mono text-xs text-on-surface-variant">{position}</span>

      {next ? (
        <button
          type="button"
          onClick={() => onNavigate(next.id)}
          className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-on-primary"
        >
          下一个：{next.label}
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        </button>
      ) : (
        <span />
      )}
    </div>
  );
}
