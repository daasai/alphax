"use client";

import Link from "next/link";
import type { EvidenceStatus, ExposureGraph as Graph } from "@/lib/types";

const STATUS_FILL: Record<EvidenceStatus, string> = {
  支持: "#7aab5a",
  削弱: "#c48a1a",
  冲突: "#9b2335",
  证据不足: "#9a968f",
  已证伪: "#9b2335",
};

export function ExposureGraph({ graph }: { graph: Graph }) {
  const driver = graph.nodes.find((n) => n.kind === "driver");
  const leaves = graph.nodes.filter((n) => n.kind !== "driver");
  if (!driver) return null;

  const cx = 200;
  const cy = 110;
  const r = 78;
  const positions = leaves.map((node, i) => {
    const angle = (-Math.PI * 0.85 + (i * Math.PI * 1.7) / Math.max(leaves.length - 1, 1));
    return {
      node,
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r + 8,
    };
  });

  return (
    <div className="rounded-2xl border border-outline-variant/80 bg-surface-container-lowest p-3">
      <div className="mb-1 flex items-center justify-between px-1">
        <h2 className="text-xs font-bold uppercase tracking-wide text-on-surface-variant">我的投资结构</h2>
        <span className="text-[11px] text-outline">持仓—共同驱动暴露 · 颜色=证据状态</span>
      </div>
      <svg viewBox="0 0 400 230" className="w-full">
        {positions.map(({ node, x, y }) => {
          const edge = graph.edges.find((e) => e.to === node.id);
          const strokeW = Math.max(1.5, (edge?.weight ?? 8) / 6);
          return (
            <line
              key={`e-${node.id}`}
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              stroke="#cfe0bc"
              strokeWidth={strokeW}
            />
          );
        })}
        <circle cx={cx} cy={cy} r={36} fill={STATUS_FILL[driver.evidenceStatus]} opacity={0.2} />
        <circle cx={cx} cy={cy} r={28} fill="#3a5426" />
        <text x={cx} y={cy - 4} textAnchor="middle" fill="#faf9f6" fontSize={10} fontWeight={700}>
          {driver.label.slice(0, 6)}
        </text>
        <text x={cx} y={cy + 10} textAnchor="middle" fill="#cfe0bc" fontSize={9}>
          {driver.evidenceStatus}
        </text>
        {positions.map(({ node, x, y }) => (
          <g key={node.id}>
            <circle cx={x} cy={y} r={22} fill={STATUS_FILL[node.evidenceStatus]} opacity={0.18} />
            <circle cx={x} cy={y} r={16} fill={STATUS_FILL[node.evidenceStatus]} />
            <text x={x} y={y + 3} textAnchor="middle" fill="#fff" fontSize={9} fontWeight={700}>
              {node.label.slice(0, 3)}
            </text>
            <text x={x} y={y + 34} textAnchor="middle" fill="#6b6863" fontSize={10} fontWeight={600}>
              {node.label}
              {node.weight != null ? ` ${node.weight}%` : ""}
            </text>
          </g>
        ))}
      </svg>
      <div className="mt-1 flex flex-wrap gap-2 px-1">
        {leaves.map((n) =>
          n.href ? (
            <Link
              key={n.id}
              href={n.href}
              className="rounded-full bg-surface-container-low px-2.5 py-1 text-[11px] font-semibold hover:bg-primary-fixed hover:text-primary"
            >
              {n.label} · {n.evidenceStatus}
            </Link>
          ) : (
            <span key={n.id} className="rounded-full bg-surface-container-low px-2.5 py-1 text-[11px]">
              {n.label}
            </span>
          )
        )}
      </div>
    </div>
  );
}
