"use client";

import { useMemo, useState } from "react";
import { Wallet } from "lucide-react";
import { RESEARCH_SIMULATION_LABEL } from "@/lib/uiConstants";
import { RowMenu } from "./RowMenu";
import {
  type PortfolioSummary,
  formatCny,
  formatPct,
  formatSignedCny,
  relativeTime,
} from "./model";

type SortKey = "value" | "name" | "status";

/**
 * 组合账户列表 —— 转录 §6 Accounts 列表的本地化。
 * Magnifi 这里是券商账户；本产品没有券商连接，行主体是手工维护的研究组合，
 * `Linked` 绿 pill 相应换成「手工维护」。
 */
export function AccountsList({
  summaries,
  activeId,
  loading,
  onSelect,
  onAsk,
  onDelete,
  onCreate,
}: {
  summaries: PortfolioSummary[];
  activeId: string;
  loading?: boolean;
  onSelect: (id: string) => void;
  onAsk: (summary: PortfolioSummary) => void;
  onDelete?: (id: string) => void;
  onCreate?: () => void;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("value");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const sorted = useMemo(() => {
    return [...summaries].sort((a, b) => {
      if (sortKey === "name") {
        return sortDir === "asc"
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name);
      }
      if (sortKey === "status") {
        return sortDir === "asc"
          ? a.missingQuotes - b.missingQuotes
          : b.missingQuotes - a.missingQuotes;
      }
      return sortDir === "asc" ? a.value - b.value : b.value - a.value;
    });
  }, [summaries, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  if (loading) {
    return (
      <div className="space-y-2" aria-busy="true">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="h-20 animate-pulse rounded-xl border border-outline-variant bg-surface-container"
          />
        ))}
      </div>
    );
  }

  if (summaries.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest px-4 py-10 text-center">
        <p className="text-sm font-semibold">还没有研究组合</p>
        <p className="mt-1 text-xs text-on-surface-variant">
          {RESEARCH_SIMULATION_LABEL}
        </p>
        {onCreate && (
          <button
            type="button"
            onClick={onCreate}
            className="mt-4 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-on-primary"
          >
            创建研究组合
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-on-surface-variant">
          {summaries.length} 个研究组合
        </span>
        <div className="flex items-center gap-1 text-[11px] text-on-surface-variant">
          <span>排序</span>
          {(
            [
              ["value", "市值"],
              ["name", "名称"],
              ["status", "状态"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => toggleSort(key)}
              className={`rounded-full px-2 py-0.5 font-semibold ${
                sortKey === key
                  ? "bg-primary-fixed text-primary"
                  : "hover:bg-surface-container"
              }`}
            >
              {label}
              {sortKey === key ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
            </button>
          ))}
        </div>
      </div>

      <ul className="space-y-2">
        {sorted.map((s) => {
          const up = s.dayChangeValue >= 0;
          return (
            <li
              key={s.id}
              className={`rounded-xl border bg-surface-container-lowest px-4 py-3 ${
                s.id === activeId ? "border-primary/40" : "border-outline-variant"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-container text-on-surface-variant">
                    <Wallet className="h-4 w-4" aria-hidden />
                  </span>
                  <div>
                    <button
                      type="button"
                      onClick={() => onSelect(s.id)}
                      className="text-sm font-semibold hover:text-primary"
                    >
                      {s.name}
                    </button>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-on-surface-variant">
                      <span className="rounded-full bg-primary-fixed px-2 py-0.5 font-semibold text-primary">
                        手工维护
                      </span>
                      <span>{s.holdingCount} 个标的</span>
                      {s.missingQuotes > 0 && (
                        <span className="text-j-warn">
                          {s.missingQuotes} 个暂无行情
                        </span>
                      )}
                      <span>更新于 {relativeTime(s.updatedAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="font-mono text-sm">{formatCny(s.value)}</div>
                    <div
                      className={`font-mono text-[11px] ${
                        up ? "text-primary" : "text-error"
                      }`}
                    >
                      {formatSignedCny(s.dayChangeValue)} ({formatPct(s.dayChangePct)})
                    </div>
                  </div>
                  <RowMenu
                    label={`${s.name} 行操作`}
                    items={[
                      { label: "设为当前组合", onSelect: () => onSelect(s.id) },
                      { label: "用对话研究", onSelect: () => onAsk(s) },
                      ...(onDelete
                        ? [
                            {
                              label: "删除组合",
                              onSelect: () => onDelete(s.id),
                              danger: true,
                            },
                          ]
                        : []),
                    ]}
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
