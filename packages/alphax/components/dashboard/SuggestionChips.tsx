"use client";

import { useMemo } from "react";
import { GlobalAskBar } from "@/components/shell/GlobalAskBar";
import { SUGGESTION_CHIPS } from "@/lib/uiConstants";
import { useAppStore } from "@/lib/store";

const GENERIC_FALLBACK = [
  "通信设备里市盈率低于40的股票",
  "引导我 · 好股票",
  "A股市场今天表现如何？",
  "沪深300最近走势",
  "低估值高分红的银行股",
];

export function SuggestionChips() {
  const portfolios = useAppStore((s) => s.portfolios);
  const watchlist = useAppStore((s) => s.watchlist);

  const suggestions = useMemo(() => {
    const holdingNames: string[] = [];

    portfolios.forEach((p) => {
      p.holdings.slice(0, 2).forEach((h) => holdingNames.push(h.name));
    });
    watchlist.slice(0, 2).forEach((w) => holdingNames.push(w.name));

    if (holdingNames.length === 0) {
      return SUGGESTION_CHIPS.length > 0 ? SUGGESTION_CHIPS : GENERIC_FALLBACK;
    }

    const grounded: string[] = [];
    holdingNames.forEach((name) => {
      grounded.push(`${name}最近有哪些重要公告？`);
      grounded.push(`${name}估值历史分位`);
    });

    const generic = [
      "我的组合当前权重历史回放",
      "组合相对沪深300的贡献拆解",
      "引导我 · 好股票",
    ];

    return [...grounded, ...generic].slice(0, 5);
  }, [portfolios, watchlist]);

  return <GlobalAskBar suggestions={suggestions} inheritContext={false} />;
}
