import type { MarketData } from "@/lib/domain/contracts";
import { createFixtureMarketData } from "@/lib/market/fixtureAdapter";
import { createTushareMarketData } from "@/lib/market/tushareAdapter";

export function getMarketData(): MarketData {
  const provider = process.env.MARKET_DATA_PROVIDER ?? "fixture";
  if (provider === "tushare") {
    const token = process.env.TUSHARE_TOKEN;
    if (!token) {
      console.warn("[market] TUSHARE_TOKEN missing; falling back to fixture");
      return createFixtureMarketData();
    }
    return createTushareMarketData(token);
  }
  return createFixtureMarketData();
}

export { createFixtureMarketData, createTushareMarketData };
