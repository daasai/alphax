"use client";

import Link from "next/link";
import { Compass } from "lucide-react";
import { useMemo, useState } from "react";
import { useAppStore } from "@/lib/store";
import { EMPTY_HOLDINGS } from "@/lib/constants/empty";
import { useLiveQuotes } from "@/lib/hooks/useLiveQuotes";

export function HoldingsHeatmap() {
  const [tab, setTab] = useState<"holdings" | "watchlist">("holdings");
  const portfolio = useAppStore((s) => s.getActivePortfolio());
  const watchlist = useAppStore((s) => s.watchlist);

  const quoteCodes = useMemo(() => {
    const codes = new Set<string>();
    (portfolio?.holdings ?? []).forEach((h) => codes.add(h.tsCode));
    watchlist.forEach((w) => {
      const code = w.ticker || w.tsCode;
      if (code) codes.add(code);
    });
    return [...codes];
  }, [portfolio?.holdings, watchlist]);

  const { quotes } = useLiveQuotes(quoteCodes);
  const quoteByCode = useMemo(() => {
    const map = new Map(quotes.map((q) => [q.tsCode, q]));
    return map;
  }, [quotes]);

  const holdings = useMemo(
    () =>
      (portfolio?.holdings ?? EMPTY_HOLDINGS).map((h) => ({
        ticker: h.tsCode,
        name: h.name,
        weight: h.weight ?? 0,
        changePct: quoteByCode.get(h.tsCode)?.changePct ?? 0,
        hasQuote: quoteByCode.has(h.tsCode),
      })),
    [portfolio?.holdings, quoteByCode],
  );

  return (
    <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
      <div className="mb-3 flex gap-4 border-b border-outline-variant/60">
        {(
          [
            ["holdings", "模拟持仓"],
            ["watchlist", "观察列表"],
          ] as const
        ).map(([t, label]) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`min-h-11 pb-2 text-xs font-semibold uppercase tracking-wide ${
              tab === t
                ? "border-b-2 border-primary text-primary"
                : "text-on-surface-variant"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "holdings" ? (
        holdings.length === 0 ? (
          <div className="flex h-48 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-outline-variant px-4 text-center">
            <p className="text-sm text-on-surface-variant">模拟持仓为空，热力图区域保留。</p>
            <Link
              href="/search"
              className="inline-flex items-center gap-2 rounded-lg border border-outline-variant px-3 py-2 text-xs font-semibold hover:border-primary/40"
            >
              <Compass className="h-3.5 w-3.5" />
              引导我 · 澄清研究目标
            </Link>
          </div>
        ) : (
          <>
            <div className="grid h-48 grid-cols-6 grid-rows-3 gap-1.5">
              {holdings.map((h) => {
                const up = h.changePct >= 0;
                const span =
                  h.weight >= 18 ? "col-span-2 row-span-2" : h.weight >= 12 ? "col-span-2" : "";
                const tone = !h.hasQuote
                  ? "bg-surface-container-low text-on-surface-variant"
                  : up
                    ? "bg-primary-fixed text-primary"
                    : "bg-error-container text-on-error-container";
                return (
                  <div
                    key={h.ticker}
                    title={
                      h.hasQuote
                        ? `${h.name} · 权重 ${h.weight}% · ${up ? "涨" : "跌"} ${Math.abs(h.changePct).toFixed(2)}%`
                        : `${h.name} · 权重 ${h.weight}% · 暂无行情`
                    }
                    className={`flex min-h-11 min-w-11 flex-col items-center justify-center rounded-lg px-1 text-center ${span} ${tone}`}
                  >
                    <div className="text-[10px] font-bold leading-tight">{h.name.slice(0, 4)}</div>
                    <div className="text-[10px] font-semibold">
                      {h.hasQuote
                        ? `${up ? "▲" : "▼"}${Math.abs(h.changePct).toFixed(2)}%`
                        : "—"}
                    </div>
                    <div className="text-[9px] opacity-80">{h.weight}%</div>
                  </div>
                );
              })}
            </div>
            <p className="mt-2 text-[11px] italic text-on-surface-variant">
              块面积按研究权重；颜色表示涨跌方向，并辅以 ▲/▼ 非色觉提示。
            </p>
          </>
        )
      ) : watchlist.length === 0 ? (
        <p className="py-10 text-center text-sm text-on-surface-variant">
          观察列表为空。请到「投资 → 观察列表」添加，或通过提问栏附带观察标的。
        </p>
      ) : (
        <p className="py-10 text-center text-sm text-on-surface-variant">
          完整列表请到「投资 → 观察列表」（{watchlist.length} 只），或通过提问栏附带观察标的。
        </p>
      )}
    </div>
  );
}
