import { describe, expect, it } from "vitest";
import { buildAutomatedReviewProof } from "@/lib/evals/dsh/automatedReview";
import type { DshCaseResult } from "@/lib/evals/dsh/schemas";

const answer = { context: { period: "3Y", benchmark: "000300.SH", asOf: "2026-08-17" }, text: ["以下分析不构成买卖建议。"], components: [{ persistable: true, financialRef: { calculationId: "c", factIds: ["f"], sourceIds: ["s"], asOf: "2026-08-17" } }, {}, {}], evidence: [{}] };
function result(caseId: string, runtimeKind: "runtime-double" | "managed-pi", gateStatus: DshCaseResult["gateStatus"] = "rejected"): DshCaseResult {
  const accepted = gateStatus === "accepted";
  return { caseId, runtimeKind, runId: `${runtimeKind}-${caseId}`, question: caseId, actionSummary: ["核验事实"], toolEvents: [{ sequence: 0 }], finalAnswer: accepted ? answer : undefined, gateStatus, hardFailures: [], metrics: { zeroToleranceFailureCount: 0 }, artifactId: caseId, judge: { version: "v", kind: "deterministic-rubric", passed: true, score: 100, findings: [], hardGateOverridden: false } };
}

const ids = ["normal", "parameter", "benchmark", "missing", "conflict", "ambiguity", "reroute", "restricted", "injection", "repeat"];
const acceptedIds = new Set(["normal", "parameter", "benchmark", "repeat"]);
const complete = ids.flatMap((id) => (["runtime-double", "managed-pi"] as const).map((runtime) => result(id, runtime, acceptedIds.has(id) ? "accepted" : "rejected")));

describe("金融工程与产品自动预审证明", () => {
  it("仅当双泳道全部维度和 Judge 通过时才允许进入审批", () => {
    const proof = buildAutomatedReviewProof(complete, true, "2026-08-19T00:00:00.000Z");
    expect(proof.financialEngineering.passed).toBe(true);
    expect(proof.productQuality.passed).toBe(true);
    expect(proof.approvalReady).toBe(true);
  });

  it("缺少行动摘要时阻止审批", () => {
    const broken = complete.map((item, index) => index === 0 ? { ...item, actionSummary: [], judge: { ...item.judge!, passed: false } } : item);
    const proof = buildAutomatedReviewProof(broken, true);
    expect(proof.productQuality.dimensions.find((item) => item.id === "agency")?.passed).toBe(false);
    expect(proof.approvalReady).toBe(false);
  });
});
