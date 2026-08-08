"use client";

import { useAppStore } from "@/lib/store";

export function StockWatchButton({ tsCode, name }: { tsCode: string; name: string }) {
  const toggleWatchlist = useAppStore((s) => s.toggleWatchlist);
  return (
    <button
      type="button"
      className="rounded-lg bg-primary px-3 py-2 text-sm text-on-primary"
      onClick={() =>
        toggleWatchlist({
          ticker: tsCode,
          name,
          changePct: 0,
          price: 0,
        })
      }
    >
      加入自选
    </button>
  );
}
