import { afterEach, describe, expect, it } from "vitest";
import { resolveMarketProvider } from "@alpha/alphabase/market/provider";

const ORIGINAL = process.env.MARKET_DATA_PROVIDER;

afterEach(() => {
  if (ORIGINAL === undefined) delete process.env.MARKET_DATA_PROVIDER;
  else process.env.MARKET_DATA_PROVIDER = ORIGINAL;
});

describe("resolveMarketProvider", () => {
  it("accepts tushare and fixture/test", () => {
    process.env.MARKET_DATA_PROVIDER = "tushare";
    expect(resolveMarketProvider()).toBe("tushare");
    process.env.MARKET_DATA_PROVIDER = "fixture";
    expect(resolveMarketProvider()).toBe("fixture");
    process.env.MARKET_DATA_PROVIDER = "test";
    expect(resolveMarketProvider()).toBe("fixture");
  });

  it("throws when unset or unknown so live cannot silently use fake data", () => {
    delete process.env.MARKET_DATA_PROVIDER;
    expect(() => resolveMarketProvider()).toThrow(/must be "tushare"/);
    process.env.MARKET_DATA_PROVIDER = "yahoo";
    expect(() => resolveMarketProvider()).toThrow(/yahoo/);
  });
});
