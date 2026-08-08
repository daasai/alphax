"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { PortfolioHolding } from "@/lib/types";
import { validateWeights } from "@/lib/portfolios";

export type HoldingsRow = {
  tsCode: string;
  name: string;
  price: number;
  value: number;
  weight: number;
  changePct: number;
  referenceCost?: number;
};

type SortKey = "tsCode" | "name" | "price" | "value" | "weight" | "changePct";

export function HoldingsTable({
  rows,
  onRemove,
  onResearch,
  showReferenceCost,
}: {
  rows: HoldingsRow[];
  onRemove?: (tsCode: string) => void;
  onResearch?: (holding: PortfolioHolding) => void;
  showReferenceCost?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("weight");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = rows;
    if (q) {
      list = list.filter(
        (r) =>
          r.tsCode.toLowerCase().includes(q) ||
          r.name.toLowerCase().includes(q),
      );
    }
    return [...list].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === "string" && typeof bv === "string") {
        return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return sortDir === "asc"
        ? Number(av) - Number(bv)
        : Number(bv) - Number(av);
    });
  }, [rows, query, sortKey, sortDir]);

  const validation = validateWeights(
    rows.map((r) => ({
      tsCode: r.tsCode,
      name: r.name,
      weight: r.weight,
      mode: "weight" as const,
    })),
  );

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  return (
    <div className="space-y-3">
      {!validation.isNormalized || validation.hasInvalid ? (
        <div className="rounded-lg border border-j-warn/30 bg-j-warn-bg px-3 py-2 text-sm text-j-warn">
          {validation.message}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索代码或名称…"
          aria-label="搜索持仓"
          className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-sm outline-none focus:border-primary"
        />
        <span className="text-xs text-on-surface-variant">{filtered.length} 条</span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-outline-variant bg-surface-container-lowest">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-outline-variant/60 text-[11px] uppercase tracking-wide text-on-surface-variant">
              {(
                [
                  ["tsCode", "代码"],
                  ["name", "名称"],
                  ["price", "价格"],
                  ["value", "模拟市值"],
                  ["weight", "研究权重"],
                  ["changePct", "涨跌"],
                ] as const
              ).map(([key, label]) => (
                <th key={key} className="px-4 py-2.5 font-semibold">
                  <button type="button" onClick={() => toggleSort(key)} className="hover:text-primary">
                    {label}
                    {sortKey === key ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                  </button>
                </th>
              ))}
              {showReferenceCost ? (
                <th className="px-4 py-2.5 font-semibold text-right">参考成本</th>
              ) : null}
              <th className="px-4 py-2.5 font-semibold">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((h) => {
              const up = h.changePct >= 0;
              const weightBad =
                h.weight <= 0 || h.weight > 100 || !validation.isNormalized;
              return (
                <tr
                  key={h.tsCode}
                  className="border-b border-outline-variant/40 hover:bg-surface-container-low"
                >
                  <td className="px-4 py-2.5 font-mono text-xs font-semibold text-primary">
                    {h.tsCode}
                  </td>
                  <td className="px-4 py-2.5">{h.name}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-xs">
                    ¥{h.price.toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-xs">
                    ¥{h.value.toLocaleString("zh-CN", { maximumFractionDigits: 0 })}
                  </td>
                  <td
                    className={`px-4 py-2.5 text-right font-mono text-xs ${
                      weightBad ? "text-j-warn font-semibold" : ""
                    }`}
                  >
                    {h.weight}%
                  </td>
                  <td
                    className={`px-4 py-2.5 text-right font-mono text-xs font-semibold ${
                      up ? "text-primary" : "text-error"
                    }`}
                  >
                    {up ? "+" : ""}
                    {h.changePct.toFixed(2)}%
                  </td>
                  {showReferenceCost ? (
                    <td className="px-4 py-2.5 text-right font-mono text-xs text-on-surface-variant">
                      {h.referenceCost != null ? `¥${h.referenceCost.toFixed(2)}` : "—"}
                    </td>
                  ) : null}
                  <td className="px-4 py-2.5">
                    <div className="flex gap-2">
                      <Link
                        href={`/stock/${encodeURIComponent(h.tsCode)}`}
                        className="text-xs text-primary"
                      >
                        详情
                      </Link>
                      {onResearch ? (
                        <button
                          type="button"
                          className="text-xs text-primary"
                          onClick={() =>
                            onResearch({
                              tsCode: h.tsCode,
                              name: h.name,
                              weight: h.weight,
                              referenceCost: h.referenceCost,
                              mode: "weight",
                            })
                          }
                        >
                          研究
                        </button>
                      ) : null}
                      {onRemove ? (
                        <button
                          type="button"
                          className="text-xs text-on-surface-variant hover:text-error"
                          onClick={() => onRemove(h.tsCode)}
                        >
                          移除
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
