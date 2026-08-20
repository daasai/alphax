import { createHash, randomUUID } from "node:crypto";
import type { GenerativeAnswer } from "@/lib/genui/contracts";

export type RuntimeKind = "local-deterministic" | "runtime-double" | "managed-pi";
export type RuntimeStatus = "created" | "running" | "waiting" | "cancelling" | "cancelled" | "interrupted" | "retrying" | "failed" | "completed";
export type RuntimeEventType = "run.started" | "plan.updated" | "tool.requested" | "tool.accepted" | "tool.denied" | "tool.completed" | "proposal.created" | "run.waiting" | "run.cancelled" | "run.interrupted" | "run.failed" | "run.completed";

export type ToolGrant = { toolId: string; entityScope: string[]; dataCutoff: string; maxCalls: number; maxCost: number; expiresAt: string };
export type RunEnvelope = { schemaVersion: "alpha-runtime/v1"; runId: string; userScopeHash: string; purpose: string; dataCutoff: string; profileRef: string; modelPolicyRef: string; toolGrants: ToolGrant[]; budget: { maxToolCalls: number; maxCost: number }; idempotencyRoot: string; createdAt: string; expiresAt: string };
export type RuntimeInput = { artifactId: string; query: string; context: Record<string, unknown> };
export type RuntimeHandle = { runId: string; runtimeKind: RuntimeKind; sessionId: string; profileRef: string };
export type RuntimeEvent = { schemaVersion: "alpha-runtime/v1"; eventId: string; runId: string; sequence: number; type: RuntimeEventType; occurredAt: string; payloadHash: string; payload: Record<string, unknown> };
export type ArtifactProposal = { proposalId: string; runId: string; artifactId: string; answer: GenerativeAnswer; createdAt: string };
export type ControlReceipt = { runId: string; status: RuntimeStatus; acceptedAt: string };

export function stableHash(value: unknown) {
  const canonicalize = (input: unknown): unknown => {
    if (Array.isArray(input)) return input.map(canonicalize);
    if (input && typeof input === "object") return Object.fromEntries(Object.entries(input).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => [key, canonicalize(item)]));
    return input;
  };
  return createHash("sha256").update(JSON.stringify(canonicalize(value))).digest("hex");
}

export function runtimeEvent(runId: string, sequence: number, type: RuntimeEventType, payload: Record<string, unknown>, occurredAt = new Date().toISOString()): RuntimeEvent {
  return { schemaVersion: "alpha-runtime/v1", eventId: randomUUID(), runId, sequence, type, occurredAt, payloadHash: stableHash(payload), payload };
}
