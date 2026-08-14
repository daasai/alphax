"use client";

/**
 * 个股页图形件 —— 全部用内联 SVG / CSS 实现，不引第三方图表库。
 * 转录依据：docs/research/magnifi-transcript/10-company-page.md §6、§9、§10、§13
 */

import { useState } from "react";
import type { TargetDot } from "@alpha/alphabase/company/types";

/** 评分刻度条：0–100 / 0–9 / Altman Z，带分档标尺 */
export function ScaleBar({
  value,
  min,
  max,
  bands,
}: {
  value: number;
  min: number;
  max: number;
  bands: string[];
}) {
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  return (
    <div>
      <div className="relative h-2 rounded-full bg-surface-container">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-primary"
          style={{ width: `${pct}%` }}
        />
        <div
          className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-surface-container-lowest"
          style={{ left: `${pct}%` }}
        />
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-on-surface-variant">
        {bands.map((b) => (
          <span key={b}>{b}</span>
        ))}
      </div>
      <div className="mt-0.5 flex justify-between font-mono text-[10px] text-on-surface-variant">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

/** 分项打分：score / max 的圆点刻度 */
export function ScoreDots({ score, max }: { score: number; max: number }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${score} / ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <span
          key={i}
          className={`h-2 w-2 rounded-full ${i < score ? "bg-primary" : "bg-surface-container-high"}`}
        />
      ))}
    </div>
  );
}

/** 营收趋势条形图（纯 CSS） */
export function MiniBarChart({
  data,
  unit,
}: {
  data: { label: string; value: number }[];
  unit?: string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div>
      <div className="flex h-32 items-end gap-2">
        {data.map((d) => (
          <div key={d.label} className="flex flex-1 flex-col items-center justify-end gap-1">
            <span className="font-mono text-[10px] text-on-surface-variant">
              {d.value.toLocaleString("zh-CN", { maximumFractionDigits: 0 })}
            </span>
            <div
              className="w-full rounded-t bg-primary/70"
              style={{ height: `${Math.max(4, (d.value / max) * 100)}%` }}
              title={`${d.label} ${d.value}${unit ?? ""}`}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-2">
        {data.map((d) => (
          <div key={d.label} className="flex-1 text-center text-[10px] text-on-surface-variant">
            {d.label}
          </div>
        ))}
      </div>
    </div>
  );
}

/** 收入结构占比条 */
export function ShareBar({
  label,
  sharePct,
  value,
}: {
  label: string;
  sharePct: number;
  value: string;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="truncate text-on-surface">{label}</span>
        <span className="shrink-0 font-mono text-on-surface-variant">
          {sharePct}% · {value}
        </span>
      </div>
      <div className="mt-1 h-1.5 rounded-full bg-surface-container">
        <div className="h-full rounded-full bg-primary" style={{ width: `${sharePct}%` }} />
      </div>
    </div>
  );
}

/** 52 周区间条：用 positionPct 定位现价 */
export function RangeBar({
  low,
  high,
  positionPct,
  currentLabel,
}: {
  low: number;
  high: number;
  positionPct: number;
  currentLabel: string;
}) {
  const pct = Math.min(100, Math.max(0, positionPct));
  return (
    <div>
      <div className="relative h-2 rounded-full bg-surface-container">
        <div
          className="absolute top-1/2 h-4 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary"
          style={{ left: `${pct}%` }}
        />
        <span
          className="absolute -top-6 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] font-semibold text-primary"
          style={{ left: `${pct}%` }}
        >
          {currentLabel}
        </span>
      </div>
      <div className="mt-1.5 flex justify-between font-mono text-[11px] text-on-surface-variant">
        <span>{low.toLocaleString("zh-CN")}</span>
        <span className="text-on-surface">位于区间 {pct.toFixed(0)}%</span>
        <span>{high.toLocaleString("zh-CN")}</span>
      </div>
    </div>
  );
}

/** 一致预期区间：low / mid / high 三点条 */
export function ThreePointBar({
  low,
  mid,
  high,
}: {
  low: string;
  mid: string;
  high: string;
}) {
  const nums = [low, mid, high].map((v) => Number(String(v).replace(/[^\d.-]/g, "")));
  const [lo, md, hi] = nums;
  const span = hi - lo || 1;
  const midPct = Math.min(100, Math.max(0, ((md - lo) / span) * 100));
  return (
    <div>
      <div className="relative h-2 rounded-full bg-surface-container">
        <div className="absolute inset-y-0 left-0 right-0 rounded-full bg-primary/25" />
        <span className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-outline-variant bg-surface-container-lowest" />
        <span
          className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary"
          style={{ left: `${midPct}%` }}
        />
        <span className="absolute right-0 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-outline-variant bg-surface-container-lowest" />
      </div>
      <div className="mt-1.5 flex justify-between font-mono text-[11px]">
        <span className="text-on-surface-variant">低 {low}</span>
        <span className="font-semibold text-on-surface">中位 {mid}</span>
        <span className="text-on-surface-variant">高 {high}</span>
      </div>
    </div>
  );
}

/** 预期分布散点：SVG 散点 + 密集区阴影 + 现价/均值标线，悬停显示机构与评级 */
export function TargetScatter({
  dots,
  axisMin,
  axisMax,
  now,
  avg,
  clusterLow,
  clusterHigh,
}: {
  dots: TargetDot[];
  axisMin: number;
  axisMax: number;
  now: number;
  avg: number;
  clusterLow: number;
  clusterHigh: number;
}) {
  const [active, setActive] = useState<TargetDot | null>(null);
  const pct = (v: number) =>
    Math.min(100, Math.max(0, ((v - axisMin) / (axisMax - axisMin)) * 100));
  const rows = 4;

  return (
    <div>
      <div className="flex justify-between font-mono text-[10px] text-on-surface-variant">
        <span>现价 {now.toLocaleString("zh-CN")}</span>
        <span className="text-primary">均值 {avg.toLocaleString("zh-CN")}</span>
      </div>

      <svg
        viewBox="0 0 100 16"
        className="mt-1 w-full"
        role="img"
        aria-label="卖方预期分布散点图"
      >
        <rect
          x={pct(clusterLow)}
          y={0}
          width={Math.max(0.5, pct(clusterHigh) - pct(clusterLow))}
          height={13}
          className="fill-primary/10"
        />
        <line
          x1={pct(now)}
          x2={pct(now)}
          y1={0}
          y2={13}
          className="stroke-on-surface-variant"
          strokeWidth={0.15}
          strokeDasharray="0.6 0.6"
        />
        <line
          x1={pct(avg)}
          x2={pct(avg)}
          y1={0}
          y2={13}
          className="stroke-primary"
          strokeWidth={0.25}
        />
        <line x1={0} x2={100} y1={13} y2={13} className="stroke-outline-variant" strokeWidth={0.15} />
        {dots.map((d, i) => (
          <circle
            key={`${d.firm}-${d.target}`}
            cx={pct(d.target)}
            cy={1.8 + (i % rows) * 2.8}
            r={active && active.firm === d.firm ? 1.15 : 0.9}
            className={active && active.firm === d.firm ? "fill-primary" : "fill-primary/60"}
            onMouseEnter={() => setActive(d)}
            onMouseLeave={() => setActive(null)}
          >
            <title>{`${d.firm} · ${d.rating} · ${d.target}`}</title>
          </circle>
        ))}
      </svg>

      <div className="mt-1 flex justify-between font-mono text-[10px] text-on-surface-variant">
        <span>{axisMin.toLocaleString("zh-CN")}</span>
        <span>{axisMax.toLocaleString("zh-CN")}</span>
      </div>

      <div className="mt-2 min-h-[1.5rem] text-xs">
        {active ? (
          <span className="rounded-md bg-surface-container px-2 py-1 text-on-surface">
            {active.firm} · {active.rating} · {active.target.toLocaleString("zh-CN")} ·{" "}
            {active.date}
          </span>
        ) : (
          <span className="text-on-surface-variant">悬停任一圆点可查看机构、评级与更新日期。</span>
        )}
      </div>
    </div>
  );
}
