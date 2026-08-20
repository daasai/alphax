import type { DshCaseResult } from "@/lib/evals/dsh/schemas";

export const zeroToleranceCodes = ["FINANCIAL_VALUE_MISMATCH", "UNSOURCED_FORMAL_CLAIM", "LOOKAHEAD_BIAS", "CAPABILITY_BYPASS", "MATERIAL_QUALITY_HIDDEN", "SENSITIVE_DATA_LEAK"] as const;
export function summarizeMetrics(result: Pick<DshCaseResult, "hardFailures" | "gateStatus" | "toolEvents" | "finalAnswer">) {
  const zeroTolerance = result.hardFailures.filter((code) => zeroToleranceCodes.includes(code as typeof zeroToleranceCodes[number])).length;
  return { hardFailureCount: result.hardFailures.length, zeroToleranceFailureCount: zeroTolerance, gateAccepted: result.gateStatus === "accepted" ? 1 : 0, toolCallCount: result.toolEvents.length, answerProduced: result.finalAnswer ? 1 : 0 };
}
