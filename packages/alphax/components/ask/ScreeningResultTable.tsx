"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Columns3,
  Download,
  GitCompare,
  LayoutGrid,
  MoreVertical,
  RefreshCw,
  Save,
  Search,
  Table2,
} from "lucide-react";
import { formatYmdDisplay } from "@alpha/alphabase/utils/dates";
import type { ResearchResult } from "@alpha/alphabase/domain/types";
import { useAppStore } from "@/lib/store";

type TableBlock = Extract<ResearchResult["blocks"][number], { type: "result_table" }>;
type CellValue = string | number | null;

const PAGE_SIZE = 5;

/** 数值列的小数位；未列出的 key 按整数千分位显示。 */
const DECIMALS: Record<string, number> = {
  close: 2,
  pct_chg: 2,
  pe_ttm: 2,
  pb: 2,
  dv_ttm: 2,
  turnover_rate: 2,
};

function rowKey(row: Record<string, CellValue>): string {
  return String(row.tsCode ?? row.ts_code ?? "");
}

function formatCell(key: string, value: CellValue | undefined): string {
  if (value == null || value === "") return "-";
  if (key === "source") {
    return String(value).replace(/\d{8}$/, (ymd) => formatYmdDisplay(ymd));
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return "-";
    const digits = DECIMALS[key];
    const text =
      digits == null
        ? value.toLocaleString("zh-CN", { maximumFractionDigits: 0 })
        : value.toFixed(digits);
    return key === "pct_chg" && value > 0 ? `+${text}` : text;
  }
  return String(value);
}

function cellClassName(key: string, value: CellValue | undefined): string {
  if (key === "tsCode") return "font-mono text-xs font-semibold text-primary";
  if (key === "pct_chg" && typeof value === "number" && Number.isFinite(value)) {
    return value >= 0 ? "font-mono text-xs text-primary" : "font-mono text-xs text-error";
  }
  if (key === "source") return "text-xs text-on-surface-variant";
  if (DECIMALS[key] != null || key === "total_mv") return "font-mono text-xs";
  return "";
}

/** 股息率带一条占比条（对齐转录里 expense ratio 的进度条语义）。 */
function DividendBar({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.min(100, Math.max(2, (value / max) * 100)) : 0;
  return (
    <span className="mt-1 block h-1 w-16 overflow-hidden rounded-full bg-surface-container-high">
      <span className="block h-full rounded-full bg-j-warn" style={{ width: `${pct}%` }} />
    </span>
  );
}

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
    return new Set(snapshotBlock.rows.map((r) => rowKey(r)));
  }, [savedSearchId, isSnapshot, savedSearches]);

  const currentCodes = useMemo(
    () => new Set(block.rows.map((r) => rowKey(r))),
    [block.rows],
  );

  const newEntries = snapshotCodes
    ? block.rows.filter((r) => !snapshotCodes.has(rowKey(r)))
    : [];
  const removedCount = snapshotCodes
    ? [...snapshotCodes].filter((code) => !currentCodes.has(code)).length
    : 0;

  const [compare, setCompare] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState<boolean | null>(null);
  const [view, setView] = useState<"table" | "card">("table");
  const [page, setPage] = useState(0);
  const [filter, setFilter] = useState("");
  const [showCols, setShowCols] = useState(false);
  const [rowMenu, setRowMenu] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  // 默认展示全部列
  const [cols, setCols] = useState(() => block.columns.map((c) => c.key));

  const visibleColumns = block.columns.filter((c) => cols.includes(c.key));
  const canExportCsv =
    process.env.NEXT_PUBLIC_MARKET_DATA_PROVIDER === "fixture" || providerMode === "fixture";

  const dividendMax = useMemo(() => {
    const values = block.rows
      .map((r) => r.dv_ttm)
      .filter((v): v is number => typeof v === "number" && Number.isFinite(v));
    return values.length ? Math.max(...values) : 0;
  }, [block.rows]);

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

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const pageRows = useMemo(() => {
    const start = safePage * PAGE_SIZE;
    return filteredRows.slice(start, start + PAGE_SIZE);
  }, [filteredRows, safePage]);

  const compareRows = block.rows.filter((r) => compare.includes(rowKey(r)));
  const canCompare = compare.length >= 2;
  const showCompare = canCompare && (compareOpen ?? true);

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(0);
  };

  const toggleCompare = (code: string) => {
    setCompare((prev) => (prev.includes(code) ? prev.filter((t) => t !== code) : [...prev, code]));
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

  const toolbarButton =
    "inline-flex items-center gap-1 rounded-lg border border-outline-variant px-2.5 py-1.5 text-xs font-medium hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-50";

  const renderCell = (key: string, row: Record<string, CellValue>) => {
    const value = row[key];
    if (key === "dv_ttm" && typeof value === "number" && Number.isFinite(value)) {
      return (
        <>
          <span className="font-mono text-xs">{formatCell(key, value)}</span>
          <DividendBar value={value} max={dividendMax} />
        </>
      );
    }
    return formatCell(key, value);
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
              {filteredRows.length} 条结果 · {block.sortReason ?? "排序规则已标注，不构成买卖建议"}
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
              <button type="button" onClick={handleSave} className={toolbarButton}>
                <Save className="h-3.5 w-3.5" />
                {saved ? "已保存" : "保存筛选"}
              </button>
            )}
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!canExportCsv}
              title={canExportCsv ? "导出 CSV" : "仅测试数据可导出"}
              className={toolbarButton}
            >
              <Download className="h-3.5 w-3.5" />
              导出
            </button>
            <button
              type="button"
              onClick={() => setView((v) => (v === "table" ? "card" : "table"))}
              aria-label={`视图切换，当前${view === "table" ? "表格" : "卡片"}`}
              className={toolbarButton}
            >
              {view === "table" ? (
                <LayoutGrid className="h-3.5 w-3.5" />
              ) : (
                <Table2 className="h-3.5 w-3.5" />
              )}
              视图 · {view === "table" ? "表格" : "卡片"}
            </button>
            <button
              type="button"
              disabled={!canCompare}
              onClick={() => setCompareOpen((v) => !(v ?? true))}
              title={canCompare ? "查看并排比较" : "勾选至少两行后可对比"}
              className={toolbarButton}
            >
              <GitCompare className="h-3.5 w-3.5" />
              对比 {compare.length > 0 ? compare.length : ""}
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowCols((v) => !v)}
                aria-expanded={showCols}
                className={toolbarButton}
              >
                <Columns3 className="h-3.5 w-3.5" />
                编辑列
              </button>
              {showCols && (
                <div className="absolute right-0 z-10 mt-1 w-48 rounded-lg border border-outline-variant bg-surface-container-lowest p-2 shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05)]">
                  <div className="mb-1 flex items-center justify-between px-1">
                    <span className="text-[11px] font-semibold text-on-surface-variant">
                      显示列 {cols.length}/{block.columns.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCols(block.columns.map((c) => c.key))}
                      className="text-[11px] text-primary hover:underline"
                    >
                      全选
                    </button>
                  </div>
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
            {onRerun && (
              <button type="button" onClick={onRerun} className={toolbarButton}>
                <RefreshCw className="h-3.5 w-3.5" />
                重跑
              </button>
            )}
          </div>
        </div>

        {view === "table" ? (
          <div className="custom-scrollbar overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-surface-container-low text-xs text-on-surface-variant">
                <tr>
                  <th className="px-3 py-2 font-medium"> </th>
                  {visibleColumns.map((c) => {
                    const arrow = sortKey === c.key ? (sortDir === "asc" ? " ↑" : " ↓") : "";
                    return (
                      <th key={c.key} className="whitespace-nowrap px-3 py-2 font-medium">
                        <button
                          type="button"
                          onClick={() => toggleSort(c.key)}
                          aria-label={`按 ${c.label}（${c.key.toUpperCase()}）排序${arrow}`}
                          className="inline-flex items-center gap-1 hover:text-primary"
                        >
                          {c.label}
                          {c.unit ? ` (${c.unit})` : ""}
                          {arrow}
                        </button>
                      </th>
                    );
                  })}
                  <th className="px-3 py-2 font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((row, ri) => {
                  const tsCode = rowKey(row);
                  const checked = compare.includes(tsCode);
                  const isNew = snapshotCodes != null && !snapshotCodes.has(tsCode);
                  const label = String(row.name ?? tsCode);
                  return (
                    <tr
                      key={tsCode || ri}
                      className={`border-t border-outline-variant/40 ${
                        isNew ? "bg-primary-fixed/20" : ""
                      }`}
                    >
                      <td className="px-3 py-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          aria-label={`勾选 ${label} 进入对比`}
                          onChange={() => toggleCompare(tsCode)}
                        />
                      </td>
                      {visibleColumns.map((c) => (
                        <td
                          key={c.key}
                          className={`whitespace-nowrap px-3 py-2 ${cellClassName(c.key, row[c.key])}`}
                        >
                          {c.key === visibleColumns[0]?.key && isNew ? (
                            <span className="mr-1 rounded bg-primary-fixed px-1 py-0.5 text-[9px] font-semibold text-primary">
                              新入榜
                            </span>
                          ) : null}
                          {renderCell(c.key, row)}
                        </td>
                      ))}
                      <td className="relative px-3 py-2">
                        <button
                          type="button"
                          aria-label={`更多操作：${tsCode || label}`}
                          aria-expanded={rowMenu === tsCode}
                          onClick={() => setRowMenu((v) => (v === tsCode ? null : tsCode))}
                          className="rounded p-1 text-on-surface-variant hover:bg-surface-container-low hover:text-primary"
                        >
                          <MoreVertical className="h-3.5 w-3.5" />
                        </button>
                        {rowMenu === tsCode && (
                          <div className="absolute right-2 z-10 mt-1 min-w-[8rem] rounded-lg border border-outline-variant bg-surface-container-lowest py-1 text-xs shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05)]">
                            {tsCode && (
                              <Link
                                href={`/stock/${encodeURIComponent(tsCode)}`}
                                className="block px-3 py-1.5 text-left hover:bg-surface-container-low"
                              >
                                打开个股详情
                              </Link>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                toggleCompare(tsCode);
                                setRowMenu(null);
                              }}
                              className="block w-full px-3 py-1.5 text-left hover:bg-surface-container-low"
                            >
                              {checked ? "移出对比" : "加入对比"}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
            {pageRows.map((row, ri) => {
              const tsCode = rowKey(row);
              const checked = compare.includes(tsCode);
              return (
                <div
                  key={tsCode || ri}
                  className="rounded-xl border border-outline-variant bg-surface-container-low p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold">{formatCell("name", row.name)}</div>
                      <div className="font-mono text-[11px] text-primary">{tsCode || "-"}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={checked}
                      aria-label={`勾选 ${String(row.name ?? tsCode)} 进入对比`}
                      onChange={() => toggleCompare(tsCode)}
                    />
                  </div>
                  <dl className="mt-2 space-y-1">
                    {visibleColumns
                      .filter((c) => c.key !== "name" && c.key !== "tsCode")
                      .map((c) => (
                        <div key={c.key} className="flex justify-between gap-2 text-xs">
                          <dt className="text-on-surface-variant">
                            {c.label}
                            {c.unit ? ` (${c.unit})` : ""}
                          </dt>
                          <dd className={cellClassName(c.key, row[c.key])}>
                            {formatCell(c.key, row[c.key])}
                          </dd>
                        </div>
                      ))}
                  </dl>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant/60 px-3 py-2 text-xs text-on-surface-variant">
          <span>
            每页 {PAGE_SIZE} 条 · 第 {safePage + 1} / {pageCount} 页
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={safePage === 0}
              onClick={() => setPage(safePage - 1)}
              className="rounded-lg border border-outline-variant px-2 py-1 disabled:opacity-40"
            >
              上一页
            </button>
            {Array.from({ length: pageCount }).map((_, i) => (
              <button
                key={i}
                type="button"
                aria-current={i === safePage ? "page" : undefined}
                onClick={() => setPage(i)}
                className={`h-6 w-6 rounded-full text-[11px] ${
                  i === safePage
                    ? "bg-primary text-on-primary"
                    : "border border-outline-variant hover:bg-surface-container-low"
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= pageCount - 1}
              onClick={() => setPage(safePage + 1)}
              className="rounded-lg border border-outline-variant px-2 py-1 disabled:opacity-40"
            >
              下一页
            </button>
          </div>
        </div>
      </div>

      {showCompare && (
        <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="text-sm font-medium">并排比较（{compareRows.length} 只）</div>
            <button
              type="button"
              onClick={() => {
                setCompare([]);
                setCompareOpen(null);
              }}
              className="text-xs text-primary hover:underline"
            >
              清空对比
            </button>
          </div>
          <p className="mt-1 text-xs text-on-surface-variant">
            仅展示所选证券的关键字段；排序与筛选规则见上方说明，不构成投资建议。
          </p>
          <div className="custom-scrollbar mt-3 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs text-on-surface-variant">
                <tr>
                  {visibleColumns.map((c) => (
                    <th key={c.key} className="whitespace-nowrap px-2 py-1 font-medium">
                      {c.label}
                      {c.unit ? ` (${c.unit})` : ""}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {compareRows.map((row, i) => (
                  <tr key={i} className="border-t border-outline-variant/40">
                    {visibleColumns.map((c) => (
                      <td
                        key={c.key}
                        className={`whitespace-nowrap px-2 py-1.5 ${cellClassName(c.key, row[c.key])}`}
                      >
                        {formatCell(c.key, row[c.key])}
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
          当前为保存时的快照。点「重跑」将用最新数据生成新结果。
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
