"use client";

import { useCallback, useEffect, useState } from "react";
import { stockNarrativeAsk } from "@/lib/stockNarrative";
import { useAskSubmit } from "@/lib/useAskSubmit";

type IndexCard = {
  id: string;
  label: string;
  value: number | null;
  changePct: number | null;
  tradeDate?: string;
};

export function MarketTicker() {
  const { submit, isAsking } = useAskSubmit();
  const [cards, setCards] = useState<IndexCard[]>([]);
  const [asOf, setAsOf] = useState<string | null>(null);
  const [provider, setProvider] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchIndices = useCallback(() => {
    void fetch("/api/market/indices")
      .then(async (r) => {
        const data = (await r.json()) as {
          cards?: IndexCard[];
          asOf?: string;
          provider?: string;
          error?: string;
        };
        if (!r.ok) throw new Error(data.error ?? `indices ${r.status}`);
        setCards(data.cards ?? []);
        setAsOf(data.asOf ?? null);
        setProvider(data.provider ?? null);
        setError(null);
      })
      .catch((err: unknown) => {
        setCards([]);
        setError(err instanceof Error ? err.message : "指数数据不可用");
      })
      .finally(() => setLoading(false));
  }, []);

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

  if (error) {
    return (
      <div className="rounded-xl border border-error/40 bg-error-container/30 px-4 py-4 text-sm text-on-error-container">
        指数行情加载失败：{error}
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-outline-variant px-4 py-6 text-sm text-on-surface-variant">
        暂无指数数据
      </div>
    );
  }

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] text-on-surface-variant">
        <span data-testid="timestamp">
          数据截至 {asOf ?? "—"} ·{" "}
          {provider === "tushare" ? (
            "Tushare 实时"
          ) : provider === "fixture" ? (
            <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-amber-700 dark:text-amber-300">
              测试数据
            </span>
          ) : (
            provider ?? "来源未知"
          )}
        </span>
      </div>
      <div className="-mx-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6 md:overflow-visible">
        <div className="grid min-w-[280px] grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((m) => {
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
