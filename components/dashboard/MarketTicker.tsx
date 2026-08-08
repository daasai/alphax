"use client";

import { useEffect, useState } from "react";

type IndexCard = {
  id: string;
  label: string;
  value: number;
  changePct: number;
  tradeDate?: string;
};

export function MarketTicker() {
  const [cards, setCards] = useState<IndexCard[]>([]);
  const [asOf, setAsOf] = useState<string | null>(null);
  const [provider, setProvider] = useState<string>("fixture");

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/market/indices")
      .then((r) => r.json())
      .then((data: { cards: IndexCard[]; asOf: string; provider: string }) => {
        if (cancelled) return;
        setCards(data.cards ?? []);
        setAsOf(data.asOf ?? null);
        setProvider(data.provider ?? "fixture");
      })
      .catch(() => {
        if (!cancelled) setCards([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (cards.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-outline-variant px-4 py-6 text-sm text-on-surface-variant">
        加载指数中…
      </div>
    );
  }

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] text-on-surface-variant">
        <span>
          数据截至 {asOf ?? "—"} · {provider === "tushare" ? "Tushare 实时" : "fixture"}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((m) => {
          const up = m.changePct >= 0;
          return (
            <div
              key={m.id}
              className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3"
            >
              <div className="text-xs text-on-surface-variant">{m.label}</div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span className="font-display text-lg font-semibold">{m.value.toFixed(2)}</span>
                <span className={`text-xs font-semibold ${up ? "text-primary" : "text-error"}`}>
                  {up ? "↑" : "↓"} {Math.abs(m.changePct).toFixed(2)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
