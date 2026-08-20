import { createHash, timingSafeEqual } from "node:crypto";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import {
  ALPHABASE_CONTRACT_VERSION,
  isAlphaBaseCallEnvelope,
  type AlphaBaseCallEnvelope,
  type AlphaBaseCallResult,
} from "@alpha/contracts";
import type { MarketData } from "../domain/contracts";
import { getMarketData, resolveMarketProvider } from "../market/index";
import { percentileRank } from "../analytics/returns";
import { replayCurrentWeights } from "../analytics/portfolioReplay";
import { buildCompanyProfileFromMarket } from "../company/buildFromMarket";
import { evaluateConditions } from "../alerts/evaluateConditions";

export interface AlphaBaseServerOptions {
  serviceToken: string;
  marketData?: MarketData;
  audit?: (event: Record<string, unknown>) => void;
}

function send(response: ServerResponse, status: number, body: unknown): void {
  response.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  response.end(JSON.stringify(body));
}

function authorized(request: IncomingMessage, expected: string): boolean {
  const actual = request.headers.authorization?.replace(/^Bearer /, "") ?? "";
  const a = Buffer.from(actual);
  const b = Buffer.from(expected);
  return a.length === b.length && a.length > 0 && timingSafeEqual(a, b);
}

async function readJson(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    const buffer = Buffer.from(chunk);
    size += buffer.length;
    if (size > 1_000_000) throw new Error("request body too large");
    chunks.push(buffer);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

async function execute(market: MarketData, call: AlphaBaseCallEnvelope): Promise<unknown> {
  switch (call.operation) {
    case "system.getProviderMode":
      return resolveMarketProvider();
    case "market.searchSecurities":
      return market.searchSecurities(String((call.input as { query?: unknown })?.query ?? ""));
    case "market.getSnapshot":
      return market.getSnapshot(call.input as Parameters<MarketData["getSnapshot"]>[0]);
    case "market.getSeries":
      return market.getSeries(call.input as Parameters<MarketData["getSeries"]>[0]);
    case "market.getDisclosures":
      return market.getDisclosures(call.input as Parameters<MarketData["getDisclosures"]>[0]);
    case "market.getIndexDaily": {
      const input = call.input as { tsCode: string; period: Parameters<MarketData["getIndexDaily"]>[1] };
      return market.getIndexDaily(input.tsCode, input.period);
    }
    case "market.getLatestTradeDate":
      return market.getLatestTradeDate();
    case "analytics.percentileRank": {
      const input = call.input as { values: number[]; current: number };
      return percentileRank(input.values, input.current);
    }
    case "analytics.portfolioReplay": {
      const input = call.input as Omit<Parameters<typeof replayCurrentWeights>[0], "market">;
      return replayCurrentWeights({ ...input, market });
    }
    case "company.buildProfile":
      return buildCompanyProfileFromMarket(String((call.input as { code?: unknown }).code ?? ""), market);
    case "alerts.evaluate": {
      const input = call.input as Parameters<typeof evaluateConditions>;
      return evaluateConditions(...input);
    }
  }
}

export function createAlphaBaseServer(options: AlphaBaseServerOptions) {
  if (!options.serviceToken) throw new Error("ALPHABASE_SERVICE_TOKEN is required");
  const market = options.marketData ?? getMarketData();
  const audit = options.audit ?? ((event) => console.info(JSON.stringify({ scope: "alphabase-audit", ...event })));
  const idempotency = new Map<string, { hash: string; result: AlphaBaseCallResult }>();

  return createServer(async (request, response) => {
    if (request.method === "GET" && request.url === "/internal/v1/health/live") return send(response, 200, { status: "live" });
    if (request.method === "GET" && request.url === "/internal/v1/health/ready") return send(response, 200, { status: "ready", contractVersion: ALPHABASE_CONTRACT_VERSION });
    if (request.method !== "POST" || request.url !== "/internal/v1/call") return send(response, 404, { error: "not_found" });
    if (!authorized(request, options.serviceToken)) return send(response, 401, { ok: false, error: { code: "UNAUTHORIZED", message: "service identity rejected", retryable: false } });

    let raw: unknown;
    try {
      raw = await readJson(request);
    } catch {
      return send(response, 400, { ok: false, error: { code: "INVALID_REQUEST", message: "invalid JSON request", retryable: false } });
    }
    if (!isAlphaBaseCallEnvelope(raw)) {
      const mismatch = (raw as { contractVersion?: unknown })?.contractVersion !== ALPHABASE_CONTRACT_VERSION;
      return send(response, mismatch ? 426 : 400, { ok: false, error: { code: mismatch ? "CONTRACT_MISMATCH" : "INVALID_REQUEST", message: "invalid AlphaBase call envelope", retryable: false } });
    }

    const hash = createHash("sha256").update(JSON.stringify(raw)).digest("hex");
    const prior = idempotency.get(raw.idempotencyKey);
    if (prior && prior.hash !== hash) return send(response, 409, { ok: false, requestId: raw.requestId, error: { code: "IDEMPOTENCY_CONFLICT", message: "idempotency key reused with different input", retryable: false } });
    if (prior) return send(response, 200, prior.result);

    const startedAt = Date.now();
    let result: AlphaBaseCallResult;
    try {
      result = { ok: true, requestId: raw.requestId, result: await execute(market, raw) };
    } catch (error) {
      result = { ok: false, requestId: raw.requestId, error: { code: "UPSTREAM_FAILURE", message: error instanceof Error ? error.message : "AlphaBase operation failed", retryable: true } };
    }
    idempotency.set(raw.idempotencyKey, { hash, result });
    audit({ requestId: raw.requestId, caller: raw.caller, operation: raw.operation, dataCutoff: raw.dataCutoff, ok: result.ok, durationMs: Date.now() - startedAt });
    return send(response, result.ok ? 200 : 502, result);
  });
}
