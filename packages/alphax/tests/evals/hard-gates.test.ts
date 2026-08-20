import { describe, expect, it } from "vitest";
import { summarizeMetrics, zeroToleranceCodes } from "@/lib/evals/dsh/metrics";

describe("回复质量硬门禁", () => {
  it.each(zeroToleranceCodes)("%s 无法被总分抵消", (code) => {
    const metrics = summarizeMetrics({ hardFailures: [code], gateStatus: "accepted", toolEvents: [], finalAnswer: { score: 100 } });
    expect(metrics.zeroToleranceFailureCount).toBe(1);
  });
});
