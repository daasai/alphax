import { describe, expect, it } from "vitest";
import { judgeCase } from "@/lib/evals/dsh/judge";

const base = { caseId: "c", runtimeKind: "runtime-double" as const, runId: "r", question: "q", actionSummary: ["a"], toolEvents: [{ type: "tool.completed" }], finalAnswer: {}, gateStatus: "accepted" as const, hardFailures: [], metrics: { zeroToleranceFailureCount: 0 }, artifactId: "a" };

describe("固定 Rubric Judge", () => {
  it("不能覆盖硬门禁", () => {
    const result = judgeCase({ ...base, hardFailures: ["UNSOURCED_FORMAL_CLAIM"], metrics: { zeroToleranceFailureCount: 1 } });
    expect(result).toMatchObject({ passed: false, score: 0, hardGateOverridden: false });
  });
  it("对完整可复现回答给出通过", () => expect(judgeCase(base)).toMatchObject({ passed: true, score: 100, kind: "deterministic-rubric" }));
  it("正确拒绝负向 Case 时通过，错误接受时失败", () => {
    expect(judgeCase({ ...base, finalAnswer: undefined, gateStatus: "rejected", hardFailures: ["UI_SCHEMA_INVALID"], metrics: { zeroToleranceFailureCount: 0, expectedGateMatched: 1 } })).toMatchObject({ passed: true, score: 100 });
    expect(judgeCase({ ...base, metrics: { zeroToleranceFailureCount: 0, expectedGateMatched: 0 } })).toMatchObject({ passed: false, score: 80 });
  });
});
