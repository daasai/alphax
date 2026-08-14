/**
 * AlphaX → AlphaBase client.
 * Mirrors MCP tools for in-process use; external agents use `npm run mcp -w @alpha/alphabase`.
 */
export {
  buildCompanyProfileFromMarket,
  evaluateConditions,
  getMarketData,
  replayCurrentWeights,
  resolveMarketProvider,
  yearsAgoYmd,
  yyyymmdd,
} from "@alpha/alphabase/client";

export { getStockSeries } from "@alpha/alphabase/services/stockSeries";
