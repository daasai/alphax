import { afterEach, describe, expect, it } from "vitest";
import { createAlphaBaseServer } from "../src/http/server";
import type { MarketData } from "../src/domain/contracts";

const servers: Array<ReturnType<typeof createAlphaBaseServer>> = [];
afterEach(() => servers.splice(0).forEach((server) => server.close()));

async function start() {
  const marketData: MarketData = {
    searchSecurities: async () => [{ tsCode: "600519.SH", symbol: "600519", name: "贵州茅台", market: "SSE", assetType: "stock" }],
    getSnapshot: async () => ({ tradeDate: "20260819", rows: [] }),
    getSeries: async () => ({ security: { tsCode: "600519.SH", symbol: "600519", name: "贵州茅台", market: "SSE", assetType: "stock" }, metric: "close", unit: "CNY", points: [], source: "fixture", asOf: "20260819" }),
    getDisclosures: async () => [],
    getIndexDaily: async () => [],
    getLatestTradeDate: async () => "20260819",
  };
  const server = createAlphaBaseServer({ serviceToken: "test-secret", marketData, audit: () => undefined });
  servers.push(server);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("missing address");
  return `http://127.0.0.1:${address.port}`;
}

describe("AlphaBase HTTP service", () => {
  it("exposes health and executes an authenticated market call", async () => {
    const url = await start();
    expect(await fetch(`${url}/internal/v1/health/ready`).then((r) => r.json())).toEqual({ status: "ready", contractVersion: "1" });
    const response = await fetch(`${url}/internal/v1/call`, {
      method: "POST",
      headers: { authorization: "Bearer test-secret", "content-type": "application/json" },
      body: JSON.stringify({ contractVersion: "1", requestId: "r1", caller: "alphax", idempotencyKey: "i1", dataCutoff: "2026-08-19", capability: "financial-read", operation: "market.getLatestTradeDate", input: {} }),
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ ok: true, requestId: "r1" });
  });

  it("rejects missing identity and idempotency conflicts", async () => {
    const url = await start();
    const base = { contractVersion: "1", requestId: "r1", caller: "alphax", idempotencyKey: "same", dataCutoff: "2026-08-19", capability: "financial-read", operation: "market.searchSecurities", input: { query: "茅台" } };
    expect((await fetch(`${url}/internal/v1/call`, { method: "POST", body: JSON.stringify(base) })).status).toBe(401);
    const headers = { authorization: "Bearer test-secret", "content-type": "application/json" };
    expect((await fetch(`${url}/internal/v1/call`, { method: "POST", headers, body: JSON.stringify(base) })).status).toBe(200);
    expect((await fetch(`${url}/internal/v1/call`, { method: "POST", headers, body: JSON.stringify({ ...base, input: { query: "ETF" } }) })).status).toBe(409);
  });

  it("rejects an incompatible contract version", async () => {
    const url = await start();
    const response = await fetch(`${url}/internal/v1/call`, {
      method: "POST",
      headers: { authorization: "Bearer test-secret", "content-type": "application/json" },
      body: JSON.stringify({ contractVersion: "0", requestId: "r-old", caller: "alphax", idempotencyKey: "i-old", dataCutoff: "2026-08-20", capability: "financial-read", operation: "market.getLatestTradeDate", input: {} }),
    });
    expect(response.status).toBe(426);
    expect(await response.json()).toMatchObject({ ok: false, error: { code: "CONTRACT_MISMATCH", retryable: false } });
  });
});
