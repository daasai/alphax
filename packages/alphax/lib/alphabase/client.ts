/** AlphaX → AlphaBase private HTTP client. Production never falls back in-process. */
import { randomUUID } from "node:crypto";
import {
  ALPHABASE_CONTRACT_VERSION,
  type AlphaBaseCallEnvelope,
  type AlphaBaseCallResult,
  type AlphaBaseErrorCode,
  type AlphaBaseOperation,
} from "@alpha/contracts";
import type { MarketData } from "@alpha/alphabase/domain/contracts";
import type { replayCurrentWeights as ReplayCurrentWeights } from "@alpha/alphabase/analytics/portfolioReplay";
import type { buildCompanyProfileFromMarket as BuildCompanyProfile } from "@alpha/alphabase/company/buildFromMarket";
import type { evaluateConditions as EvaluateConditions } from "@alpha/alphabase/alerts/evaluateConditions";

export class AlphaBaseClientError extends Error {
  constructor(public readonly code: AlphaBaseErrorCode, message: string, public readonly retryable: boolean) {
    super(message);
    this.name = "AlphaBaseClientError";
  }
}

function config() {
  const baseUrl = process.env.ALPHABASE_URL ?? "http://127.0.0.1:4310";
  const serviceToken = process.env.ALPHABASE_SERVICE_TOKEN ?? "";
  if (!serviceToken) throw new AlphaBaseClientError("UNAUTHORIZED", "ALPHABASE_SERVICE_TOKEN is required by AlphaX", false);
  return { baseUrl, serviceToken, timeoutMs: Number(process.env.ALPHABASE_TIMEOUT_MS ?? "5000") };
}

async function call(operation: AlphaBaseOperation, input: unknown): Promise<unknown> {
  const { baseUrl, serviceToken, timeoutMs } = config();
  const requestId = randomUUID();
  const envelope: AlphaBaseCallEnvelope = {
    contractVersion: ALPHABASE_CONTRACT_VERSION,
    requestId,
    caller: "alphax",
    idempotencyKey: requestId,
    dataCutoff: new Date().toISOString().slice(0, 10),
    capability: "financial-read",
    operation,
    input,
  };
  let response: Response;
  try {
    response = await fetch(`${baseUrl}/internal/v1/call`, {
      method: "POST",
      headers: { authorization: `Bearer ${serviceToken}`, "content-type": "application/json" },
      body: JSON.stringify(envelope),
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
      throw new AlphaBaseClientError("TIMEOUT", "AlphaBase request timed out", true);
    }
    throw new AlphaBaseClientError("UNAVAILABLE", "AlphaBase service is unavailable", true);
  }
  const body = await response.json() as AlphaBaseCallResult;
  if (!body.ok) throw new AlphaBaseClientError(body.error.code, body.error.message, body.error.retryable);
  return body.result;
}

export function getMarketData(): MarketData {
  return {
    searchSecurities: (query) => call("market.searchSecurities", { query }) as ReturnType<MarketData["searchSecurities"]>,
    getSnapshot: (query) => call("market.getSnapshot", query) as ReturnType<MarketData["getSnapshot"]>,
    getSeries: (query) => call("market.getSeries", query) as ReturnType<MarketData["getSeries"]>,
    getDisclosures: (query) => call("market.getDisclosures", query) as ReturnType<MarketData["getDisclosures"]>,
    getIndexDaily: (tsCode, period) => call("market.getIndexDaily", { tsCode, period }) as ReturnType<MarketData["getIndexDaily"]>,
    getLatestTradeDate: () => call("market.getLatestTradeDate", {}) as ReturnType<MarketData["getLatestTradeDate"]>,
  };
}

export async function resolveMarketProvider(): Promise<"tushare" | "fixture"> {
  return call("system.getProviderMode", {}) as Promise<"tushare" | "fixture">;
}

export async function percentileRank(values: number[], current: number): Promise<number | null> {
  return call("analytics.percentileRank", { values, current }) as Promise<number | null>;
}

export async function replayCurrentWeights(
  input: Omit<Parameters<typeof ReplayCurrentWeights>[0], "market">,
): Promise<Awaited<ReturnType<typeof ReplayCurrentWeights>>> {
  return call("analytics.portfolioReplay", input) as Promise<Awaited<ReturnType<typeof ReplayCurrentWeights>>>;
}

export async function buildCompanyProfileFromMarket(
  code: string,
): Promise<Awaited<ReturnType<typeof BuildCompanyProfile>>> {
  return call("company.buildProfile", { code }) as Promise<Awaited<ReturnType<typeof BuildCompanyProfile>>>;
}

export async function evaluateConditions(
  ...input: Parameters<typeof EvaluateConditions>
): Promise<ReturnType<typeof EvaluateConditions>> {
  return call("alerts.evaluate", input) as Promise<ReturnType<typeof EvaluateConditions>>;
}


export {
  yearsAgoYmd,
  yyyymmdd,
} from "@alpha/alphabase/client";

export type { EtfComparisonRequest, EtfComparisonResult, EtfRef } from "@alpha/alphabase/client";
export {
  compareEtfSeries,
  getFixtureBenchmark,
  getFixtureEtfInput,
  listFixtureEtfs,
} from "@alpha/alphabase/client";
