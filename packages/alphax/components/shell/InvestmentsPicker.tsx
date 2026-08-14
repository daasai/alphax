"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAppStore } from "@/lib/store";
import type { InvestmentContextChip } from "@/lib/types";
import { chipKindLabel } from "@/lib/askContext";

type Tab = "portfolio" | "holding" | "watchlist";

export function InvestmentsPicker({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<Tab>("portfolio");
  const ref = useRef<HTMLDivElement>(null);

  const portfolios = useAppStore((s) => s.portfolios);
  const activePortfolioId = useAppStore((s) => s.activePortfolioId);
  const watchlist = useAppStore((s) => s.watchlist);
  const selected = useAppStore((s) => s.draftContextChips);
  const toggleContextChip = useAppStore((s) => s.toggleContextChip);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [onClose]);

  const portfolioRows = useMemo(
    () =>
      portfolios.map((p) => ({
        chip: {
          id: `portfolio-${p.id}`,
          kind: "portfolio" as const,
          label: p.name,
          portfolioId: p.id,
        },
        count: p.holdings.length,
      })),
    [portfolios],
  );

  const holdingRows = useMemo(() => {
    const active = portfolios.find((p) => p.id === activePortfolioId) ?? portfolios[0];
    return (active?.holdings ?? []).map((h) => ({
      chip: {
        id: `holding-${h.tsCode}`,
        kind: "holding" as const,
        label: `${h.name} · ${h.tsCode}`,
        tsCode: h.tsCode,
        portfolioId: active?.id,
      },
      weight: h.weight,
    }));
  }, [portfolios, activePortfolioId]);

  const watchlistRows = watchlist.map((w) => ({
    chip: {
      id: `watch-${w.ticker}`,
      kind: "watchlist" as const,
      label: `${w.name} · ${w.ticker}`,
      tsCode: w.ticker,
    },
    changePct: w.changePct,
  }));

  const rows =
    tab === "portfolio"
      ? portfolioRows
      : tab === "holding"
        ? holdingRows
        : watchlistRows;

  function isSelected(chip: InvestmentContextChip) {
    return selected.some((c) => c.id === chip.id);
  }

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="投资上下文选择器"
      className="absolute bottom-full left-0 mb-2 w-96 overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05)]"
    >
      <div className="flex items-center justify-between border-b border-outline-variant/60 px-3 py-2">
        <span className="font-display text-sm font-semibold">投资上下文</span>
        <button type="button" onClick={onClose} className="text-xs text-on-surface-variant">
          关闭
        </button>
      </div>
      <div className="flex gap-1 border-b border-outline-variant/60 px-2 py-2">
        {(
          [
            ["portfolio", "研究组合"],
            ["holding", "模拟持仓"],
            ["watchlist", "自选"],
          ] as const
        ).map(([t, label]) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              tab === t
                ? "bg-primary-fixed text-primary"
                : "text-on-surface-variant hover:bg-surface-container-low"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="max-h-56 overflow-y-auto p-2 custom-scrollbar">
        {rows.length === 0 ? (
          <p className="px-2 py-4 text-center text-xs text-on-surface-variant">暂无条目</p>
        ) : (
          rows.map((r) => {
            const chip = r.chip;
            const on = isSelected(chip);
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => toggleContextChip(chip)}
                className={`mb-1 flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm ${
                  on ? "bg-primary-fixed/70" : "hover:bg-surface-container-low"
                }`}
              >
                <span>
                  <span className="text-[10px] uppercase text-on-surface-variant">
                    {chipKindLabel(chip.kind)}
                  </span>
                  <span className="ml-2 font-semibold text-on-surface">{chip.label}</span>
                </span>
                {"changePct" in r ? (
                  <span
                    className={`font-mono text-xs ${
                      (r.changePct as number) >= 0 ? "text-primary" : "text-error"
                    }`}
                  >
                    {(r.changePct as number) >= 0 ? "+" : ""}
                    {(r.changePct as number).toFixed(2)}%
                  </span>
                ) : "weight" in r ? (
                  <span className="font-mono text-xs text-on-surface-variant">
                    {r.weight}%
                  </span>
                ) : (
                  <span className="text-xs text-on-surface-variant">{r.count} 只</span>
                )}
              </button>
            );
          })
        )}
      </div>
      <p className="border-t border-outline-variant/60 px-3 py-2 text-[11px] text-on-surface-variant">
        多选后会在提问栏显示可移除的研究上下文芯片（模拟数据，非券商持仓）。
      </p>
    </div>
  );
}
