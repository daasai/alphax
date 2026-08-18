import { describe, expect, it } from "vitest";
import { compareEtfSeries } from "../src/analytics/etfComparison";
import { getFixtureBenchmark, getFixtureEtfInput } from "../src/market/etfFixture";

describe("AlphaBase ETF 比较确定性计算", () => {
  it("返回收益、风险、回撤与相对基准差，并保留来源边界", () => {
    const first = getFixtureEtfInput("510300.SH")!;
    const second = getFixtureEtfInput("510880.SH")!;
    const request = { entities: ["510300.SH", "510880.SH"] as [string, string], period: "3Y" as const, benchmark: "000300.SH" };
    const result = compareEtfSeries(request, [first, second], getFixtureBenchmark("000300.SH"));
    expect(result.methodVersion).toBe("etf-comparison-v1");
    expect(result.metrics.map((metric) => metric.id)).toEqual(["return", "volatility", "max_drawdown", "tracking_difference"]);
    expect(result.metrics[0]?.values["510300.SH"]).toBeCloseTo(39, 4);
    expect(result.metrics[0]?.values["510880.SH"]).toBeCloseTo(49, 4);
  });

  it("缺少序列时显式 partial，不编造数字", () => {
    const result = compareEtfSeries({ entities: ["a", "b"], period: "1Y", benchmark: "000300.SH" }, [
      { ref: { tsCode: "a", symbol: "a", name: "A", indexName: "A" }, points: [], exposures: {} },
      { ref: { tsCode: "b", symbol: "b", name: "B", indexName: "B" }, points: [{ date: "2024", value: 1 }], exposures: {} },
    ], []);
    expect(result.warnings[0]?.code).toBe("RESULT_PARTIAL");
    expect(result.metrics.every((metric) => metric.status !== "ready")).toBe(true);
  });

  it("按 1Y/3Y/5Y 切片，周期变化会产生不同正式结果", () => {
    const oneYear = getFixtureEtfInput("510300.SH", { entities: ["510300.SH", "510880.SH"], period: "1Y", benchmark: "000300.SH" })!;
    const threeYear = getFixtureEtfInput("510300.SH", { entities: ["510300.SH", "510880.SH"], period: "3Y", benchmark: "000300.SH" })!;
    expect(oneYear.points.length).toBeLessThan(threeYear.points.length);
    const one = compareEtfSeries({ entities: ["510300.SH", "510880.SH"], period: "1Y", benchmark: "000300.SH" }, [oneYear, getFixtureEtfInput("510880.SH", { entities: ["510300.SH", "510880.SH"], period: "1Y", benchmark: "000300.SH" })!], getFixtureBenchmark("000300.SH", { entities: ["510300.SH", "510880.SH"], period: "1Y", benchmark: "000300.SH" }));
    const three = compareEtfSeries({ entities: ["510300.SH", "510880.SH"], period: "3Y", benchmark: "000300.SH" }, [threeYear, getFixtureEtfInput("510880.SH", { entities: ["510300.SH", "510880.SH"], period: "3Y", benchmark: "000300.SH" })!], getFixtureBenchmark("000300.SH", { entities: ["510300.SH", "510880.SH"], period: "3Y", benchmark: "000300.SH" }));
    expect(one.metrics[0]?.values["510300.SH"]).not.toBe(three.metrics[0]?.values["510300.SH"]);
  });
});
