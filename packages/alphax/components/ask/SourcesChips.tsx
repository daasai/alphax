"use client";

import { useState } from "react";
import { ExternalLink } from "lucide-react";
import type { SourceRef } from "@/lib/types";

/** 从 url 提取可读域名；无 url 时返回 null，由调用方回退到 provider。 */
export function domainFromUrl(url?: string): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

export interface InlineCitationSource {
  domain: string;
  url?: string;
  title?: string;
  meta?: string;
}

/**
 * 正文行内角标。语义是「预览」而不是直接外跳：
 * hover / focus 出预览卡（域名 + 链接 + 口径），点击交给调用方（打开来源抽屉）。
 */
export function InlineCitation({
  index,
  source,
  onOpen,
}: {
  index: number;
  source: InlineCitationSource;
  onOpen?: (index: number) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <span className="relative inline-block align-baseline">
      <button
        type="button"
        aria-label={`预览来源 ${index}：${source.domain}`}
        aria-expanded={open}
        onClick={() => onOpen?.(index)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="mx-0.5 align-super text-[11px] font-semibold text-primary hover:underline"
      >
        [{index}]
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-0 z-20 mb-1 block w-60 rounded-lg border border-outline-variant bg-surface-container-lowest p-2 text-left shadow-[0_10px_15px_-3px_rgba(0,0,0,0.08)]"
        >
          <span className="block text-[11px] font-semibold text-primary">{source.domain}</span>
          {source.title && (
            <span className="mt-0.5 block text-[11px] text-on-surface">{source.title}</span>
          )}
          {source.meta && (
            <span className="mt-0.5 block text-[10px] text-on-surface-variant">{source.meta}</span>
          )}
          {source.url && (
            <span className="mt-1 block truncate text-[10px] text-on-surface-variant">
              {source.url}
            </span>
          )}
          <span className="mt-1 block text-[10px] text-outline">点击查看来源与口径</span>
        </span>
      )}
    </span>
  );
}

export function SourcesChips({ sources }: { sources: SourceRef[] }) {
  return (
    <div className="mt-3">
      <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">
        来源
      </div>
      <div className="flex flex-wrap gap-2">
        {sources.map((s) => (
          <a
            key={s.id}
            href={s.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-low px-2.5 py-1 text-xs text-on-surface-variant hover:bg-surface-container hover:text-primary"
          >
            <span className="font-semibold text-primary">[{s.id}]</span>
            {s.domain}
            <ExternalLink className="h-3 w-3" />
          </a>
        ))}
      </div>
    </div>
  );
}
