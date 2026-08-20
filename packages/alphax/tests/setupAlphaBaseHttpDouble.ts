import { beforeAll } from "vitest";
import { createFixtureMarketData } from "@alpha/alphabase/market/fixtureAdapter";
import { percentileRank } from "@alpha/alphabase/analytics/returns";
import { replayCurrentWeights } from "@alpha/alphabase/analytics/portfolioReplay";
import { buildCompanyProfileFromMarket } from "@alpha/alphabase/company/buildFromMarket";
import { evaluateConditions } from "@alpha/alphabase/alerts/evaluateConditions";
import { isAlphaBaseCallEnvelope, type AlphaBaseCallEnvelope } from "@alpha/contracts";

const nativeFetch = globalThis.fetch;
const market = createFixtureMarketData();

async function execute(call: AlphaBaseCallEnvelope) {
  switch (call.operation) {
    case "market.searchSecurities": return market.searchSecurities(String((call.input as { query?: unknown }).query ?? ""));
    case "market.getSnapshot": return market.getSnapshot(call.input as Parameters<typeof market.getSnapshot>[0]);
    case "market.getSeries": return market.getSeries(call.input as Parameters<typeof market.getSeries>[0]);
    case "market.getDisclosures": return market.getDisclosures(call.input as Parameters<typeof market.getDisclosures>[0]);
    case "market.getIndexDaily": {
      const input = call.input as { tsCode: string; period: Parameters<typeof market.getIndexDaily>[1] };
      return market.getIndexDaily(input.tsCode, input.period);
    }
    case "market.getLatestTradeDate": return market.getLatestTradeDate();
    case "analytics.percentileRank": {
      const input = call.input as { values: number[]; current: number };
      return percentileRank(input.values, input.current);
    }
    case "analytics.portfolioReplay": {
      const input = call.input as Omit<Parameters<typeof replayCurrentWeights>[0], "market">;
      return replayCurrentWeights({ ...input, market });
    }
    case "company.buildProfile": return buildCompanyProfileFromMarket(String((call.input as { code?: unknown }).code ?? ""), market);
    case "alerts.evaluate": return evaluateConditions(...(call.input as Parameters<typeof evaluateConditions>));
  }
}

beforeAll(() => {
  process.env.ALPHABASE_URL = "http://alphabase.test";
  process.env.ALPHABASE_SERVICE_TOKEN = "explicit-test-double-token";
  globalThis.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (url !== "http://alphabase.test/internal/v1/call") return nativeFetch(input, init);
    const call = JSON.parse(String(init?.body ?? "null")) as unknown;
    if (!isAlphaBaseCallEnvelope(call)) return new Response(JSON.stringify({ ok: false, error: { code: "INVALID_REQUEST", message: "invalid test call", retryable: false } }), { status: 400 });
    return new Response(JSON.stringify({ ok: true, requestId: call.requestId, result: await execute(call) }), { status: 200, headers: { "content-type": "application/json" } });
  };
});
