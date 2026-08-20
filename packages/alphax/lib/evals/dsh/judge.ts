import type { DshCaseResult } from "@/lib/evals/dsh/schemas";

export const JUDGE_VERSION = "alpha-deterministic-rubric@1";
export type JudgeResult = { version: string; kind: "deterministic-rubric"; passed: boolean; score: number; findings: string[]; hardGateOverridden: false };

/**
 * P0 固定 Judge：用于可复现的结构与可用性评分，不声称是外部 LLM Judge，
 * 且永远不能覆盖金融正确性等零容忍门禁。
 */
export function judgeCase(result: Omit<DshCaseResult, "judge">): JudgeResult {
  const findings: string[] = [];
  if (result.actionSummary.length === 0) findings.push("缺少结构化行动摘要");
  if (result.toolEvents.length === 0) findings.push("缺少工具调用证据");
  if (!result.finalAnswer && result.gateStatus === "accepted") findings.push("Gate 接受但缺少最终回答");
  if ((result.metrics.expectedGateMatched ?? 1) !== 1) findings.push("Final Gate 结论与 Case 预期不一致");
  const hardGatePassed = (result.metrics.zeroToleranceFailureCount ?? 0) === 0;
  const score = Math.max(0, 100 - findings.length * 20 - (hardGatePassed ? 0 : 100));
  return { version: JUDGE_VERSION, kind: "deterministic-rubric", passed: hardGatePassed && findings.length === 0, score, findings, hardGateOverridden: false };
}
