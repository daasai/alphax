import type { AgentRuntime } from "@/lib/runtime/agentRuntime";
import { stableHash, type RuntimeEvent, type RuntimeHandle, type RuntimeStatus } from "@/lib/runtime/contracts";

type RegistryRow = { ownerScopeHash: string; handle: RuntimeHandle; status: RuntimeStatus; events: RuntimeEvent[]; runtime: AgentRuntime; updatedAt: string };
const globalRegistry = globalThis as unknown as { __alphaRuntimeRegistry?: Map<string, RegistryRow> };
const rows = globalRegistry.__alphaRuntimeRegistry ?? new Map<string, RegistryRow>();
globalRegistry.__alphaRuntimeRegistry = rows;

function statusFrom(events: RuntimeEvent[]): RuntimeStatus {
  const type = events.at(-1)?.type;
  if (type === "run.completed") return "completed";
  if (type === "run.failed") return "failed";
  if (type === "run.interrupted") return "interrupted";
  if (type === "run.cancelled") return "cancelled";
  if (type === "run.waiting") return "waiting";
  return "running";
}

export function registerRuntimeRun(userId: string, runtime: AgentRuntime, handle: RuntimeHandle, events: RuntimeEvent[]) {
  rows.set(handle.runId, { ownerScopeHash: stableHash({ userId }), handle, status: statusFrom(events), events: events.map((event) => ({ ...event })), runtime, updatedAt: new Date().toISOString() });
}

export function getOwnedRuntimeRun(userId: string, runId: string) {
  const row = rows.get(runId);
  if (!row || row.ownerScopeHash !== stableHash({ userId })) throw new Error("RUN_NOT_FOUND");
  return { runId, runtimeKind: row.handle.runtimeKind, profileRef: row.handle.profileRef, status: row.status, lastSequence: row.events.at(-1)?.sequence ?? -1, updatedAt: row.updatedAt };
}

export async function cancelOwnedRuntimeRun(userId: string, runId: string, reason: string) {
  const row = rows.get(runId);
  if (!row || row.ownerScopeHash !== stableHash({ userId })) throw new Error("RUN_NOT_FOUND");
  if (["completed", "failed", "cancelled"].includes(row.status)) throw new Error("RUN_TERMINAL");
  const receipt = await row.runtime.cancel(row.handle, reason);
  row.status = receipt.status; row.updatedAt = receipt.acceptedAt;
  return receipt;
}
