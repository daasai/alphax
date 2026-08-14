"use client";

import { useMemo, useState } from "react";
import { Columns3, Download, Save } from "lucide-react";
import { useAppStore } from "@/lib/store";
import type { GoldEtfRow } from "@/lib/types";

const ALL_COLS = [
  { key: "ticker", label: "代码" },
  { key: "name", label: "名称" },
  { key: "expenseRatio", label: "费率" },
  { key: "aum", label: "规模" },
  { key: "ytd", label: "年初至今" },
  { key: "category", label: "类别" },
] as const;

type ColKey = (typeof ALL_COLS)[number]["key"];

export function ResultTable({
  title,
  rows,
  utterance,
}: {
  title: string;
  rows: GoldEtfRow[];
  utterance?: string;
}) {
  const saveSearchFromResult = useAppStore((s) => s.saveSearchFromResult);
  const [saved, setSaved] = useState(false);
  const [compare, setCompare] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [showCols, setShowCols] = useState(false);
  const [cols, setCols] = useState<ColKey[]>([
    "ticker",
    "name",
    "expenseRatio",
    "aum",
    "ytd",
    "category",
  ]);
  const pageSize = 5;

  const pageRows = useMemo(() => {
    const start = page * pageSize;
    return rows.slice(start, start + pageSize);
  }, [page, rows]);

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const canSave = !!utterance?.trim() && rows.length > 0;

  const handleSave = () => {
    if (!utterance?.trim()) return;
    const asOf = new Date().toISOString();
    const runId = `search-${Date.now()}`;
    saveSearchFromResult({
      title: utterance.length > 64 ? `${utterance.slice(0, 61)}…` : utterance,
      utterance,
      compiledCriteria: [`${title} · ${rows.length} 条结果`],
      scope: "ETF",
      sortRule: "按展示顺序",
      visibleColumns: cols,
      snapshotAt: asOf,
      providerMode: "search",
      runId,
      result: {
        runId,
        asOf,
        blocks: [
          {
            type: "result_table",
            state: "ready",
            title,
            columns: ALL_COLS.filter((c) => cols.includes(c.key)).map((c) => ({
              key: c.key,
              label: c.label,
            })),
            rows: rows.map((r) => ({
              ticker: r.ticker,
              name: r.name,
              expenseRatio: r.expenseRatio,
              aum: r.aum,
              ytd: r.ytd,
              category: r.category,
            })),
            factIds: [],
            sortReason: "候选清单快照",
          },
        ],
        facts: [],
        sources: rows.map((r, i) => ({
          id: `src-${i + 1}`,
          provider: r.source,
          dataset: "etf_screen",
          title: r.name,
          asOf,
        })),
        warnings: [],
        claims: [],
      },
    });
    setSaved(true);
  };

  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant/60 px-3 py-2.5">
        <div>
          <div className="text-sm font-semibold text-on-surface">{title}</div>
          <div className="text-xs text-on-surface-variant">{rows.length} 条结果</div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            disabled={!canSave || saved}
            onClick={handleSave}
            className="inline-flex items-center gap-1 rounded-lg border border-outline-variant px-2.5 py-1.5 text-xs font-medium hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            {saved ? "已保存" : "保存筛选"}
          </button>
          <button
            type="button"
            onClick={() => {
              const header = cols.join(",");
              const body = rows
                .map((r) =>
                  cols
                    .map((c) => {
                      const v = r[c];
                      return typeof v === "string" ? `"${v}"` : String(v);
                    })
                    .join(",")
                )
                .join("\n");
              const blob = new Blob([`${header}\n${body}`], { type: "text/csv" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "search-results.csv";
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-outline-variant px-2.5 py-1.5 text-xs font-medium hover:bg-surface-container-low"
          >
            <Download className="h-3.5 w-3.5" />
            导出
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowCols((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-outline-variant px-2.5 py-1.5 text-xs font-medium hover:bg-surface-container-low"
            >
              <Columns3 className="h-3.5 w-3.5" />
              编辑列
            </button>
            {showCols && (
              <div className="absolute right-0 z-10 mt-1 w-40 rounded-lg border border-outline-variant bg-surface-container-lowest p-2 shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05)]">
                {ALL_COLS.map((c) => (
                  <label key={c.key} className="flex items-center gap-2 px-1 py-1 text-xs">
                    <input
                      type="checkbox"
                      checked={cols.includes(c.key)}
                      onChange={() =>
                        setCols((prev) =>
                          prev.includes(c.key)
                            ? prev.filter((k) => k !== c.key)
                            : [...prev, c.key]
                        )
                      }
                    />
                    {c.label}
                  </label>
                ))}
              </div>
            )}
          </div>
          <span className="rounded-lg bg-secondary-container px-2.5 py-1.5 text-xs font-medium text-on-secondary-container">
            对比 {compare.length}
          </span>
        </div>
      </div>

      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-outline-variant/60 text-[11px] uppercase tracking-wide text-on-surface-variant">
              <th className="px-3 py-2 font-semibold"> </th>
              {ALL_COLS.filter((c) => cols.includes(c.key)).map((c) => (
                <th key={c.key} className="px-3 py-2 font-semibold">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((r) => {
              const checked = compare.includes(r.ticker);
              return (
                <tr
                  key={r.ticker}
                  className="border-b border-outline-variant/40 hover:bg-surface-container-low"
                >
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setCompare((prev) =>
                          checked ? prev.filter((t) => t !== r.ticker) : [...prev, r.ticker]
                        )
                      }
                    />
                  </td>
                  {cols.includes("ticker") && (
                    <td className="px-3 py-2 font-mono text-xs font-semibold text-primary">
                      {r.ticker}
                    </td>
                  )}
                  {cols.includes("name") && (
                    <td className="px-3 py-2 text-on-surface">{r.name}</td>
                  )}
                  {cols.includes("expenseRatio") && (
                    <td className="px-3 py-2 font-mono text-xs">{r.expenseRatio.toFixed(2)}%</td>
                  )}
                  {cols.includes("aum") && (
                    <td className="px-3 py-2 font-mono text-xs">{r.aum}</td>
                  )}
                  {cols.includes("ytd") && (
                    <td
                      className={`px-3 py-2 font-mono text-xs ${
                        r.ytd >= 0 ? "text-primary" : "text-error"
                      }`}
                    >
                      {r.ytd >= 0 ? "+" : ""}
                      {r.ytd.toFixed(1)}%
                    </td>
                  )}
                  {cols.includes("category") && (
                    <td className="px-3 py-2 text-xs text-on-surface-variant">{r.category}</td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between px-3 py-2 text-xs text-on-surface-variant">
        <span>
          第 {page + 1} / {pageCount} 页
        </span>
        <div className="flex gap-1">
          <button
            type="button"
            disabled={page === 0}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-lg border border-outline-variant px-2 py-1 disabled:opacity-40"
          >
            上一页
          </button>
          <button
            type="button"
            disabled={page >= pageCount - 1}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-lg border border-outline-variant px-2 py-1 disabled:opacity-40"
          >
            下一页
          </button>
        </div>
      </div>
    </div>
  );
}
