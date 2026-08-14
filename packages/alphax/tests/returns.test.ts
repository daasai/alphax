import { describe, expect, it } from "vitest";
import { contribution, percentileRank, qfqClose, seriesReturn } from "@alpha/alphabase/analytics/returns";

describe("returns", () => {
  it("computes qfq close", () => {
    expect(qfqClose(10, 1.1, 1.1)).toBeCloseTo(10);
    expect(qfqClose(10, 1.0, 1.1)).toBeCloseTo(10 / 1.1);
  });

  it("computes series return", () => {
    expect(
      seriesReturn([
        { date: "20240101", value: 100 },
        { date: "20240102", value: 110 },
      ]),
    ).toBeCloseTo(10);
  });

  it("computes contribution and percentile", () => {
    expect(contribution(50, 10)).toBeCloseTo(5);
    expect(percentileRank([1, 2, 3, 4], 3)).toBeCloseTo(75);
  });
});
