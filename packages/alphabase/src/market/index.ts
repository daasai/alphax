import type { MarketData } from "../domain/contracts";
import { createFixtureMarketData } from "../market/fixtureAdapter";
import { resolveMarketProvider } from "../market/provider";
import { createTushareMarketData } from "../market/tushareAdapter";

export function getMarketData(): MarketData {
  const provider = resolveMarketProvider();
  if (provider === "fixture") {
    return createFixtureMarketData();
  }
  const token = process.env.TUSHARE_TOKEN;
  if (!token) {
    throw new Error("TUSHARE_TOKEN is required when MARKET_DATA_PROVIDER=tushare");
  }
  return createTushareMarketData(token);
}

export { createFixtureMarketData, createTushareMarketData };
export { resolveMarketProvider, isTestMarketProvider } from "../market/provider";
