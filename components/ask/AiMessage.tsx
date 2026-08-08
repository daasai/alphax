"use client";

import type { ReactNode } from "react";
import { Sparkles, ThumbsDown, ThumbsUp } from "lucide-react";
import { GuideMe } from "./GuideMe";
import { PortfolioAnswer } from "./PortfolioAnswer";
import { ResearchAnswer } from "./ResearchAnswer";
import { ResultTable } from "./ResultTable";
import { SourcesChips } from "./SourcesChips";
import type { AiPayload } from "@/lib/types";
import { useAppStore } from "@/lib/store";

function renderSearchText(text: string, tickers: string[]) {
  const parts: ReactNode[] = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {
    let earliest = -1;
    let matchTicker = "";
    for (const t of tickers) {
      const i = remaining.indexOf(t);
      if (i >= 0 && (earliest < 0 || i < earliest)) {
        earliest = i;
        matchTicker = t;
      }
    }

    const citeMatch = remaining.match(/\[(\d+)\]/);
    const citeIdx = citeMatch ? remaining.indexOf(citeMatch[0]) : -1;

    if (earliest < 0 && citeIdx < 0) {
      parts.push(<span key={key++}>{remaining}</span>);
      break;
    }

    if (citeIdx >= 0 && (earliest < 0 || citeIdx < earliest)) {
      if (citeIdx > 0) parts.push(<span key={key++}>{remaining.slice(0, citeIdx)}</span>);
      parts.push(
        <sup key={key++} className="ml-0.5 font-semibold text-primary">
          [{citeMatch![1]}]
        </sup>,
      );
      remaining = remaining.slice(citeIdx + citeMatch![0].length);
      continue;
    }

    if (earliest > 0) parts.push(<span key={key++}>{remaining.slice(0, earliest)}</span>);
    parts.push(
      <span
        key={key++}
        className="mx-0.5 inline-flex items-center gap-1 rounded-full bg-primary-fixed px-1.5 py-0.5 align-middle text-[11px] font-semibold text-primary"
      >
        <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-primary text-[8px] text-on-primary">
          {matchTicker[0]}
        </span>
        {matchTicker}
      </span>,
    );
    remaining = remaining.slice(earliest + matchTicker.length);
  }

  return parts;
}

export function AiMessage({
  payload,
  onFollowUp,
  onRerun,
}: {
  payload: AiPayload;
  onFollowUp?: (text: string) => void;
  onRerun?: () => void;
}) {
  const toggleWatchlist = useAppStore((s) => s.toggleWatchlist);

  return (
    <div className="flex gap-3">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-on-primary">
        <Sparkles className="h-3.5 w-3.5" />
      </div>
      <div className="min-w-0 flex-1">
        {payload.kind === "search" && (
          <>
            <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4 text-sm leading-relaxed text-on-surface">
              {renderSearchText(payload.text, payload.tickers)}
              <p className="mt-3 text-xs italic text-on-surface-variant">{payload.disclaimer}</p>
              <SourcesChips sources={payload.sources} />
            </div>
            <ResultTable title="黄金 ETF 候选" rows={payload.rows} />
          </>
        )}

        {payload.kind === "portfolio" && <PortfolioAnswer payload={payload} />}
        {payload.kind === "guide" && <GuideMe payload={payload} onFollowUp={onFollowUp} />}
        {payload.kind === "generic" && (
          <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4 text-sm leading-relaxed">
            {payload.text}
          </div>
        )}
        {payload.kind === "research" && (
          <ResearchAnswer
            result={payload.result}
            utterance={payload.utterance}
            compiledCriteria={payload.compiledCriteria}
            providerMode={payload.providerMode}
            isSnapshot={payload.isSnapshot}
            savedSearchId={payload.savedSearchId}
            onFollowUp={onFollowUp}
            onRerun={onRerun}
            onSaveWatch={(s) =>
              toggleWatchlist({
                ticker: s.tsCode,
                name: s.name,
                changePct: 0,
                price: 0,
              })
            }
          />
        )}

        <div className="mt-2 flex items-center gap-2 text-on-surface-variant">
          <button type="button" className="rounded-lg p-1.5 hover:bg-surface-container-low" title="有帮助">
            <ThumbsUp className="h-3.5 w-3.5" />
          </button>
          <button type="button" className="rounded-lg p-1.5 hover:bg-surface-container-low" title="没帮助">
            <ThumbsDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
