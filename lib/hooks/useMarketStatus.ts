"use client";

import { useCallback, useEffect, useState } from "react";

export interface MarketStatus {
  asOf: string;
  status: "open" | "closed";
  label: string;
  provider: string;
  _source?: string;
}

const DEFAULT: MarketStatus = {
  asOf: "—",
  status: "closed",
  label: "已收盘",
  provider: "fixture",
};

export function useMarketStatus() {
  const [data, setData] = useState<MarketStatus>(DEFAULT);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    setLoading(true);
    void fetch("/api/market/status")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { asOf: string; status: "open" | "closed"; provider: string; _source?: string }) => {
        setData({
          asOf: d.asOf,
          status: d.status,
          label: d.status === "open" ? "交易中" : "已收盘",
          provider: d.provider,
          _source: d._source ?? d.provider,
        });
      })
      .catch(() => setData(DEFAULT))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { ...data, loading, refresh };
}
