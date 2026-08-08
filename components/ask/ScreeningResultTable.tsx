"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Columns3, Download, GitCompare, RefreshCw, Save, Search } from "lucide-react";
import { formatYmdDisplay } from "@/lib/utils/dates";
import type { ResearchResult } from "@/lib/domain/types";
import { useAppStore } from "@/lib/store";

type TableBlock = Extract<ResearchResult["blocks"][number], { type: "result_table" }>;

export function ScreeningResultTable({
  block,
  result,
  utterance,
  compiledCriteria = [],
  providerMode = "fixture",
  isSnapshot = false,
  savedSearchId,
  onRerun,
}: {
  block: TableBlock;
  result: ResearchResult;
  utterance?: string;
  compiledCriteria?: string[];
  providerMode?: string;
  isSnapshot?: boolean;
  savedSearchId?: string;
  onRerun?: () => void;
}) {
  const saveSearchFromResult = useAppStore((s) => s.saveSearchFromResult);
  const savedSearches = useAppStore((s) => s.savedSearches);

  // Delta comparison: when rerunning a saved search, compute what changed
  const snapshotCodes = useMemo(() => {
    if (!savedSearchId || isSnapshot) return null;
    const saved = savedSearches.find((s) => s.id === savedSearchId);
    if (!saved) return null;
    const snapshotBlock = saved.result.blocks.find((b) => b.type === "result_table") as
      | TableBlock
      | undefined;
    if (!snapshotBlock) return null;
    return new Set(
      snapshotBlock.rows.map((r) => String(r.tsCode ?? r.ts_code ?? "")),
    );
  }, [savedSearchId, isSnapshot, savedSearches]);

  const currentCodes = useMemo(
    () => new Set(block.rows.map((r) => String(r.tsCode ?? r.ts_code ?? ""))),
    [block.rows],
  );

  const newEntries = snapshotCodes
    ? block.rows.filter((r) => !snapshotCodes.has(String(r.tsCode ?? r.ts_code ?? "")))
    : [];
  const removedCount = snapshotCodes
    ? [...snapshotCodes].filter((code) => !currentCodes.has(code)).length
    : 0;

  const [compare, setCompare] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [filter, setFilter] = useState("");
  const [showCols, setShowCols] = useState(false);
  const [saved, setSaved] = useState(false);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [cols, setCols] = useState(() => block.columns.map((c) => c.key));
  const pageSize = 8;

  const visibleColumns = block.columns.filter((c) => cols.includes(c.key));
  const canExportCsv =
    process.env.NEXT_PUBLIC_MARKET_DATA_PROVIDER === "fixture" || providerMode === "fixture";

  const handleExportCsv = () => {
    if (!canExportCsv) return;
    const header = visibleColumns.map((c) => c.label).join(",");
    const body = block.rows
      .map((row) =>
        visibleColumns
          .map((c) => {
            const v = row[c.key];
            const s = v == null ? "" : String(v);
            return s.includes(",") || s.includes('"') || s.includes("\n")
              ? `"${s.replace(/"/g, '""')}"`
              : s;
          })
          .join(","),
      )
      .join("\n");
    const csv = `${header}\n${body}`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `alphax-screening-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredRows = useMemo(() => {
    const q = filter.trim().toLowerCase();
    let rows = block.rows;
    if (q) {
      rows = rows.filter((row) =>
        Object.values(row).some((v) => String(v ?? "").toLowerCase().includes(q)),
      );
    }
    if (sortKey) {
      rows = [...rows].sort((a, b) => {
        const av = a[sortKey];
        const bv = b[sortKey];
        const an = typeof av === "number" ? av : Number(av);
        const bn = typeof bv === "number" ? bv : Number(bv);
        if (!Number.isNaN(an) && !Number.isNaN(bn)) {
          return sortDir === "asc" ? an - bn : bn - an;
        }
        return sortDir === "asc"
          ? String(av ?? "").localeCompare(String(bv ?? ""), "zh-CN")
          : String(bv ?? "").localeCompare(String(av ?? ""), "zh-CN");
      });
    }
    return rows;
  }, [block.rows, filter, sortKey, sortDir]);

  const pageRows = useMemo(() => {
    const start = page * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, page]);

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const compareRows = block.rows.filter((r) =>
    compare.includes(String(r.tsCode ?? r.ts_code ?? "")),
  );

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const handleSave = () => {
    if (!utterance) return;
    saveSearchFromResult({
      title: utterance.length > 64 ? `${utterance.slice(0, 61)}…` : utterance,
      utterance,
      compiledCriteria,
      scope: "A_SHARE",
      sortRule: block.sortReason,
      visibleColumns: cols,
      snapshotAt: result.asOf,
      providerMode,
      runId: result.runId,
      result: { ...result },
    });
    setSaved(true);
  };

  return (
    <div className="space-y-3">
      {compiledCriteria.length > 0 && (
        <div className="rounded-xl border border-outline-variant bg-surface-container-low p-3">
          <div className="text-xs font-semibold text-on-surface-variant">编译条件</div>
          <ul className="mt-2 space-y-1 text-sm">
            {compiledCriteria.map((line, i) => (
              <li key={i} className="text-on-surface">
                {line}
              </li>
            ))}
          </ul>
          {utterance && (
            <p className="mt-2 text-xs text-on-surface-variant">
              原始提问：{utterance}
            </p>
          )}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant px-4 py-3">
          <div>
            <div className="text-sm font-medium">{block.title}</div>
            <div className="text-xs text-on-surface-variant">
              {block.sortReason ?? "排序规则已标注，不构成买卖建议"}
              {isSnapshot ? " · 快照视图" : ""}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-outline" />
              <input
                value={filter}
                onChange={(e) => {
                  setFilter(e.target.value);
                  setPage(0);
                }}
                placeholder="表内搜索"
                className="rounded-lg border border-outline-variant py-1.5 pl-7 pr-2 text-xs outline-none"
              />
            </div>
            {!isSnapshot && utterance && (
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-1 rounded-lg border border-outline-variant px-2.5 py-1.5 text-xs font-medium hover:bg-surface-container-low"
              >
                <Save className="h-3.5 w-3.5" />
                {saved ? "已保存" : "保存"}
              </button>
            )}
            {onRerun && (
              <button
                type="button"
                onClick={onRerun}
                className="inline-flex items-center gap-1 rounded-lg border border-outline-variant px-2.5 py-1.5 text-xs font-medium hover:bg-surface-container-low"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                重跑
              </button>
            )}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowCols((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-outline-variant px-2.5 py-1.5 text-xs font-medium hover:bg-surface-container-low"
              >
                <Columns3 className="h-3.5 w-3.5" />
                列
              </button>
              {showCols && (
                <div className="absolute right-0 z-10 mt-1 w-44 rounded-lg border border-outline-variant bg-surface-container-lowest p-2 shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05)]">
                  {block.columns.map((c) => (
                    <label key={c.key} className="flex items-center gap-2 px-1 py-1 text-xs">
                      <input
                        type="checkbox"
                        checked={cols.includes(c.key)}
                        onChange={() =>
                          setCols((prev) =>
                            prev.includes(c.key)
                              ? prev.filter((k) => k !== c.key)
                              : [...prev, c.key],
                          )
                        }
                      />
                      {c.label}
                    </label>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!canExportCsv}
              title={canExportCsv ? "导出 CSV" : "仅 fixture 模式可导出"}
              className="inline-flex items-center gap-1 rounded-lg border border-outline-variant px-2.5 py-1.5 text-xs font-medium hover:bg-surface-container-low disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              导出 CSV
            </button>
            <span className="inline-flex items-center gap-1 rounded-lg bg-secondary-container px-2.5 py-1.5 text-xs font-medium text-on-secondary-container">
              <GitCompare className="h-3.5 w-3.5" />
              比较 {compare.length}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-surface-container-low text-xs text-on-surface-variant">
              <tr>
                <th className="px-3 py-2 font-medium"> </th>
                {visibleColumns.map((c) => (
                  <th key={c.key} className="px-3 py-2 font-medium">
                    <button
                      type="button"
                      onClick={() => toggleSort(c.key)}
                      className="inline-flex items-center gap-1 hover:text-primary"
                    >
                      {c.label}
                      {c.unit ? ` (${c.unit})` : ""}
                      {sortKey === c.key ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                    </button>
                  </th>
                ))}
                <th className="px-3 py-2">来源</th>
                <th className="px-3 py-2">操作</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((row, ri) => {
                const tsCode = String(row.tsCode ?? row.ts_code ?? "");
                const checked = compare.includes(tsCode);
                const sourceLabel = result.sources[0]?.provider ?? providerMode;
                const isNew = snapshotCodes != null && !snapshotCodes.has(tsCode);
                return (
                  <tr key={ri} className={`border-t border-outline-variant/40 ${isNew ? "bg-primary-fixed/20" : ""}`}>
                    <td className="px-3 py-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setCompare((prev) =>
                            checked ? prev.filter((t) => t !== tsCode) : [...prev, tsCode],
                          )
                        }
                      />
                    </td>
                    {visibleColumns.map((c) => (
                      <td key={c.key} className="px-3 py-2">
                        {c.key === visibleColumns[0]?.key && isNew ? (
                          <span className="mr-1 rounded bg-primary-fixed px-1 py-0.5 text-[9px] font-semibold text-primary">
                            新入榜
                          </span>
                        ) : null}
                        {row[c.key] ?? "—"}
                      </td>
                    ))}
                    <td className="px-3 py-2 text-xs text-on-surface-variant">
                      {sourceLabel}
                      {result.asOf ? ` · ${formatYmdDisplay(result.asOf)}` : ""}
                    </td>
                    <td className="px-3 py-2">
                      {tsCode ? (
                        <Link
                          href={`/stock/${encodeURIComponent(tsCode)}`}
                          className="text-xs text-primary"
                        >
                          详情
                        </Link>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-outline-variant/60 px-3 py-2 text-xs text-on-surface-variant">
          <span>
            {filteredRows.length} 条 · 第 {page + 1} / {pageCount} 页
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

      {compareRows.length >= 2 && (
        <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <div className="text-sm font-medium">并排比较（{compareRows.length} 只）</div>
          <p className="mt-1 text-xs text-on-surface-variant">
            仅展示所选证券的关键字段；排序与筛选规则见上方说明，不构成投资建议。
          </p>
          <div className="mt-3 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs text-on-surface-variant">
                <tr>
                  {visibleColumns.map((c) => (
                    <th key={c.key} className="px-2 py-1 font-medium">
                      {c.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {compareRows.map((row, i) => (
                  <tr key={i} className="border-t border-outline-variant/40">
                    {visibleColumns.map((c) => (
                      <td key={c.key} className="px-2 py-1.5">
                        {row[c.key] ?? "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {savedSearchId && isSnapshot && onRerun && (
        <p className="text-xs text-on-surface-variant">
          当前为保存时的快照。点「重跑」将用最新 fixture 数据生成新结果。
        </p>
      )}

      {snapshotCodes && (newEntries.length > 0 || removedCount > 0) && (
        <div className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-xs text-on-surface-variant">
          <span className="font-semibold">与快照对比：</span>
          {newEntries.length > 0 && (
            <span className="ml-1 text-primary">+{newEntries.length} 新入榜</span>
          )}
          {removedCount > 0 && (
            <span className="ml-1 text-error">-{removedCount} 已离榜</span>
          )}
        </div>
      )}
    </div>
  );
}
