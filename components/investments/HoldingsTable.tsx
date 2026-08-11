"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import type { WeightValidation } from "@/lib/portfolios";
import { RowMenu } from "./RowMenu";
import {
  type HoldingRow,
  NO_QUOTE,
  formatCny,
  formatPct,
  formatPrice,
  formatSignedCny,
} from "./model";

/** 兼容旧调用方的行结构（页面已改用 HoldingRow） */
export type HoldingsRow = HoldingRow;

type SortKey = "name" | "value" | "referenceCost" | "returnValue" | "quantity";

const COLUMNS: { key: SortKey; label: string; align: "left" | "right" }[] = [
  { key: "name", label: "标的", align: "left" },
  { key: "value", label: "模拟市值", align: "right" },
  { key: "referenceCost", label: "参考成本", align: "right" },
  { key: "returnValue", label: "回报", align: "right" },
  { key: "quantity", label: "折合数量", align: "right" },
];

function sortValue(row: HoldingRow, key: SortKey): number | string {
  switch (key) {
    case "name":
      return row.name;
    case "value":
      return row.value;
    case "referenceCost":
      return row.referenceCost ?? -1;
    case "returnValue":
      return row.returnValue ?? Number.NEGATIVE_INFINITY;
    case "quantity":
      return row.quantity ?? -1;
  }
}

/**
 * 持仓表 —— 转录 §7 的 POSITION / VALUE / AVG COST / RETURN / QTY 五列复合排布。
 * 行点击走对话式研究（转录 §8 双路径中的对话侧），⋮ 承载行操作。
 */
export function HoldingsTable({
  rows,
  loading,
  validation,
  onAsk,
  onRemove,
  onWatch,
  onNormalize,
  onAddHolding,
}: {
  rows: HoldingRow[];
  loading?: boolean;
  validation?: WeightValidation;
  onAsk: (row: HoldingRow) => void;
  onRemove?: (row: HoldingRow) => void;
  onWatch?: (row: HoldingRow) => void;
  onNormalize?: () => void;
  onAddHolding?: () => void;
}) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("value");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? rows.filter(
          (r) =>
            r.tsCode.toLowerCase().includes(q) || r.name.toLowerCase().includes(q),
        )
      : rows;
    return [...list].sort((a, b) => {
      const av = sortValue(a, sortKey);
      const bv = sortValue(b, sortKey);
      if (typeof av === "string" && typeof bv === "string") {
        return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return sortDir === "asc"
        ? Number(av) - Number(bv)
        : Number(bv) - Number(av);
    });
  }, [rows, query, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  const showWeightWarning =
    validation && (!validation.isNormalized || validation.hasInvalid);

  return (
    <div className="space-y-3">
      {showWeightWarning ? (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-j-warn/30 bg-j-warn-bg px-3 py-2 text-sm text-j-warn">
          <span>{validation.message}</span>
          {onNormalize && (
            <button
              type="button"
              onClick={onNormalize}
              className="rounded-full border border-j-warn/40 px-2.5 py-0.5 text-xs font-semibold"
            >
              一键归一化
            </button>
          )}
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
        <span className="text-xs text-on-surface-variant">
          {filtered.length} 条
        </span>
      </div>

      {loading ? (
        <div className="space-y-2" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-14 animate-pulse rounded-xl border border-outline-variant bg-surface-container"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest px-4 py-10 text-center">
          <p className="text-sm font-semibold">
            {rows.length === 0 ? "该研究组合还没有持仓" : "没有匹配的标的"}
          </p>
          <p className="mt-1 text-xs text-on-surface-variant">
            {rows.length === 0
              ? "手工录入标的与研究权重后，这里会显示模拟市值与回报测算。"
              : "换个代码或名称再试。"}
          </p>
          {rows.length === 0 && onAddHolding && (
            <button
              type="button"
              onClick={onAddHolding}
              className="mt-4 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-on-primary"
            >
              录入持仓
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-outline-variant bg-surface-container-lowest">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-outline-variant/60 text-[11px] uppercase tracking-wide text-on-surface-variant">
                {COLUMNS.map((col) => (
                  <th
                    key={col.key}
                    className={`px-4 py-2.5 font-semibold ${
                      col.align === "right" ? "text-right" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort(col.key)}
                      className="inline-flex items-center gap-1 hover:text-primary"
                    >
                      {col.label}
                      {sortKey === col.key ? (
                        sortDir === "asc" ? (
                          <ArrowUp className="h-3 w-3" aria-hidden />
                        ) : (
                          <ArrowDown className="h-3 w-3" aria-hidden />
                        )
                      ) : null}
                    </button>
                  </th>
                ))}
                <th className="px-4 py-2.5 font-semibold text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => {
                const dayUp = (row.dayChangeValue ?? 0) >= 0;
                const returnUp = (row.returnValue ?? 0) >= 0;
                return (
                  <tr
                    key={`${row.portfolioId}-${row.tsCode}`}
                    onClick={() => onAsk(row)}
                    className="cursor-pointer border-b border-outline-variant/40 hover:bg-surface-container-low"
                  >
                    <td className="px-4 py-2.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onAsk(row);
                        }}
                        className="text-left"
                        aria-label={`用对话研究 ${row.name}`}
                      >
                        <span className="font-mono text-xs font-semibold text-primary">
                          {row.tsCode}
                        </span>
                        <span className="ml-2 text-xs text-on-surface-variant">
                          {formatPrice(row.quote)}
                        </span>
                        <span className="block text-sm">{row.name}</span>
                        <span className="text-[11px] text-on-surface-variant">
                          {row.board} · {row.industry}
                        </span>
                      </button>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <span className="font-mono text-xs">
                        {formatCny(row.value)}
                      </span>
                      <span className="block text-[11px] text-on-surface-variant">
                        权重 {row.weight}%
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-xs text-on-surface-variant">
                      {row.referenceCost != null
                        ? `${row.referenceCost.toFixed(2)} 元`
                        : "未录入"}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      {row.returnValue != null ? (
                        <>
                          <span
                            className={`font-mono text-xs font-semibold ${
                              returnUp ? "text-primary" : "text-error"
                            }`}
                          >
                            {formatSignedCny(row.returnValue)}
                          </span>
                          <span
                            className={`block text-[11px] ${
                              dayUp ? "text-primary" : "text-error"
                            }`}
                          >
                            {row.dayChangeValue != null
                              ? `${formatSignedCny(row.dayChangeValue)} 较昨收`
                              : NO_QUOTE}
                          </span>
                          {row.returnPct != null && (
                            <span className="block text-[11px] text-on-surface-variant">
                              {formatPct(row.returnPct)}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-xs text-on-surface-variant">
                          {row.quote ? "未录入成本" : NO_QUOTE}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-xs">
                      {row.quantity != null ? (
                        `${Math.round(row.quantity).toLocaleString("zh-CN")} 股`
                      ) : (
                        <span className="font-sans text-on-surface-variant">
                          {NO_QUOTE}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <RowMenu
                        label={`${row.name} 行操作`}
                        items={[
                          { label: "用对话研究", onSelect: () => onAsk(row) },
                          ...(onWatch
                            ? [
                                {
                                  label: "加入自选",
                                  onSelect: () => onWatch(row),
                                },
                              ]
                            : []),
                          ...(onRemove
                            ? [
                                {
                                  label: "移出组合",
                                  onSelect: () => onRemove(row),
                                  danger: true,
                                },
                              ]
                            : []),
                        ]}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
