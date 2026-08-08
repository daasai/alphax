"use client";

import type { AiGuidePayload } from "@/lib/types";

export function GuideMe({
  payload,
  onFollowUp,
}: {
  payload: AiGuidePayload;
  onFollowUp?: (text: string) => void;
}) {
  return (
    <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
      <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">
        澄清
      </div>
      <p className="text-sm leading-relaxed text-on-surface">{payload.clarification}</p>
      <p className="mt-3 text-xs text-on-surface-variant">
        目标明确前，我不会直接给出标的清单。请选择下一步：
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {payload.followUps.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => onFollowUp?.(q)}
            className="rounded-full bg-surface-container-low px-3 py-1.5 text-xs font-medium text-on-surface-variant hover:bg-primary-fixed hover:text-primary"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
