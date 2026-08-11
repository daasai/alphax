"use client";

import { useEffect, useState } from "react";
import type { SecurityMeta } from "@/components/investments/model";

export function useSecuritySearch(query: string, debounceMs = 300) {
  const [results, setResults] = useState<SecurityMeta[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResults([]);
      return;
    }

    const timer = window.setTimeout(() => {
      setLoading(true);
      void fetch(`/api/market/securities?q=${encodeURIComponent(q)}`)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((data: { results: Array<{ tsCode: string; name: string; industry?: string }> }) => {
          setResults(
            (data.results ?? []).map((r) => ({
              tsCode: r.tsCode,
              name: r.name,
              industry: r.industry ?? "其他",
              board: boardOf(r.tsCode),
            })),
          );
        })
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, debounceMs);

    return () => window.clearTimeout(timer);
  }, [query, debounceMs]);

  return { results, loading };
}

function boardOf(tsCode: string): string {
  const code = tsCode.split(".")[0] ?? "";
  if (code.startsWith("688")) return "科创板";
  if (code.startsWith("300") || code.startsWith("301")) return "创业板";
  if (code.startsWith("60")) return "沪市主板";
  if (code.startsWith("8") || code.startsWith("4") || code.startsWith("92")) return "北交所";
  return "深市主板";
}
