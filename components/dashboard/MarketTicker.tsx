"use client";

import { useCallback, useEffect, useState } from "react";
import { stockNarrativeAsk } from "@/lib/stockNarrative";
import { useAskSubmit } from "@/lib/useAskSubmit";

type IndexCard = {
  id: string;
  label: string;
  value: number;
  changePct: number;
  tradeDate?: string;
};

const FALLBACK_LABELS = ["上证指数", "深证成指", "创业板指", "沪深300"];

export function MarketTicker() {
  const { submit, isAsking } = useAskSubmit();
  const [cards, setCards] = useState<IndexCard[]>([]);
  const [asOf, setAsOf] = useState<string | null>(null);
  const [provider, setProvider] = useState<string>("fixture");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchIndices = useCallback(() => {
    void fetch("/api/market/indices")
      .then((r) => {
        if (!r.ok) throw new Error("fetch failed");
        return r.json();
      })
      .then((data: { cards: IndexCard[]; asOf: string; provider: string }) => {
        setCards(data.cards ?? []);
        setAsOf(data.asOf ?? null);
        setProvider(data.provider ?? "fixture");
      })
      .catch(() => {
        setCards([]);
        setError(true);
      })
      .finally(() => setLoading(false));
  }, []);

  // loading/error 的初值已是 true/false，首次加载无需在 effect 里同步 setState
  useEffect(() => {
    fetchIndices();
  }, [fetchIndices]);

  if (loading) {
    return (
      <div>
        <div className="mb-2 h-3 w-40 animate-pulse rounded-full bg-surface-container-low" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-[72px] animate-pulse rounded-full bg-surface-container-low"
            />
          ))}
        </div>
      </div>
    );
  }

  const displayCards = error
    ? FALLBACK_LABELS.map((label, i) => ({
        id: `fallback-${i}`,
        label,
        value: null as number | null,
        changePct: null as number | null,
      }))
    : cards.map((m) => ({ ...m, value: m.value as number | null, changePct: m.changePct as number | null }));

  if (!error && cards.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-outline-variant px-4 py-6 text-sm text-on-surface-variant">
        暂无指数数据
      </div>
    );
  }

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] text-on-surface-variant">
        <span>
          数据截至 {error ? "—" : (asOf ?? "—")} ·{" "}
          {provider === "tushare" ? (
            "Tushare 实时"
          ) : (
            <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-amber-700 dark:text-amber-300">
              样本数据
            </span>
          )}
        </span>
      </div>
      <div className="-mx-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6 md:overflow-visible">
        <div className="grid min-w-[280px] grid-cols-2 gap-3 lg:grid-cols-4">
        {displayCards.map((m) => {
          const up = m.changePct !== null && m.changePct >= 0;
          const ask = stockNarrativeAsk(m.label, "today");
          return (
            <button
              key={m.id}
              type="button"
              disabled={isAsking}
              onClick={() => void submit(ask)}
              aria-label={`发起提问：${ask}`}
              className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-left transition-colors hover:border-primary/40 hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-60"
            >
              <div className="text-xs text-on-surface-variant">{m.label}</div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span className="font-display text-lg font-semibold">
                  {m.value !== null ? m.value.toFixed(2) : "—"}
                </span>
                <span
                  className={`text-xs font-semibold ${
                    m.changePct === null ? "text-on-surface-variant" : up ? "text-primary" : "text-error"
                  }`}
                >
                  {m.changePct !== null ? (
                    <>
                      {up ? "↑" : "↓"} {Math.abs(m.changePct).toFixed(2)}%
                    </>
                  ) : (
                    "—"
                  )}
                </span>
              </div>
            </button>
          );
        })}
        </div>
      </div>
    </div>
  );
}
