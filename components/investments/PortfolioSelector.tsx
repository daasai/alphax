"use client";

import type { ResearchPortfolio } from "@/lib/types";

export function PortfolioSelector({
  portfolios,
  value,
  onChange,
}: {
  portfolios: ResearchPortfolio[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="选择研究组合"
      className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm outline-none focus:border-primary"
    >
      {portfolios.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
    </select>
  );
}
