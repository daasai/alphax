"use client";

import { useCallback, useEffect, useState } from "react";

export interface LiveQuote {
  tsCode: string;
  name: string;
  price: number;
  changePct: number;
  asOf?: string;
}

export function useLiveQuotes(tsCodes: string[]) {
  const [quotes, setQuotes] = useState<LiveQuote[]>([]);
  const [loading, setLoading] = useState(false);

  const key = tsCodes
    .filter(Boolean)
    .map((c) => c.toUpperCase())
    .sort()
    .join(",");

  const refresh = useCallback((): Promise<void> => {
    if (!key) {
      setQuotes([]);
      return Promise.resolve();
    }
    setLoading(true);
    return fetch(`/api/market/quote?codes=${encodeURIComponent(key)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: { quotes: LiveQuote[] }) => setQuotes(data.quotes ?? []))
      .catch(() => setQuotes([]))
      .finally(() => setLoading(false));
  }, [key]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { quotes, loading, refresh };
}
