"use client";

import { type ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { AnswerFeedback } from "./AnswerFeedback";
import { StockNarrativeAnswer } from "./StockNarrativeAnswer";
import { GuideMe } from "./GuideMe";
import { PortfolioAnswer } from "./PortfolioAnswer";
import { ResearchAnswer } from "./ResearchAnswer";
import { ResultTable } from "./ResultTable";
import { ScrollToBottomFab } from "./ScrollToBottomFab";
import { InlineCitation, SourcesChips } from "./SourcesChips";
import { StagedReveal, TableSkeleton, useStagedReveal } from "./StagedReveal";
import { getFollowUps } from "@/lib/followUps";
import type { AiPayload, SourceRef } from "@/lib/types";
import { useAppStore } from "@/lib/store";

const TABLE_REVEAL_MS = 700;

function renderSearchText(text: string, tickers: string[], sources: SourceRef[]) {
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
      const index = Number(citeMatch![1]);
      const source = sources.find((s) => s.id === index);
      parts.push(
        <InlineCitation
          key={key++}
          index={index}
          source={{ domain: source?.domain ?? "未标注来源", url: source?.url }}
        />,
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

function SearchAnswer({ payload }: { payload: Extract<AiPayload, { kind: "search" }> }) {
  // 正文先落地，结果表随后带过渡出现（表格未就绪时占位骨架）。
  const tableRevealed = useStagedReveal(TABLE_REVEAL_MS);

  return (
    <>
      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4 text-sm leading-relaxed text-on-surface">
        {renderSearchText(payload.text, payload.tickers, payload.sources)}
        <p className="mt-3 text-xs italic text-on-surface-variant">{payload.disclaimer}</p>
        <SourcesChips sources={payload.sources} />
      </div>
      <div className="mt-4">
        {tableRevealed ? (
          <StagedReveal>
            <ResultTable title="候选清单" rows={payload.rows} utterance={payload.text} />
          </StagedReveal>
        ) : (
          <TableSkeleton rows={5} />
        )}
      </div>
    </>
  );
}

export function AiMessage({
  runId,
  payload,
  onFollowUp,
  onRerun,
}: {
  runId: string;
  payload: AiPayload;
  onFollowUp?: (text: string) => void;
  onRerun?: () => void;
}) {
  const toggleWatchlist = useAppStore((s) => s.toggleWatchlist);

  // 澄清态（Guide me / clarify block）自己已经给出下一步问题，避免重复一排 chip。
  const ownsFollowUps =
    payload.kind === "guide" ||
    (payload.kind === "research" &&
      payload.result.blocks.some(
        (b) => b.type === "clarify" && (b.followUps?.length ?? 0) > 0,
      ));
  const followUps = ownsFollowUps
    ? []
    : payload.kind === "stockNarrative"
      ? [
          `${payload.narrative.name}的估值现在处于什么分位`,
          `${payload.narrative.name}最近的公告披露有哪些`,
          `${payload.narrative.name}对我组合的风险贡献有多大`,
        ]
      : getFollowUps(payload.kind === "research" ? payload.plan : undefined);

  // 反馈与追问属于「回答完成」态：和结果表同一阶段落地，快照回看时直出。
  const isSnapshot = payload.kind === "research" && payload.isSnapshot === true;
  const completed = useStagedReveal(TABLE_REVEAL_MS, !isSnapshot);

  return (
    <div className="flex gap-3">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-on-primary">
        <Sparkles className="h-3.5 w-3.5" />
      </div>
      <div className="min-w-0 flex-1">
        {payload.kind === "search" && <SearchAnswer payload={payload} />}

        {payload.kind === "portfolio" && <PortfolioAnswer payload={payload} />}
        {payload.kind === "guide" && <GuideMe payload={payload} onFollowUp={onFollowUp} />}
        {payload.kind === "generic" && (
          <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4 text-sm leading-relaxed">
            {payload.text}
          </div>
        )}
        {payload.kind === "stockNarrative" && (
          <StockNarrativeAnswer narrative={payload.narrative} />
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

        {completed && (
          <StagedReveal>
            <AnswerFeedback runId={runId} followUps={followUps} onFollowUp={onFollowUp} />
          </StagedReveal>
        )}
      </div>

      <ScrollToBottomFab />
    </div>
  );
}
