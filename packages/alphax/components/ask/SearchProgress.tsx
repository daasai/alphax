"use client";

import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { SEARCH_STAGES } from "@/lib/uiConstants";

const TICK_MS = 700;

function ProgressInner({ stages, current }: { stages: string[]; current?: string }) {
  const [tickIdx, setTickIdx] = useState(0);

  useEffect(() => {
    if (stages.length <= 1) return;
    const t = setInterval(() => {
      // 停在最后一个阶段之前，最后一阶段由结果落地时收尾
      setTickIdx((i) => Math.min(i + 1, stages.length - 1));
    }, TICK_MS);
    return () => clearInterval(t);
  }, [stages.length]);

  const streamedIdx = current ? stages.indexOf(current) : -1;
  const activeIdx = Math.max(tickIdx, streamedIdx);
  const unmatchedCurrent = current && streamedIdx < 0 ? current : null;

  return (
    <div
      className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4"
      aria-live="polite"
    >
      <div className="mb-3 flex gap-1.5">
        {stages.map((s, i) => (
          <div
            key={s}
            className={`h-1 flex-1 rounded-full ${
              i <= activeIdx ? "bg-primary" : "bg-surface-container-high"
            }`}
          />
        ))}
      </div>
      <ol className="space-y-1.5">
        {stages.map((s, i) => {
          const done = i < activeIdx;
          const active = i === activeIdx;
          return (
            <li
              key={s}
              className={`flex items-center gap-2 text-sm ${
                active
                  ? "font-medium text-on-surface"
                  : done
                    ? "text-on-surface-variant"
                    : "text-outline"
              }`}
            >
              <span className="flex h-4 w-4 shrink-0 items-center justify-center">
                {done ? (
                  <Check className="h-3.5 w-3.5 text-primary" />
                ) : active ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-surface-container-high" />
                )}
              </span>
              {s}
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-xs text-on-surface-variant">
        {unmatchedCurrent ?? "正在整理可继续操作的结构化回答…"}
      </p>
    </div>
  );
}

/**
 * 生成过程标签。
 * - 传入多个阶段：作为本次运行的阶段清单。
 * - 传入单个阶段（/api/ask 的流式 stage 事件）：作为「当前阶段」落到 SEARCH_STAGES 清单里。
 */
export function SearchProgress({ stages }: { stages?: string[] | null }) {
  const list = stages && stages.length > 1 ? stages : SEARCH_STAGES;
  const current = stages && stages.length === 1 ? stages[0] : undefined;
  // 阶段清单变化时重挂载，索引自然复位，避免在 effect 里 setState。
  return <ProgressInner key={list.join("|")} stages={list} current={current} />;
}
