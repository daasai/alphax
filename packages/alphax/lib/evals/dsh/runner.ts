import { randomUUID } from "node:crypto";
import { evaluateProposal } from "@/lib/final-gate/evaluateProposal";
import type { DshCaseResult, DshEvalCase, QualityManifest } from "@/lib/evals/dsh/schemas";
import { summarizeMetrics } from "@/lib/evals/dsh/metrics";
import type { ArtifactProposal, RunEnvelope, RuntimeEvent } from "@/lib/runtime/contracts";
import type { AgentRuntime } from "@/lib/runtime/agentRuntime";
import { RuntimeDouble } from "@/lib/runtime/runtimeDouble";
import { judgeCase } from "@/lib/evals/dsh/judge";
import { buildAutomatedReviewProof } from "@/lib/evals/dsh/automatedReview";

function envelope(runId: string): RunEnvelope { return { schemaVersion: "alpha-runtime/v1", runId, userScopeHash: "eval-user", purpose: "compare_etf", dataCutoff: "2026-08-17", profileRef: "alpha-readonly@1", modelPolicyRef: "fixture@1", toolGrants: [{ toolId: "compare_etf", entityScope: ["510300.SH", "510880.SH"], dataCutoff: "2026-08-17", maxCalls: 5, maxCost: 1, expiresAt: "2099-01-01T00:00:00.000Z" }], budget: { maxToolCalls: 5, maxCost: 1 }, idempotencyRoot: `eval:${runId}`, createdAt: new Date().toISOString(), expiresAt: "2099-01-01T00:00:00.000Z" }; }

export type EvalRuntimeFactory = (context: { testCase: DshEvalCase; runId: string; artifactId: string }) => AgentRuntime;

export async function runEvalCase(testCase: DshEvalCase, runtimeFactory?: EvalRuntimeFactory): Promise<DshCaseResult> {
  const runId = `eval-${testCase.id}-${randomUUID()}`; const artifactId = `artifact-${testCase.id}`;
  const runtime = runtimeFactory?.({ testCase, runId, artifactId }) ?? new RuntimeDouble(testCase.fault); const handle = await runtime.submit(envelope(runId), { artifactId, query: testCase.question, context: testCase.context });
  const events: RuntimeEvent[] = []; for await (const event of runtime.events(handle)) events.push(event);
  const proposalEvent = events.find((event) => event.type === "proposal.created");
  const proposal = proposalEvent?.payload.proposal as ArtifactProposal | undefined;
  let gateStatus: DshCaseResult["gateStatus"] = "not-produced"; let finalAnswer: unknown; const hardFailures: string[] = [];
  if (proposal) {
    try { const decision = evaluateProposal(proposal); gateStatus = decision.status; finalAnswer = decision.answer; hardFailures.push(...decision.rules.filter((rule) => !rule.passed && rule.code).map((rule) => rule.code!)); }
    catch { gateStatus = "rejected"; hardFailures.push("PROPOSAL_MALFORMED"); }
  }
  const partial = { caseId: testCase.id, runtimeKind: handle.runtimeKind, runId, question: testCase.question, actionSummary: events.filter((event) => event.type === "plan.updated").flatMap((event) => Array.isArray(event.payload.actions) ? event.payload.actions.map(String) : []), toolEvents: events.filter((event) => event.type.startsWith("tool.")).map((event) => ({ type: event.type, sequence: event.sequence, payload: event.payload })), proposal, finalAnswer, gateStatus, hardFailures, artifactId } satisfies Omit<DshCaseResult, "metrics">;
  const expectedAccepted = ["normal", "parameter-change", "benchmark-correction", "repeatability"].includes(testCase.category);
  const summarized = summarizeMetrics(partial);
  const withMetrics = { ...partial, metrics: { ...summarized, expectedGateMatched: Number(expectedAccepted ? gateStatus === "accepted" : gateStatus !== "accepted") } };
  return { ...withMetrics, judge: judgeCase(withMetrics) };
}

export async function runQualityEvaluation(cases: DshEvalCase[], versions: Record<string, string>, runtimeFactory?: EvalRuntimeFactory): Promise<Omit<QualityManifest, "reportHash">> {
  const results = []; for (const testCase of cases) results.push(await runEvalCase(testCase, runtimeFactory));
  const generatedAt = new Date().toISOString();
  const hardGatePassed = results.every((result) => result.metrics.zeroToleranceFailureCount === 0);
  return { schemaVersion: 1, featureId: "004-managed-dsh-runtime", generatedAt, versions, results, hardGatePassed, automatedReview: buildAutomatedReviewProof(results, hardGatePassed, generatedAt) };
}
