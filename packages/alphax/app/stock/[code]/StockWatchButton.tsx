"use client";

import { useAppStore } from "@/lib/store";

export function StockWatchButton({ tsCode, name }: { tsCode: string; name: string }) {
  const toggleWatchlist = useAppStore((s) => s.toggleWatchlist);
  const watchlist = useAppStore((s) => s.watchlist);
  const following = watchlist.some((w) => (w.tsCode ?? w.ticker) === tsCode);

  return (
    <button
      type="button"
      className="rounded-lg bg-primary px-3 py-2 text-sm text-on-primary"
      onClick={() =>
        toggleWatchlist({
          ticker: tsCode,
          name,
          // Omit price/changePct — live quotes hydrate the watchlist UI (F28).
        })
      }
    >
      {following ? "移出自选" : "加入自选"}
    </button>
  );
}
