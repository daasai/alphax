"use client";

import { useMemo, useState } from "react";
import { DisclaimerNote } from "@/components/common/Disclaimer";
import {
  type HoldingRow,
  NO_QUOTE,
  formatCny,
  formatPct,
  squarify,
} from "./model";

type GroupDim = "none" | "industry" | "board";
type ColorDim = "day" | "total" | "weight";
type ValueMode = "percent" | "amount";

const GROUP_OPTIONS: { id: GroupDim; label: string }[] = [
  { id: "none", label: "重仓标的" },
  { id: "industry", label: "行业分布" },
  { id: "board", label: "板块分布" },
];

const COLOR_OPTIONS: { id: ColorDim; label: string }[] = [
  { id: "day", label: "当日回报" },
  { id: "total", label: "累计回报" },
  { id: "weight", label: "研究权重" },
];

function signedTone(pct: number): string {
  const abs = Math.abs(pct);
  const level = abs >= 3 ? 3 : abs >= 1.5 ? 2 : abs >= 0.5 ? 1 : 0;
  if (pct >= 0) {
    return [
      "bg-primary/15 text-on-surface",
      "bg-primary/35 text-on-surface",
      "bg-primary/60 text-on-primary",
      "bg-primary/85 text-on-primary",
    ][level];
  }
  return [
    "bg-error/15 text-on-surface",
    "bg-error/35 text-on-surface",
    "bg-error/60 text-on-error",
    "bg-error/85 text-on-error",
  ][level];
}

function weightTone(weight: number, max: number): string {
  const ratio = max ? weight / max : 0;
  if (ratio >= 0.75) return "bg-primary/85 text-on-primary";
  if (ratio >= 0.5) return "bg-primary/60 text-on-primary";
  if (ratio >= 0.25) return "bg-primary/35 text-on-surface";
  return "bg-primary/15 text-on-surface";
}

function metricOf(row: HoldingRow, dim: ColorDim): number | undefined {
  if (dim === "weight") return row.weight;
  if (dim === "day") return row.quote?.changePct;
  return row.returnPct;
}

/**
 * 持仓热力图（treemap）—— 转录 §7「Heatmap 态控件」的本地化：
 * 分组维度对应 Top Holdings / Top Sectors / Top Regions，着色维度对应 Today's Return，
 * `% ¥` 切换对应转录的 `% $`。布局用自实现的 squarified treemap，不引第三方图表库。
 */
export function HoldingsHeatmap({
  rows,
  onAsk,
}: {
  rows: HoldingRow[];
  onAsk: (row: HoldingRow) => void;
}) {
  const [groupDim, setGroupDim] = useState<GroupDim>("none");
  const [colorDim, setColorDim] = useState<ColorDim>("day");
  const [valueMode, setValueMode] = useState<ValueMode>("percent");

  const totalValue = rows.reduce((acc, r) => acc + r.value, 0);
  const maxWeight = rows.reduce((acc, r) => Math.max(acc, r.weight), 0);

  const groups = useMemo(() => {
    if (groupDim === "none") {
      return [{ key: "全部持仓", items: [...rows].sort((a, b) => b.value - a.value) }];
    }
    const map = new Map<string, HoldingRow[]>();
    for (const row of rows) {
      const key = groupDim === "industry" ? row.industry : row.board;
      map.set(key, [...(map.get(key) ?? []), row]);
    }
    return [...map.entries()]
      .map(([key, items]) => ({
        key,
        items: items.sort((a, b) => b.value - a.value),
      }))
      .sort(
        (a, b) =>
          b.items.reduce((s, r) => s + r.value, 0) -
          a.items.reduce((s, r) => s + r.value, 0),
      );
  }, [rows, groupDim]);

  const tiles = useMemo(() => {
    const grouped = groupDim !== "none";
    const groupRects = squarify(
      groups.map((g) => g.items.reduce((s, r) => s + r.value, 0)),
      100,
      100,
    );
    return groups.flatMap((group, gi) => {
      const rect = groupRects[gi];
      const padX = grouped ? 0.6 : 0;
      const padTop = grouped ? 5 : 0;
      const inner = {
        x: rect.x + padX,
        y: rect.y + padTop,
        w: Math.max(rect.w - padX * 2, 0),
        h: Math.max(rect.h - padTop - padX, 0),
      };
      const itemRects = squarify(
        group.items.map((r) => r.value),
        inner.w,
        inner.h,
        inner.x,
        inner.y,
      );
      return group.items.map((row, i) => ({
        row,
        rect: itemRects[i],
        groupKey: group.key,
        groupRect: rect,
        isFirstOfGroup: i === 0,
      }));
    });
  }, [groups, groupDim]);

  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest px-4 py-10 text-center text-sm text-on-surface-variant">
        暂无持仓，热力图没有可绘制的数据。
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-xs text-on-surface-variant">
          分组维度
          <select
            aria-label="分组维度"
            value={groupDim}
            onChange={(e) => setGroupDim(e.target.value as GroupDim)}
            className="ml-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 py-1 text-xs text-on-surface outline-none focus:border-primary"
          >
            {GROUP_OPTIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-on-surface-variant">
          着色维度
          <select
            aria-label="着色维度"
            value={colorDim}
            onChange={(e) => setColorDim(e.target.value as ColorDim)}
            className="ml-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 py-1 text-xs text-on-surface outline-none focus:border-primary"
          >
            {COLOR_OPTIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <div className="inline-flex overflow-hidden rounded-full border border-outline-variant">
          {(
            [
              ["percent", "%"],
              ["amount", "¥"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={valueMode === id}
              onClick={() => setValueMode(id)}
              className={`px-3 py-1 text-xs font-semibold ${
                valueMode === id
                  ? "bg-primary text-on-primary"
                  : "text-on-surface-variant hover:bg-surface-container"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative h-[380px] w-full overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest">
        {groupDim !== "none" &&
          tiles
            .filter((t) => t.isFirstOfGroup)
            .map((t) => (
              <div
                key={`label-${t.groupKey}`}
                className="pointer-events-none absolute px-1 pt-1 text-[10px] font-semibold uppercase tracking-wide text-on-surface-variant"
                style={{
                  left: `${t.groupRect.x}%`,
                  top: `${t.groupRect.y}%`,
                  width: `${t.groupRect.w}%`,
                }}
              >
                {t.groupKey}
              </div>
            ))}

        {tiles.map(({ row, rect }) => {
          const metric = metricOf(row, colorDim);
          const tone =
            metric == null
              ? "bg-surface-container-high text-on-surface"
              : colorDim === "weight"
                ? weightTone(metric, maxWeight)
                : signedTone(metric);
          const showText = rect.w > 9 && rect.h > 8;
          const valueLabel =
            valueMode === "percent"
              ? `${totalValue ? ((row.value / totalValue) * 100).toFixed(1) : "0.0"}%`
              : formatCny(row.value);
          return (
            <button
              key={`${row.portfolioId}-${row.tsCode}`}
              type="button"
              onClick={() => onAsk(row)}
              title={`${row.name} · ${valueLabel} · ${
                metric == null ? NO_QUOTE : formatPct(metric)
              }`}
              className={`absolute overflow-hidden rounded border border-surface-container-lowest p-1 text-left transition-opacity hover:opacity-80 ${tone}`}
              style={{
                left: `${rect.x}%`,
                top: `${rect.y}%`,
                width: `${rect.w}%`,
                height: `${rect.h}%`,
              }}
            >
              {showText && (
                <>
                  <span className="block truncate text-[11px] font-semibold">
                    {row.name}
                  </span>
                  <span className="block truncate text-[10px]">{valueLabel}</span>
                  <span className="block truncate text-[10px]">
                    {metric == null
                      ? NO_QUOTE
                      : colorDim === "weight"
                        ? `权重 ${metric}%`
                        : formatPct(metric)}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3 text-[11px] text-on-surface-variant">
        <span>面积＝模拟市值</span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-sm bg-error/85" aria-hidden />
          下跌
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-sm bg-primary/85" aria-hidden />
          上涨
        </span>
        <span className="inline-flex items-center gap-1">
          <span
            className="inline-block h-3 w-3 rounded-sm bg-surface-container-high"
            aria-hidden
          />
          {NO_QUOTE}
        </span>
      </div>
      <DisclaimerNote kind="positionEstimate" />
    </div>
  );
}
