"use client";

import type { MetricSeries } from "@/lib/types";

export function MiniChart({
  series,
  height = 96,
  className = "",
}: {
  series: MetricSeries;
  height?: number;
  className?: string;
}) {
  const w = 280;
  const h = height;
  const pad = 16;
  const vals = series.values;
  if (!vals.length) return null;

  const min = Math.min(...vals, series.baseline ?? vals[0]) * 0.96;
  const max = Math.max(...vals, series.baseline ?? vals[0]) * 1.04;
  const span = max - min || 1;

  const points = vals.map((v, i) => {
    const x = pad + (i * (w - pad * 2)) / Math.max(vals.length - 1, 1);
    const y = h - pad - ((v - min) / span) * (h - pad * 2);
    return { x, y, v };
  });

  const path = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const area = `${path} L ${points[points.length - 1].x.toFixed(1)} ${h - pad} L ${points[0].x.toFixed(1)} ${h - pad} Z`;

  const baselineY =
    series.baseline != null
      ? h - pad - ((series.baseline - min) / span) * (h - pad * 2)
      : null;

  return (
    <div className={className}>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <div>
          <div className="text-xs font-semibold">{series.label}</div>
          <div className="text-[11px] text-outline">
            {series.methodology} · {series.updatedAt}
          </div>
        </div>
        <div className="text-right">
          <span className="text-xl font-semibold tracking-normal">
            {vals[vals.length - 1]}
            <span className="ml-0.5 text-xs font-sans font-medium text-on-surface-variant">{series.unit}</span>
          </span>
        </div>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label={series.label}>
        {baselineY != null && (
          <line
            x1={pad}
            x2={w - pad}
            y1={baselineY}
            y2={baselineY}
            stroke="currentColor"
            className="text-outline"
            strokeDasharray="4 3"
            strokeWidth={1}
          />
        )}
        <path d={area} fill="currentColor" className="text-primary-fixed" opacity={0.55} />
        <path d={path} fill="none" stroke="currentColor" className="text-primary" strokeWidth={2} />
        {points.map((p, i) => {
          const anomaly = series.anomalyIndex === i;
          return (
            <g key={i}>
              <circle
                cx={p.x}
                cy={p.y}
                r={anomaly ? 5 : 3}
                className={anomaly ? "fill-j-warn" : "fill-primary"}
              />
              {anomaly && (
                <text x={p.x} y={p.y - 10} textAnchor="middle" className="fill-j-warn" fontSize={9} fontWeight={700}>
                  异常
                </text>
              )}
            </g>
          );
        })}
        {series.periods.map((label, i) => (
          <text
            key={label}
            x={points[i].x}
            y={h - 2}
            textAnchor="middle"
            className="fill-outline"
            fontSize={9}
          >
            {label}
          </text>
        ))}
      </svg>
      <div className="mt-1 text-[11px] text-outline">
        来源：{series.source} · 对象：{series.object}
      </div>
    </div>
  );
}

export function EvidenceStackBar({
  counts,
}: {
  counts: { support: number; weaken: number; conflict: number; unknown: number };
}) {
  const total = counts.support + counts.weaken + counts.conflict + counts.unknown || 1;
  const segs = [
    { key: "支持", n: counts.support, cls: "bg-primary" },
    { key: "削弱", n: counts.weaken, cls: "bg-j-warn" },
    { key: "冲突", n: counts.conflict, cls: "bg-error" },
    { key: "无法判断", n: counts.unknown, cls: "bg-outline" },
  ];
  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full bg-surface-container">
        {segs.map((s) =>
          s.n > 0 ? (
            <div
              key={s.key}
              className={`${s.cls} h-full`}
              style={{ width: `${(s.n / total) * 100}%` }}
              title={`${s.key} ${s.n}`}
            />
          ) : null
        )}
      </div>
      <div className="mt-2 flex flex-wrap gap-3 text-[11px]">
        {segs.map((s) => (
          <span key={s.key} className="text-on-surface-variant">
            <span className={`mr-1 inline-block h-2 w-2 rounded-full ${s.cls}`} />
            {s.key} {s.n}
          </span>
        ))}
      </div>
    </div>
  );
}
