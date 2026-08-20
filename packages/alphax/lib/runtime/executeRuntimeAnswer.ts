import { randomUUID } from "node:crypto";
import type { GenerativeAnswer, StreamEvent } from "@/lib/genui/contracts";
import { evaluateProposal, type FinalGateDecision } from "@/lib/final-gate/evaluateProposal";
import type { AgentRuntime } from "@/lib/runtime/agentRuntime";
import { RuntimeDouble } from "@/lib/runtime/runtimeDouble";
import { stableHash, type ArtifactProposal, type RunEnvelope, type RuntimeEvent, type RuntimeHandle, type RuntimeInput } from "@/lib/runtime/contracts";
import { InMemoryRunStore } from "@/lib/runtime/runStore";

export type RuntimeAnswerResult = {
  handle: RuntimeHandle;
  events: RuntimeEvent[];
  proposal: ArtifactProposal;
  gate: FinalGateDecision;
  answer: GenerativeAnswer;
};

export function createRunEnvelope(userId: string, input: RuntimeInput, now = new Date()): RunEnvelope {
  const createdAt = now.toISOString();
  const expiresAt = new Date(now.getTime() + 5 * 60_000).toISOString();
  return {
    schemaVersion: "alpha-runtime/v1",
    runId: randomUUID(),
    userScopeHash: stableHash({ userId }),
    purpose: "etf-comparison",
    dataCutoff: createdAt,
    profileRef: "alpha-readonly@1",
    modelPolicyRef: "alpha-research-default@1",
    toolGrants: [{ toolId: "compare_etf", entityScope: (input.context.entities as string[] | undefined) ?? [], dataCutoff: createdAt, maxCalls: 3, maxCost: 1, expiresAt }],
    budget: { maxToolCalls: 3, maxCost: 1 },
    idempotencyRoot: stableHash({ userId, artifactId: input.artifactId, query: input.query }),
    createdAt,
    expiresAt,
  };
}

export async function executeRuntimeAnswer(runtime: AgentRuntime, envelope: RunEnvelope, input: RuntimeInput): Promise<RuntimeAnswerResult> {
  const handle = await runtime.submit(envelope, input);
  const store = new InMemoryRunStore();
  store.create(handle);
  const events: RuntimeEvent[] = [];
  let proposal: ArtifactProposal | undefined;
  for await (const event of runtime.events(handle)) {
    store.append(event);
    events.push(event);
    if (event.type === "run.started") store.transition(handle.runId, "running");
    if (event.type === "run.interrupted") store.transition(handle.runId, "interrupted", { failureCode: String(event.payload.code ?? "RUNTIME_INTERRUPTED") });
    if (event.type === "run.failed") store.transition(handle.runId, "failed", { failureCode: String(event.payload.code ?? "RUNTIME_FAILED") });
    if (event.type === "run.cancelled") {
      store.transition(handle.runId, "cancelling");
      store.transition(handle.runId, "cancelled");
    }
    if (event.type === "proposal.created") proposal = event.payload.proposal as ArtifactProposal;
    if (event.type === "run.completed") store.transition(handle.runId, "completed");
  }
  if (!proposal) throw new Error("RUNTIME_PROPOSAL_MISSING");
  const gate = evaluateProposal(proposal);
  if (gate.status !== "accepted" || !gate.answer) throw new Error("FINAL_GATE_REJECTED");
  return { handle, events, proposal, gate, answer: gate.answer };
}

export function answerToStreamEvents(answer: GenerativeAnswer): StreamEvent[] {
  const occurredAt = new Date().toISOString();
  let sequence = 0;
  const base = () => ({ schemaVersion: "v3" as const, artifactId: answer.artifactId, sequence: sequence++, occurredAt });
  return [
    { ...base(), type: "answer.started" },
    ...answer.text.map((delta) => ({ ...base(), type: "answer.text.delta" as const, delta })),
    ...answer.components.map((component) => ({ ...base(), type: "answer.component" as const, component })),
    ...answer.evidence.map((evidence) => ({ ...base(), type: "answer.evidence" as const, evidence })),
    { ...base(), type: "answer.completed", answer },
  ];
}

export function selectedAgentRuntime(): AgentRuntime {
  // Managed Pi Adapter 已获准开发，但 Runtime Double 仍是默认值；切换需要独立运行门禁批准。
  return new RuntimeDouble();
}
