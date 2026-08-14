"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import type { ResearchResult, ResultBlock, SecurityRef, SourceRef } from "@alpha/alphabase/domain/types";
import { formatYmdDisplay } from "@alpha/alphabase/utils/dates";
import { ScreeningResultTable } from "./ScreeningResultTable";
import { InlineCitation, domainFromUrl, type InlineCitationSource } from "./SourcesChips";
import { StagedReveal, TableSkeleton, useStagedReveal } from "./StagedReveal";

/** 叙述完成到结果表落地之间的可感知间隔（转录里是数十秒，这里压缩为一次过渡）。 */
const TABLE_REVEAL_MS = 700;

/** 第二阶段才落地的数据块；叙述、澄清与 SOURCES 属于第一阶段。 */
const STAGED_BLOCK_TYPES = new Set<ResultBlock["type"]>([
  "result_table",
  "metric_card",
  "trend_chart",
  "announcement_list",
  "portfolio_replay",
]);

function Sparkline({ points }: { points: Array<{ date: string; value: number }> }) {
  if (points.length < 2) return null;
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const w = 320;
  const h = 80;
  const path = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * w;
      const y = h - ((p.value - min) / (max - min || 1)) * (h - 8) - 4;
      return `${i === 0 ? "M" : "L"}${x},${y}`;
    })
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-24 w-full text-primary">
      <path d={path} fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function SourceDrawerPanel({
  open,
  sources,
  highlightId,
  onClose,
  drawerRef,
}: {
  open: boolean;
  sources: SourceRef[];
  highlightId?: string | null;
  onClose: () => void;
  drawerRef: RefObject<HTMLDivElement | null>;
}) {
  useEffect(() => {
    if (!open) return;
    const el = drawerRef.current?.querySelector<HTMLElement>(
      "button, [href], input, [tabindex=\"0\"]",
    );
    el?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose, drawerRef]);

  return (
    <div
      ref={drawerRef}
      className="rounded-xl border border-primary/30 bg-surface-container-lowest p-4"
    >
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium">来源与口径</div>
        <button type="button" onClick={onClose} className="text-xs text-primary">
          关闭
        </button>
      </div>
      <ul className="mt-3 space-y-2 text-sm">
        {sources.map((s, idx) => {
          const num = idx + 1;
          const active = highlightId === s.id;
          return (
            <li
              key={s.id}
              id={`source-${num}`}
              className={`rounded-lg px-3 py-2 ${
                active ? "bg-primary-fixed ring-1 ring-primary/40" : "bg-surface-container-low"
              }`}
            >
              <div className="font-medium">
                [{num}] {s.title}
              </div>
              <div className="text-xs text-on-surface-variant">
                {s.provider} · {s.dataset}
                {s.asOf ? ` · ${formatYmdDisplay(s.asOf)}` : ""}
              </div>
              {s.url && (
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 block truncate text-[11px] text-primary hover:underline"
                >
                  {s.url}
                </a>
              )}
              {s.licenseNote ? (
                <div className="mt-1 text-xs text-on-surface-variant">{s.licenseNote}</div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ClaimText({
  text,
  sourceCount,
  citationSources,
  onCitationClick,
}: {
  text: string;
  sourceCount: number;
  citationSources: Map<number, InlineCitationSource>;
  onCitationClick: (n: number) => void;
}) {
  const parts = useMemo(() => {
    const out: Array<{ type: "text" | "cite"; value: string }> = [];
    const re = /\[(\d+)\]/g;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) out.push({ type: "text", value: text.slice(last, m.index) });
      out.push({ type: "cite", value: m[1] });
      last = m.index + m[0].length;
    }
    if (last < text.length) out.push({ type: "text", value: text.slice(last) });
    if (!out.length) out.push({ type: "text", value: text });
    return out;
  }, [text]);

  const fallbackSource: InlineCitationSource = { domain: "未标注来源" };

  return (
    <p className="text-sm leading-6 text-on-surface">
      {parts.map((p, i) =>
        p.type === "cite" ? (
          <InlineCitation
            key={i}
            index={Number(p.value)}
            source={citationSources.get(Number(p.value)) ?? fallbackSource}
            onOpen={onCitationClick}
          />
        ) : (
          <span key={i}>{p.value}</span>
        ),
      )}
      {sourceCount > 0 && !text.includes("[1]") && (
        <InlineCitation
          index={1}
          source={citationSources.get(1) ?? fallbackSource}
          onOpen={onCitationClick}
        />
      )}
    </p>
  );
}

function ResultBlockView({
  block,
  result,
  utterance,
  compiledCriteria,
  providerMode,
  isSnapshot,
  savedSearchId,
  onRerun,
  onFollowUp,
}: {
  block: ResultBlock;
  result: ResearchResult;
  utterance?: string;
  compiledCriteria?: string[];
  providerMode: string;
  isSnapshot: boolean;
  savedSearchId?: string;
  onRerun?: () => void;
  onFollowUp?: (text: string) => void;
}) {
  if (block.type === "clarify") {
    return (
      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
        <div className="text-sm font-medium">需要澄清</div>
        <p className="mt-2 text-sm">{block.question}</p>
        {block.followUps && block.followUps.length > 0 && (
          <>
            <p className="mt-3 text-xs text-on-surface-variant">
              目标明确前，我不会直接给出标的清单。请选择下一步研究：
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {block.followUps.map((q) => (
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
          </>
        )}
      </div>
    );
  }

  if (block.type === "metric_card") {
    const facts = result.facts.filter((f) => block.factIds.includes(f.id));
    return (
      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
        <div className="text-sm font-medium">{block.title}</div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {facts.map((f) => (
            <div key={f.id} className="rounded-lg bg-surface-container-low p-3">
              <div className="text-xs text-on-surface-variant">{f.label}</div>
              <div className="mt-1 text-xl font-semibold">
                {f.value ?? "—"}
                {f.unit ? <span className="ml-1 text-sm font-normal">{f.unit}</span> : null}
              </div>
              <div className="mt-1 text-xs text-on-surface-variant">
                数据时间 {f.asOf ? formatYmdDisplay(f.asOf) : "—"} · {f.methodology}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (block.type === "trend_chart") {
    return (
      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
        <div className="mb-2 flex items-center justify-between">
          <div className="text-sm font-medium">{block.title}</div>
          <div className="text-xs text-on-surface-variant">{block.state}</div>
        </div>
        <Sparkline points={block.points} />
      </div>
    );
  }

  if (block.type === "result_table") {
    return (
      <ScreeningResultTable
        block={block}
        result={result}
        utterance={utterance}
        compiledCriteria={compiledCriteria}
        providerMode={providerMode}
        isSnapshot={isSnapshot}
        savedSearchId={savedSearchId}
        onRerun={onRerun}
      />
    );
  }

  if (block.type === "announcement_list") {
    return (
      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
        <div className="text-sm font-medium">{block.title}</div>
        <ul className="mt-3 space-y-2">
          {block.items.map((item) => (
            <li key={item.id} className="rounded-lg bg-surface-container-low px-3 py-2 text-sm">
              <div className="font-medium">{item.title}</div>
              <div className="text-xs text-on-surface-variant">
                {formatYmdDisplay(item.date)}
                {item.category ? ` · ${item.category}` : ""}
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (block.type === "portfolio_replay") {
    const contribSum = block.attribution.reduce((s, a) => s + a.contribution, 0);
    return (
      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
        <div className="text-sm font-medium">{block.title}</div>
        <div className="mt-1 text-xs text-on-surface-variant">
          基准 {block.benchmark} · 窗口 {block.period.start}–{block.period.end}
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg bg-surface-container-low p-3">
            <div className="text-xs text-on-surface-variant">组合收益</div>
            <div className="text-xl font-semibold">{block.portfolioReturn.toFixed(2)}%</div>
          </div>
          <div className="rounded-lg bg-surface-container-low p-3">
            <div className="text-xs text-on-surface-variant">基准收益</div>
            <div className="text-xl font-semibold">{block.benchmarkReturn.toFixed(2)}%</div>
          </div>
          <div className="rounded-lg bg-surface-container-low p-3">
            <div className="text-xs text-on-surface-variant">年化波动率</div>
            <div className="text-xl font-semibold">{block.volatility.toFixed(2)}%</div>
          </div>
          <div className="rounded-lg bg-surface-container-low p-3">
            <div className="text-xs text-on-surface-variant">最大回撤</div>
            <div className="text-xl font-semibold">{block.maxDrawdown.toFixed(2)}%</div>
          </div>
          <div className="rounded-lg bg-surface-container-low p-3">
            <div className="text-xs text-on-surface-variant">Beta</div>
            <div className="text-xl font-semibold">{block.beta.toFixed(2)}</div>
          </div>
          <div className="rounded-lg bg-surface-container-low p-3">
            <div className="text-xs text-on-surface-variant">Sharpe</div>
            <div className="text-xl font-semibold">{block.sharpe.toFixed(2)}</div>
          </div>
        </div>
        <div className="mt-3">
          <div className="text-xs font-semibold text-on-surface-variant">
            贡献拆解（合计 {contribSum.toFixed(2)}%）
          </div>
          <ul className="mt-2 space-y-1 text-sm">
            {block.attribution.map((a) => (
              <li key={a.tsCode}>
                {a.name} ({a.tsCode}): {a.contribution.toFixed(2)}%
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-3 text-xs text-on-surface-variant">{block.formulas}</p>
        <p className="mt-2 rounded-lg bg-surface-container-low px-3 py-2 text-xs text-on-surface-variant">
          {block.boundary}
        </p>
      </div>
    );
  }

  if (block.type === "source_drawer") {
    const sources = result.sources.filter((s) => block.sourceIds.includes(s.id));
    return (
      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
        <div className="text-sm font-medium">{block.title}</div>
        <ul className="mt-3 space-y-2 text-sm">
          {sources.map((s, si) => (
            <li key={s.id} className="rounded-lg bg-surface-container-low px-3 py-2">
              <div className="font-medium">
                [{si + 1}] {s.title}
              </div>
              <div className="text-xs text-on-surface-variant">
                {s.provider} · {s.dataset}
                {s.asOf ? ` · ${formatYmdDisplay(s.asOf)}` : ""}
              </div>
              {s.licenseNote ? (
                <div className="mt-1 text-xs text-on-surface-variant">{s.licenseNote}</div>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return null;
}

export function ResearchAnswer({
  result,
  utterance,
  compiledCriteria,
  providerMode = "fixture",
  isSnapshot = false,
  savedSearchId,
  onRerun,
  onSaveWatch,
  onFollowUp,
}: {
  result: ResearchResult;
  utterance?: string;
  compiledCriteria?: string[];
  providerMode?: string;
  isSnapshot?: boolean;
  savedSearchId?: string;
  onRerun?: () => void;
  onSaveWatch?: (s: SecurityRef) => void;
  onFollowUp?: (text: string) => void;
}) {
  void onSaveWatch;
  const [openSource, setOpenSource] = useState<number | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  const closeSourceDrawer = () => {
    setOpenSource(null);
    triggerRef.current?.focus();
    triggerRef.current = null;
  };

  const sourceByIndex = useMemo(() => {
    const map = new Map<number, string>();
    result.sources.forEach((s, i) => map.set(i + 1, s.id));
    return map;
  }, [result.sources]);

  const citationSources = useMemo(() => {
    const map = new Map<number, InlineCitationSource>();
    result.sources.forEach((s, i) => {
      map.set(i + 1, {
        domain: domainFromUrl(s.url) ?? s.provider,
        url: s.url,
        title: s.title,
        meta: [s.dataset, s.asOf ? formatYmdDisplay(s.asOf) : null].filter(Boolean).join(" · "),
      });
    });
    return map;
  }, [result.sources]);

  const highlightSourceId = openSource ? sourceByIndex.get(openSource) ?? null : null;

  const claimsWithCitations = useMemo(
    () =>
      result.claims.map((c) => ({
        ...c,
        text:
          result.sources.length && !c.text.includes("[")
            ? `${c.text}[1]`
            : c.text,
      })),
    [result.claims, result.sources.length],
  );

  const narrativeBlocks = result.blocks.filter((b) => !STAGED_BLOCK_TYPES.has(b.type));
  const dataBlocks = result.blocks.filter((b) => STAGED_BLOCK_TYPES.has(b.type));
  const hasTable = dataBlocks.some((b) => b.type === "result_table");

  // 叙述与 SOURCES 先落地，数据块随后带过渡出现；快照回看时直出。
  const dataRevealed = useStagedReveal(TABLE_REVEAL_MS, !isSnapshot && dataBlocks.length > 0);

  const blockProps = {
    result,
    utterance,
    compiledCriteria,
    providerMode,
    isSnapshot,
    savedSearchId,
    onRerun,
    onFollowUp,
  };

  return (
    <div className="space-y-4">
      {claimsWithCitations.map((c, i) => (
        <ClaimText
          key={i}
          text={c.text}
          sourceCount={result.sources.length}
          citationSources={citationSources}
          onCitationClick={(n) => {
            triggerRef.current = document.activeElement as HTMLElement;
            setOpenSource(n);
            document.getElementById(`source-${n}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }}
        />
      ))}

      {result.warnings.map((w) => (
        <div
          key={w.code + w.message}
          className="rounded-lg border border-j-warn/30 bg-j-warn-bg px-3 py-2 text-sm text-j-warn"
        >
          {w.message}
        </div>
      ))}

      {openSource != null && (
        <SourceDrawerPanel
          open
          sources={result.sources}
          highlightId={highlightSourceId}
          onClose={closeSourceDrawer}
          drawerRef={drawerRef}
        />
      )}

      {narrativeBlocks.map((block, idx) => (
        <ResultBlockView key={`narrative-${idx}`} block={block} {...blockProps} />
      ))}

      {dataBlocks.length > 0 &&
        (dataRevealed ? (
          <StagedReveal>
            <div className="space-y-4">
              {dataBlocks.map((block, idx) => (
                <ResultBlockView key={`data-${idx}`} block={block} {...blockProps} />
              ))}
            </div>
          </StagedReveal>
        ) : (
          <TableSkeleton
            rows={5}
            label={hasTable ? "结果表生成中…" : "数据块生成中…"}
          />
        ))}

      <div className="text-xs text-on-surface-variant">
        数据截止 {formatYmdDisplay(result.asOf)} ·{" "}
        {providerMode === "fixture" || providerMode === "test"
          ? "测试数据"
          : `${providerMode} 模式`}{" "}
        · 本地技术验证，非产品授权
      </div>
    </div>
  );
}
