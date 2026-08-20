import { randomUUID } from "node:crypto";
import { composeEtfAnswer } from "@/lib/agent/composeAnswer";
import type { AgentRuntime } from "@/lib/runtime/agentRuntime";
import { runtimeEvent, type ArtifactProposal, type ControlReceipt, type RunEnvelope, type RuntimeEvent, type RuntimeHandle, type RuntimeInput } from "@/lib/runtime/contracts";

export type RuntimeDoubleFault = "none" | "tool-failure" | "interrupt" | "invalid-proposal";

export class RuntimeDouble implements AgentRuntime {
  private readonly streams = new Map<string, RuntimeEvent[]>();
  private readonly cancelled = new Set<string>();
  constructor(private readonly fault: RuntimeDoubleFault = "none") {}

  async submit(envelope: RunEnvelope, input: RuntimeInput): Promise<RuntimeHandle> {
    if (new Date(envelope.expiresAt).getTime() <= Date.now()) throw new Error("RUN_ENVELOPE_EXPIRED");
    const events: RuntimeEvent[] = [];
    const push = (type: RuntimeEvent["type"], payload: Record<string, unknown>) => events.push(runtimeEvent(envelope.runId, events.length, type, payload));
    push("run.started", { purpose: envelope.purpose, profileRef: envelope.profileRef });
    push("plan.updated", { actions: ["compare-metrics", "inspect-exposure"], reason: "根据首轮指标结果动态补充暴露分析" });
    push("tool.requested", { toolId: "compare_etf", idempotencyKey: `${envelope.idempotencyRoot}:1` });
    if (this.fault === "tool-failure") push("run.failed", { code: "TOOL_FAILED" });
    else if (this.fault === "interrupt") push("run.interrupted", { code: "RUNTIME_EXITED" });
    else {
      push("tool.completed", { toolId: "compare_etf", calculationRef: "fixture" });
      const answer = composeEtfAnswer(input.context as never, input.artifactId);
      const proposal: ArtifactProposal = { proposalId: randomUUID(), runId: envelope.runId, artifactId: input.artifactId, answer, createdAt: new Date().toISOString() };
      push("proposal.created", this.fault === "invalid-proposal" ? { proposal: { ...proposal, answer: { ...answer, components: [{ type: "unknown" }] } } } : { proposal });
      push("run.completed", { proposalId: proposal.proposalId });
    }
    this.streams.set(envelope.runId, events);
    return { runId: envelope.runId, runtimeKind: "runtime-double", sessionId: `double-${envelope.runId}`, profileRef: envelope.profileRef };
  }

  async *events(handle: RuntimeHandle, afterSequence = -1) { for (const event of this.streams.get(handle.runId) ?? []) if (event.sequence > afterSequence && !this.cancelled.has(handle.runId)) yield event; }
  async cancel(handle: RuntimeHandle, reason: string): Promise<ControlReceipt> { void reason; this.cancelled.add(handle.runId); return { runId: handle.runId, status: "cancelled", acceptedAt: new Date().toISOString() }; }
  async recover(runId: string): Promise<RuntimeHandle> { if (!this.streams.has(runId)) throw new Error("RUN_NOT_FOUND"); return { runId, runtimeKind: "runtime-double", sessionId: `double-recovered-${runId}`, profileRef: "alpha-readonly@1" }; }
}
