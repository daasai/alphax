export type MarketProviderId = "tushare" | "fixture";

/** Live must be explicit tushare. fixture/test is CI and local test doubles only. */
export function resolveMarketProvider(): MarketProviderId {
  const raw = process.env.MARKET_DATA_PROVIDER?.trim();
  if (raw === "tushare") return "tushare";
  if (raw === "fixture" || raw === "test") return "fixture";
  throw new Error(
    `MARKET_DATA_PROVIDER must be "tushare" (live) or "fixture" (tests/CI). Got ${
      raw ? JSON.stringify(raw) : "(unset)"
    }.`,
  );
}

export function isTestMarketProvider(provider?: string | null): boolean {
  const value = provider ?? process.env.MARKET_DATA_PROVIDER;
  return value === "fixture" || value === "test";
}
