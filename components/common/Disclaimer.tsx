"use client";

import { useState } from "react";
import { ChevronDown, Info } from "lucide-react";
import {
  DISCLAIMERS,
  DISCLOSURE_LINKS,
  type DisclaimerKind,
} from "@/lib/disclaimers";

/** 区块级短提示 — 挂在图表/评分卡下方 */
export function DisclaimerNote({ kind }: { kind: DisclaimerKind }) {
  const copy = DISCLAIMERS[kind];
  return (
    <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-on-surface-variant">
      <Info className="mt-px h-3 w-3 shrink-0" aria-hidden />
      <span>{copy.short}</span>
    </p>
  );
}

/**
 * Tab 底部完整免责区 — 按内容类型给出对应正文，末尾始终附通用监管免责与披露链接。
 * 对齐转录：每个 tab 都是「分类免责 + 通用免责 + 披露链接」三层。
 */
export function DisclaimerBlock({
  kinds,
  asOf,
  providers,
}: {
  kinds: DisclaimerKind[];
  asOf?: string;
  providers?: string[];
}) {
  const [expanded, setExpanded] = useState(false);
  const list = kinds.includes("regulatory") ? kinds : [...kinds, "regulatory" as const];

  return (
    <div className="mt-6 border-t border-outline-variant pt-4">
      {asOf && providers && providers.length > 0 && (
        <p className="text-[11px] text-on-surface-variant">
          数据截至 {asOf} · 来源标注：{providers.join(" / ")}
        </p>
      )}

      <div className="mt-2 space-y-2">
        {list.slice(0, expanded ? list.length : 1).map((kind) => (
          <p
            key={kind}
            className="text-[11px] leading-relaxed text-on-surface-variant"
          >
            {DISCLAIMERS[kind].full}
          </p>
        ))}
      </div>

      {list.length > 1 && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
        >
          {expanded ? "收起披露" : "更多披露"}
          <ChevronDown
            className={`h-3 w-3 transition-transform ${expanded ? "rotate-180" : ""}`}
            aria-hidden
          />
        </button>
      )}

      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-on-surface-variant">
        {DISCLOSURE_LINKS.map((l, i) => (
          <span key={l.label} className="flex items-center gap-3">
            {i > 0 && <span aria-hidden>·</span>}
            <a href={l.href} className="hover:text-primary hover:underline">
              {l.label}
            </a>
          </span>
        ))}
      </div>
    </div>
  );
}
