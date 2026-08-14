"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Info, Plus, TrendingDown, TrendingUp } from "lucide-react";
import { hasCompanyProfile } from "@/lib/company";
import { useLiveQuotes } from "@/lib/hooks/useLiveQuotes";
import type { WatchlistItem } from "@/lib/types";
import { RowMenu } from "./RowMenu";
import {
  NO_QUOTE,
  WATCH_META,
  WATCH_RANGES,
  WATCH_RANGE_LABELS,
  type WatchRange,
  formatPct,
  formatVolume,
  securityMeta,
} from "./model";

const PAGE_SIZE = 5;

type SortKey = "ticker" | "price" | "changePct" | "volume" | "addedAt" | "rangeReturn";

const COLUMNS: { key: SortKey; label: string; info: string; align: "left" | "right" }[] = [
  {
    key: "ticker",
    label: "代码",
    info: "Tushare ts_code 口径，沪市 .SH / 深市 .SZ / 北交所 .BJ。",
    align: "left",
  },
  {
    key: "price",
    label: "最新价",
    info: "最近一次收盘价；没有行情快照的标的显示「暂无行情」，不会显示为 0 元。",
    align: "right",
  },
  {
    key: "changePct",
    label: "当日涨跌",
    info: "相对上一交易日收盘价的涨跌幅与涨跌额。",
    align: "right",
  },
  {
    key: "volume",
    label: "成交量",
    info: "当日成交股数，并给出相对 20 日均量的倍数。",
    align: "right",
  },
  {
    key: "addedAt",
    label: "加入日期",
    info: "该标的加入自选的日期；本次会话新加入的显示为「今天」。",
    align: "right",
  },
  {
    key: "rangeReturn",
    label: "区间回报",
    info: "所选区间的价格回报，不含分红再投资与交易成本。",
    align: "right",
  },
];

function ColumnInfo({ label, info }: { label: string; info: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative inline-block">
      <button
        type="button"
        aria-label={`${label} 列说明`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="align-middle text-on-surface-variant hover:text-primary"
      >
        <Info className="h-3 w-3" aria-hidden />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute left-0 top-5 z-20 w-52 rounded-lg border border-outline-variant bg-surface-container-lowest p-2 text-[11px] font-normal normal-case leading-relaxed text-on-surface-variant shadow-lg"
        >
          {info}
        </span>
      )}
    </span>
  );
}

/**
 * 自选表 —— 转录 §10：六列（每列带列说明 ⓘ 与升/降序双按钮）、每页 5 行分页、
 * 行 ⋮ 菜单。行内点击公司名走结构化个股 overlay（转录双路径中的结构化侧）。
 */
export function WatchlistTable({
  items,
  userName,
  ownedTickers,
  loading,
  onOpenCompany,
  onAsk,
  onRemove,
  onAddTicker,
}: {
  items: WatchlistItem[];
  userName: string;
  ownedTickers: Set<string>;
  loading?: boolean;
  onOpenCompany: (tsCode: string) => void;
  onAsk: (item: WatchlistItem) => void;
  onRemove: (ticker: string) => void;
  onAddTicker: () => void;
}) {
  const [view, setView] = useState<"table" | "heatmap">("table");
  const [analysis, setAnalysis] = useState("custom");
  const [range, setRange] = useState<WatchRange>("1Y");
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("ticker");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);

  const tsCodes = useMemo(() => items.map((w) => w.tsCode ?? w.ticker), [items]);
  const { quotes } = useLiveQuotes(tsCodes);

  const enriched = useMemo(
    () =>
      items.map((w) => {
        const code = w.tsCode ?? w.ticker;
        const q = quotes.find((x) => x.tsCode === code);
        return {
          ...w,
          tsCode: code,
          ticker: code,
          price: q?.price ?? w.price,
          changePct: q?.changePct ?? w.changePct,
        };
      }),
    [items, quotes],
  );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? enriched.filter(
          (w) =>
            w.ticker.toLowerCase().includes(q) || w.name.toLowerCase().includes(q),
        )
      : enriched;
    return [...list].sort((a, b) => {
      const metaA = WATCH_META[a.ticker];
      const metaB = WATCH_META[b.ticker];
      let av: string | number;
      let bv: string | number;
      switch (sortKey) {
        case "ticker":
          av = a.ticker;
          bv = b.ticker;
          break;
        case "price":
          av = a.price ?? 0;
          bv = b.price ?? 0;
          break;
        case "changePct":
          av = a.changePct ?? 0;
          bv = b.changePct ?? 0;
          break;
        case "volume":
          av = metaA?.volume ?? -1;
          bv = metaB?.volume ?? -1;
          break;
        case "addedAt":
          av = metaA?.addedAt ?? "9999";
          bv = metaB?.addedAt ?? "9999";
          break;
        case "rangeReturn":
          av = metaA?.returns[range] ?? Number.NEGATIVE_INFINITY;
          bv = metaB?.returns[range] ?? Number.NEGATIVE_INFINITY;
          break;
      }
      if (typeof av === "string" && typeof bv === "string") {
        return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return sortDir === "asc"
        ? Number(av) - Number(bv)
        : Number(bv) - Number(av);
    });
  }, [items, query, sortKey, sortDir, range]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  // 行数变少时（搜索、移出自选）当前页可能越界，渲染时直接夹紧
  const currentPage = Math.min(page, pageCount);
  const paged = rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold">{userName}的自选</h2>
        <button
          type="button"
          onClick={onAddTicker}
          aria-label="添加标的到自选"
          className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden />
          添加标的
        </button>
      </div>

      <p className="rounded-lg border border-outline-variant/60 bg-surface-container-low px-3 py-2 text-xs text-on-surface-variant">
        自选独立于组合权重；加入自选不代表持有或权重分配。
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex overflow-hidden rounded-full border border-outline-variant">
          {(
            [
              ["table", "表格"],
              ["heatmap", "热力图"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => setView(id)}
              className={`px-3 py-1 text-xs font-semibold ${
                view === id
                  ? "bg-primary text-on-primary"
                  : "text-on-surface-variant hover:bg-surface-container"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="text-xs text-on-surface-variant">
          分析口径
          <select
            aria-label="分析口径"
            value={analysis}
            onChange={(e) => setAnalysis(e.target.value)}
            className="ml-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 py-1 text-xs text-on-surface outline-none focus:border-primary"
          >
            <option value="custom">自定义</option>
            <option value="benchmark">对比沪深300</option>
            <option value="industry">对比同行业</option>
          </select>
        </label>
        <label className="text-xs text-on-surface-variant">
          区间
          <select
            aria-label="区间"
            value={range}
            onChange={(e) => setRange(e.target.value as WatchRange)}
            className="ml-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 py-1 text-xs text-on-surface outline-none focus:border-primary"
          >
            {WATCH_RANGES.map((r) => (
              <option key={r} value={r}>
                {WATCH_RANGE_LABELS[r]}
              </option>
            ))}
          </select>
        </label>
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          placeholder="搜索你的自选…"
          aria-label="搜索自选"
          className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-sm outline-none focus:border-primary"
        />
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
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest px-4 py-10 text-center">
          <p className="text-sm font-semibold">
            {items.length === 0 ? "自选还是空的" : "没有匹配的标的"}
          </p>
          <p className="mt-1 text-xs text-on-surface-variant">
            {items.length === 0
              ? "把想长期跟踪的 A 股加进来，之后可以直接打开个股档案。"
              : "换个代码或名称再试。"}
          </p>
          {items.length === 0 && (
            <button
              type="button"
              onClick={onAddTicker}
              className="mt-4 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-on-primary"
            >
              添加标的
            </button>
          )}
        </div>
      ) : view === "heatmap" ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {rows.map((w) => {
            const changePct = w.changePct ?? 0;
            const up = changePct >= 0;
            const strong = Math.abs(changePct) >= 1;
            const tone = up
              ? strong
                ? "bg-primary/85 text-on-primary"
                : "bg-primary/25 text-on-surface"
              : strong
                ? "bg-error/85 text-on-error"
                : "bg-error/25 text-on-surface";
            return (
              <button
                key={w.ticker}
                type="button"
                onClick={() => onOpenCompany(w.ticker)}
                className={`rounded-lg p-3 text-left ${tone}`}
              >
                <span className="block text-xs font-semibold">{w.name}</span>
                <span className="block font-mono text-[11px]">{w.ticker}</span>
                <span className="mt-1 block font-mono text-sm font-semibold">
                  {formatPct(changePct)}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-outline-variant bg-surface-container-lowest">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-outline-variant/60 text-[11px] uppercase tracking-wide text-on-surface-variant">
                  {COLUMNS.map((col) => (
                    <th
                      key={col.key}
                      className={`px-4 py-2.5 font-semibold ${
                        col.align === "right" ? "text-right" : ""
                      }`}
                    >
                      <span
                        className={`inline-flex items-center gap-1 ${
                          col.align === "right" ? "justify-end" : ""
                        }`}
                      >
                        {col.label}
                        <ColumnInfo label={col.label} info={col.info} />
                        <button
                          type="button"
                          aria-label={`${col.label} 升序`}
                          onClick={() => {
                            setSortKey(col.key);
                            setSortDir("asc");
                          }}
                          className={`hover:text-primary ${
                            sortKey === col.key && sortDir === "asc"
                              ? "text-primary"
                              : ""
                          }`}
                        >
                          <ArrowUp className="h-3 w-3" aria-hidden />
                        </button>
                        <button
                          type="button"
                          aria-label={`${col.label} 降序`}
                          onClick={() => {
                            setSortKey(col.key);
                            setSortDir("desc");
                          }}
                          className={`hover:text-primary ${
                            sortKey === col.key && sortDir === "desc"
                              ? "text-primary"
                              : ""
                          }`}
                        >
                          <ArrowDown className="h-3 w-3" aria-hidden />
                        </button>
                      </span>
                    </th>
                  ))}
                  <th className="px-4 py-2.5 text-right font-semibold">操作</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((w) => {
                  const meta = WATCH_META[w.ticker];
                  const wPrice = w.price ?? 0;
                  const wChangePct = w.changePct ?? 0;
                  const up = wChangePct >= 0;
                  const changeValue = (wPrice * wChangePct) / 100;
                  const rangeReturn = meta?.returns[range];
                  return (
                    <tr
                      key={w.ticker}
                      className="border-b border-outline-variant/40 hover:bg-surface-container-low"
                    >
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <span
                            aria-hidden
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-container text-[11px] font-semibold text-on-surface-variant"
                          >
                            {w.name.slice(0, 1)}
                          </span>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-xs font-semibold text-primary">
                                {w.ticker}
                              </span>
                              {ownedTickers.has(w.ticker) && (
                                <span className="rounded-full bg-primary-fixed px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                                  持有
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => onOpenCompany(w.ticker)}
                              aria-label={`打开 ${w.name} 个股档案`}
                              className="text-sm hover:text-primary hover:underline"
                            >
                              {w.name}
                            </button>
                            <span className="ml-1.5 text-[10px] text-on-surface-variant">
                              {hasCompanyProfile(w.ticker)
                                ? "有研究档案"
                                : "档案待补充"}
                            </span>
                            <span className="block text-[11px] text-on-surface-variant">
                              {securityMeta(w.ticker).industry}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-xs">
                        {wPrice > 0 ? (
                          `${wPrice.toFixed(2)} 元`
                        ) : (
                          <span className="font-sans text-on-surface-variant">
                            {NO_QUOTE}
                          </span>
                        )}
                      </td>
                      <td
                        className={`px-4 py-2.5 text-right font-mono text-xs ${
                          up ? "text-primary" : "text-error"
                        }`}
                      >
                        <span className="inline-flex items-center gap-1">
                          {up ? (
                            <TrendingUp className="h-3 w-3" aria-hidden />
                          ) : (
                            <TrendingDown className="h-3 w-3" aria-hidden />
                          )}
                          {changeValue >= 0 ? "+" : ""}
                          {changeValue.toFixed(2)} 元
                        </span>
                        <span className="block">({formatPct(wChangePct)})</span>
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-xs">
                        {meta ? (
                          <>
                            {formatVolume(meta.volume)}
                            <span className="block text-[11px] text-on-surface-variant">
                              {meta.volumeRatio.toFixed(2)}× 日均量
                            </span>
                          </>
                        ) : (
                          <span className="font-sans text-on-surface-variant">
                            暂无数据
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-xs text-on-surface-variant">
                        {meta?.addedAt ?? "今天"}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        {rangeReturn != null ? (
                          <span
                            className={`inline-block rounded px-2 py-0.5 font-mono text-xs font-semibold ${
                              rangeReturn >= 0
                                ? "bg-primary/15 text-primary"
                                : "bg-error/15 text-error"
                            }`}
                          >
                            {formatPct(rangeReturn)}
                          </span>
                        ) : (
                          <span className="text-xs text-on-surface-variant">
                            暂无数据
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <RowMenu
                          label={`${w.name} 行操作`}
                          items={[
                            {
                              label: "交易前研究",
                              onSelect: () => onAsk(w),
                            },
                            {
                              label: "移出自选",
                              onSelect: () => onRemove(w.ticker),
                              danger: true,
                            },
                          ]}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <nav
            aria-label="自选分页"
            className="flex flex-wrap items-center justify-center gap-1 text-xs"
          >
            <button
              type="button"
              onClick={() => setPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="rounded-full px-3 py-1 font-semibold text-on-surface-variant hover:bg-surface-container disabled:opacity-40"
            >
              上一页
            </button>
            {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                aria-current={currentPage === n ? "page" : undefined}
                onClick={() => setPage(n)}
                className={`rounded-full px-2.5 py-1 font-semibold ${
                  currentPage === n
                    ? "bg-primary-fixed text-primary"
                    : "text-on-surface-variant hover:bg-surface-container"
                }`}
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPage(Math.min(pageCount, currentPage + 1))}
              disabled={currentPage === pageCount}
              className="rounded-full px-3 py-1 font-semibold text-on-surface-variant hover:bg-surface-container disabled:opacity-40"
            >
              下一页
            </button>
          </nav>
        </>
      )}
    </div>
  );
}
