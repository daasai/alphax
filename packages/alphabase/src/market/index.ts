import type { MarketData } from "../domain/contracts";
import { createFixtureMarketData } from "../market/fixtureAdapter";
import { resolveMarketProvider } from "../market/provider";
import { createTushareMarketData } from "../market/tushareAdapter";
import { loadTushareGatewayConfigFromEnv } from "../tushare/config";

export function getMarketData(): MarketData {
  const provider = resolveMarketProvider();
  if (provider === "fixture") {
    return createFixtureMarketData();
  }
  return createTushareMarketData(loadTushareGatewayConfigFromEnv());
}

export { createFixtureMarketData } from "../market/fixtureAdapter";
export { createTushareMarketData, probeTushareApis } from "../market/tushareAdapter";
export { resolveMarketProvider, isTestMarketProvider } from "../market/provider";
