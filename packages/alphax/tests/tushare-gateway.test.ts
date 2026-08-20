import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createTushareGateway, isIndependentApi } from "@alpha/alphabase/tushare";
import type { TushareGatewayConfig } from "@alpha/alphabase/tushare";

const baseConfig: TushareGatewayConfig = {
  official: { token: "points-token", endpoint: "https://api.tushare.pro", rpm: 10_000 },
  independent: {
    token: "indep-token",
    httpUrl: "https://independent.example.com",
    rpm: 10_000,
  },
  promax: {
    apiKey: "promax-key",
    baseUrl: "https://promax.example.com/tushare/pro",
  },
  promaxFallback: true,
};

function officialJson(fields: string[], items: Array<Array<string | number | null>>) {
  return { code: 0, msg: "ok", data: { fields, items } };
}

describe("TushareGateway routing", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("routes points APIs to official host", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(officialJson(["cal_date"], [["20260807"]])), { status: 200 }),
    );

    const gw = createTushareGateway(baseConfig);
    await gw.query("trade_cal", { exchange: "SSE" });

    const url = String(fetchMock.mock.calls[0]?.[0]);
    expect(url).toBe("https://api.tushare.pro");
    expect(gw.getLastQueryMeta()?.transport).toBe("official");
    expect(gw.getLastQueryMeta()?.usedFallback).toBe(false);
  });

  it("routes independent APIs to SDK host", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(officialJson(["title"], [["公告"]])), { status: 200 }),
    );

    const gw = createTushareGateway(baseConfig);
    await gw.query("anns_d", { ts_code: "600519.SH" });

    const url = String(fetchMock.mock.calls[0]?.[0]);
    expect(url).toBe("https://independent.example.com");
    expect(gw.getLastQueryMeta()?.transport).toBe("sdk");
  });

  it("does not route daily to independent host", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(officialJson(["close"], [[10]])), { status: 200 }),
    );

    const gw = createTushareGateway(baseConfig);
    await gw.query("daily", { ts_code: "000001.SZ" });

    expect(String(fetchMock.mock.calls[0]?.[0])).toBe("https://api.tushare.pro");
  });

  it("falls back to promax on SDK transport failure for independent APIs", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock
      .mockRejectedValueOnce(new Error("network down"))
      .mockRejectedValueOnce(new Error("network down"))
      .mockRejectedValueOnce(new Error("network down"))
      .mockRejectedValueOnce(new Error("network down"))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: [{ title: "公告" }] }), { status: 200 }),
      );

    const gw = createTushareGateway(baseConfig);
    const rows = await gw.query("anns_d", { ts_code: "600519.SH" });

    expect(fetchMock.mock.calls.some((c) => String(c[0]).includes("promax.example.com"))).toBe(
      true,
    );
    expect(gw.getLastQueryMeta()?.transport).toBe("promax");
    expect(gw.getLastQueryMeta()?.usedFallback).toBe(true);
    expect(rows.length).toBe(1);
  });

  it("force promax skips SDK for independent APIs", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ data: [{ title: "x" }] }), { status: 200 }),
    );

    const gw = createTushareGateway({ ...baseConfig, forcePromax: true });
    await gw.query("anns_d", { ts_code: "600519.SH" });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain("promax.example.com");
    expect(gw.getLastQueryMeta()?.usedFallback).toBe(true);
  });

  it("does not promax-fallback points APIs when forcePromax is set", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(officialJson(["close"], [[1]])), { status: 200 }),
    );

    const gw = createTushareGateway({ ...baseConfig, forcePromax: true });
    await gw.query("daily", { ts_code: "000001.SZ" });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe("https://api.tushare.pro");
  });
});

describe("isIndependentApi catalog", () => {
  it("marks anns_d independent and daily as points", () => {
    expect(isIndependentApi("anns_d")).toBe(true);
    expect(isIndependentApi("daily")).toBe(false);
  });
});
