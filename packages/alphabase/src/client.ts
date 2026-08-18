/** Typed AlphaBase API — used by AlphaX Agent and MCP server. */
export { getMarketData, createFixtureMarketData, createTushareMarketData, resolveMarketProvider, isTestMarketProvider } from "./market/index";
export { buildCompanyProfileFromMarket } from "./company/buildFromMarket";
export { evaluateConditions } from "./alerts/evaluateConditions";
export { contribution, percentileRank, qfqClose, seriesReturn } from "./analytics/returns";
export { replayCurrentWeights } from "./analytics/portfolioReplay";
export type { HoldingInput } from "./analytics/portfolioReplay";
export { yearsAgoYmd, yyyymmdd } from "./utils/dates";
export { sha256, stableStringify } from "./utils/hash";
export { compareEtfSeries } from "./analytics/etfComparison";
export { getFixtureBenchmark, getFixtureEtfInput, listFixtureEtfs } from "./market/etfFixture";
export type { EtfSeriesInput } from "./analytics/etfComparison";
export type { EtfComparisonRequest, EtfComparisonResult, EtfRef } from "./domain/types";
