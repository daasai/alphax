import type { RunEnvelope } from "@/lib/runtime/contracts";
import type { StoredRuntimeRun } from "@/lib/runtime/runStore";

export type RecoveryContext = { previousSessionId: string; completedToolReceipts: Array<{ toolId: string; idempotencyKey: string; referenceIds: string[] }>; lastSequence: number; checkpointHash?: string; instruction: string };

export function buildRecoveryContext(run: StoredRuntimeRun, envelope: RunEnvelope): RecoveryContext {
  if (!["interrupted", "failed", "retrying"].includes(run.status)) throw new Error("RUN_NOT_RECOVERABLE");
  const receipts = run.events.filter((event) => event.type === "tool.completed").map((event) => ({ toolId: String(event.payload.toolId ?? ""), idempotencyKey: String(event.payload.idempotencyKey ?? ""), referenceIds: Array.isArray(event.payload.referenceIds) ? event.payload.referenceIds.map(String) : [] }));
  return { previousSessionId: run.sessionId, completedToolReceipts: receipts, lastSequence: run.lastSequence, checkpointHash: run.checkpointHash, instruction: `继续 Run ${envelope.runId}；复用已完成工具回执，不重复产生副作用。未知步骤必须重新验证。` };
}
