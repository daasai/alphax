"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * 转录实测：叙述正文先落地，结果表后到。
 * 这里用一次延迟切换复刻可感知的两阶段过渡；快照/回放视图传 enabled=false 直接直出。
 */
export function useStagedReveal(delayMs: number, enabled = true): boolean {
  const [revealed, setRevealed] = useState(!enabled);

  useEffect(() => {
    if (revealed) return;
    const t = setTimeout(() => setRevealed(true), delayMs);
    return () => clearTimeout(t);
  }, [delayMs, revealed]);

  return revealed;
}

export function TableSkeleton({ rows = 5, label = "结果表生成中…" }: { rows?: number; label?: string }) {
  return (
    <div
      className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest"
      aria-busy
      aria-live="polite"
    >
      <div className="flex items-center justify-between border-b border-outline-variant px-4 py-3">
        <div className="h-3.5 w-32 animate-pulse rounded bg-surface-container-high" />
        <div className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-6 w-16 animate-pulse rounded-lg bg-surface-container-high" />
          ))}
        </div>
      </div>
      <div className="space-y-2 px-4 py-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex gap-2">
            {[0, 1, 2, 3, 4, 5].map((c) => (
              <div
                key={c}
                className="h-3 flex-1 animate-pulse rounded bg-surface-container-high"
                style={{ animationDelay: `${(i * 6 + c) * 40}ms` }}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="border-t border-outline-variant/60 px-4 py-2 text-xs text-on-surface-variant">
        {label}
      </div>
    </div>
  );
}

/** 就绪后带轻微淡入 + 上移过渡出现，避免一次性硬切。 */
export function StagedReveal({ children }: { children: ReactNode }) {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      className={`transition-all duration-500 ease-out ${
        entered ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
      }`}
    >
      {children}
    </div>
  );
}
