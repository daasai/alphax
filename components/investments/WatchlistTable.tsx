"use client";

import { useMemo, useState } from "react";
import type { WatchlistItem } from "@/lib/types";

type SortKey = "ticker" | "name" | "price" | "changePct";

export function WatchlistTable({
  items,
  onRemove,
  onResearch,
}: {
  items: WatchlistItem[];
  onRemove: (ticker: string) => void;
  onResearch?: (item: WatchlistItem) => void;
}) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("ticker");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = items;
    if (q) {
      list = list.filter(
        (w) =>
          w.ticker.toLowerCase().includes(q) || w.name.toLowerCase().includes(q),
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
  }, [items, query, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-outline-variant/60 bg-surface-container-low px-3 py-2 text-xs text-on-surface-variant">
        关注列表独立于组合权重；加入自选不代表持有或权重分配。
      </div>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="搜索自选…"
        aria-label="搜索自选"
        className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-sm outline-none focus:border-primary"
      />
      <div className="overflow-x-auto rounded-xl border border-outline-variant bg-surface-container-lowest">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead>
            <tr className="border-b border-outline-variant/60 text-[11px] uppercase text-on-surface-variant">
              {(
                [
                  ["ticker", "代码"],
                  ["name", "名称"],
                  ["price", "价格"],
                  ["changePct", "涨跌"],
                ] as const
              ).map(([key, label]) => (
                <th key={key} className="px-4 py-2.5">
                  <button type="button" onClick={() => toggleSort(key)} className="font-semibold hover:text-primary">
                    {label}
                    {sortKey === key ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                  </button>
                </th>
              ))}
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((w) => (
              <tr key={w.ticker} className="border-b border-outline-variant/40">
                <td className="px-4 py-2.5 font-mono text-xs font-semibold text-primary">
                  {w.ticker}
                </td>
                <td className="px-4 py-2.5">{w.name}</td>
                <td className="px-4 py-2.5 text-right font-mono text-xs">
                  ¥{w.price.toFixed(2)}
                </td>
                <td
                  className={`px-4 py-2.5 text-right font-mono text-xs ${
                    w.changePct >= 0 ? "text-primary" : "text-error"
                  }`}
                >
                  {w.changePct >= 0 ? "+" : ""}
                  {w.changePct.toFixed(2)}%
                </td>
                <td className="px-4 py-2.5 text-right">
                  <div className="flex justify-end gap-2">
                    {onResearch ? (
                      <button
                        type="button"
                        className="text-xs text-primary"
                        onClick={() => onResearch(w)}
                      >
                        研究
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => onRemove(w.ticker)}
                      className="text-xs text-on-surface-variant hover:text-error"
                    >
                      移除
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
