import { describe, expect, it } from "vitest";
import { dshGoldenCases } from "@/lib/evals/dsh/cases";
import { buildQualityReport } from "@/lib/evals/dsh/report";
import { runQualityEvaluation } from "@/lib/evals/dsh/runner";

describe("DSH 回复质量报告", () => {
  it("覆盖十类 Case 且机器与 HTML 使用同一结果", async () => {
    const evaluation = await runQualityEvaluation(dshGoldenCases, { commit: "test", runtime: "runtime-double", profile: "alpha-readonly@1", model: "fixture@1", prompt: "eval@1", rubric: "quality@1", data: "fixture@1", evaluator: "v1" });
    const { manifest, html } = buildQualityReport(evaluation);
    expect(manifest.results).toHaveLength(10);
    for (const result of manifest.results) { expect(html).toContain(`case-${result.caseId}`); expect(result.runtimeKind).toBe("runtime-double"); }
    expect(manifest.reportHash).toHaveLength(64);
    expect(html).toContain("不包含隐藏思维链");
  });
});
