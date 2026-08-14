import { describe, expect, it } from "vitest";
import { replayCurrentWeights } from "@alpha/alphabase/analytics/portfolioReplay";
import { createFixtureMarketData } from "@alpha/alphabase/market/fixtureAdapter";
import {
  DEFAULT_RESEARCH_PORTFOLIOS,
  holdingsForReplay,
  normalizeWeights,
  validateWeights,
} from "../lib/portfolios";

describe("portfolios", () => {
  it("flags non-normalized weights", () => {
    const v = validateWeights([
      { tsCode: "300502.SZ", name: "新易盛", weight: 30, mode: "weight" },
      { tsCode: "300308.SZ", name: "中际旭创", weight: 30, mode: "weight" },
    ]);
    expect(v.isNormalized).toBe(false);
    expect(v.sum).toBe(60);
  });

  it("normalizes weights to 100%", () => {
    const normalized = normalizeWeights([
      { tsCode: "300502.SZ", name: "新易盛", weight: 30, mode: "weight" },
      { tsCode: "300308.SZ", name: "中际旭创", weight: 30, mode: "weight" },
    ]);
    const sum = normalized.reduce((s, h) => s + (h.weight ?? 0), 0);
    expect(sum).toBeCloseTo(100, 1);
  });
});

describe("portfolio replay", () => {
  it("contribution sum approximates portfolio return", async () => {
    const market = createFixtureMarketData();
    const holdings = holdingsForReplay(DEFAULT_RESEARCH_PORTFOLIOS[0]);
    const replay = await replayCurrentWeights({
      market,
      holdings,
      period: { start: "20250811", end: "20250829" },
      benchmarkTsCode: "000300.SH",
    });
    const contribSum = replay.attribution.reduce((s, a) => s + a.contribution, 0);
    expect(contribSum).toBeCloseTo(replay.portfolioReturn, 1);
    expect(replay.boundary).toContain("不含交易成本");
    expect(replay.volatility).toBeGreaterThanOrEqual(0);
  });
});
