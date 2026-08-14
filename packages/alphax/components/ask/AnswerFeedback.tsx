"use client";

import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { useAppStore } from "@/lib/store";

/**
 * 回答完成态：建议追问 + 「这个回答有帮助吗？」
 * 追问 chip 点击即发送（对齐转录 `Send prompt: <文案>` 语义）。
 */
export function AnswerFeedback({
  runId,
  followUps = [],
  onFollowUp,
}: {
  runId: string;
  followUps?: string[];
  onFollowUp?: (text: string) => void;
}) {
  const feedback = useAppStore((s) => s.feedback[runId]);
  const addFeedback = useAppStore((s) => s.addFeedback);
  const [showReportTip, setShowReportTip] = useState(false);

  return (
    <div className="mt-3 space-y-2">
      {onFollowUp && followUps.length > 0 && (
        <div>
          <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">
            建议追问
          </div>
          <div className="flex flex-wrap gap-2">
            {followUps.map((q) => (
              <button
                key={q}
                type="button"
                aria-label={`发送提问：${q}`}
                onClick={() => onFollowUp(q)}
                className="rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-xs text-on-surface-variant hover:border-primary/40 hover:text-primary"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 text-on-surface-variant">
        <span className="text-xs">这个回答有帮助吗？</span>
        <button
          type="button"
          onClick={() => addFeedback(runId, "up")}
          aria-label="有帮助"
          aria-pressed={feedback === "up"}
          className={`rounded-lg p-1.5 hover:bg-surface-container-low ${
            feedback === "up" ? "bg-primary-fixed text-primary" : ""
          }`}
        >
          <ThumbsUp className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => addFeedback(runId, "down")}
          aria-label="没帮助"
          aria-pressed={feedback === "down"}
          className={`rounded-lg p-1.5 hover:bg-surface-container-low ${
            feedback === "down" ? "bg-primary-fixed text-primary" : ""
          }`}
        >
          <ThumbsDown className="h-3.5 w-3.5" />
        </button>
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              addFeedback(runId, "report");
              setShowReportTip((v) => !v);
            }}
            className={`rounded-lg px-2 py-1 text-[11px] hover:bg-surface-container-low ${
              feedback === "report" ? "bg-primary-fixed text-primary" : ""
            }`}
          >
            报告问题
          </button>
          {showReportTip && (
            <div className="absolute bottom-full left-0 mb-1 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 py-1 text-[10px] text-on-surface-variant shadow-sm">
              实体错误 · 计算错误 · 来源错误
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
