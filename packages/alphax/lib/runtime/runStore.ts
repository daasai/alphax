import type { RuntimeEvent, RuntimeHandle, RuntimeStatus } from "@/lib/runtime/contracts";
import type { RunStore } from "@alpha/alphabase/domain/contracts";
import type { RunStatus } from "@alpha/alphabase/domain/types";
import { sha256 } from "@alpha/alphabase/utils/hash";

type LegacyRow = { id: string; status: RunStatus; userInput: string; userInputHash: string; promptVersion: string; model?: string; planJson?: unknown; resultHash?: string; tokensIn?: number; tokensOut?: number; latencyMs?: number; stageLatencies?: Record<string, number>; errorClass?: string; errorMessage?: string; timelineJson: Array<{ at: string; status: RunStatus; note?: string }>; createdAt: string; updatedAt: string };
const legacyGlobal = globalThis as unknown as { __alphaRunStore?: Map<string, LegacyRow> };
const legacyMemory = legacyGlobal.__alphaRunStore ?? new Map<string, LegacyRow>(); legacyGlobal.__alphaRunStore = legacyMemory;

export function createMemoryRunStore(): RunStore {
  return {
    async create(input) { const id = sha256(`${input.userInputHash}:${Date.now()}`).slice(0, 16); const now = new Date().toISOString(); legacyMemory.set(id, { id, status: "created", userInput: input.userInput, userInputHash: input.userInputHash, promptVersion: input.promptVersion, model: input.model, timelineJson: [{ at: now, status: "created" }], createdAt: now, updatedAt: now }); return { runId: id }; },
    async update(runId, patch) { const row = legacyMemory.get(runId); if (!row) return; if (patch.status) row.status = patch.status; if (patch.planJson !== undefined) row.planJson = patch.planJson; if (patch.resultHash !== undefined) row.resultHash = patch.resultHash; if (patch.tokensIn !== undefined) row.tokensIn = patch.tokensIn; if (patch.tokensOut !== undefined) row.tokensOut = patch.tokensOut; if (patch.latencyMs !== undefined) row.latencyMs = patch.latencyMs; if (patch.stageLatencies !== undefined) row.stageLatencies = patch.stageLatencies; if (patch.errorClass !== undefined) row.errorClass = patch.errorClass; if (patch.errorMessage !== undefined) row.errorMessage = patch.errorMessage; if (patch.timelineEvent) row.timelineJson.push(patch.timelineEvent); row.updatedAt = new Date().toISOString(); },
    async get(runId) { const row = legacyMemory.get(runId); return row ? { id: row.id, status: row.status, userInput: row.userInput, planJson: row.planJson, timelineJson: row.timelineJson } : null; },
  };
}

export function listRecentRuns(limit = 20): LegacyRow[] { return [...legacyMemory.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit); }

export type StoredRuntimeRun = { runId: string; runtimeKind: RuntimeHandle["runtimeKind"]; sessionId: string; profileRef: string; status: RuntimeStatus; lastSequence: number; events: RuntimeEvent[]; checkpointHash?: string; failureCode?: string; createdAt: string; updatedAt: string };

const transitions: Record<RuntimeStatus, RuntimeStatus[]> = {
  created: ["running", "cancelled", "failed"], running: ["waiting", "cancelling", "completed", "interrupted", "failed"], waiting: ["running", "cancelling", "interrupted", "failed"], cancelling: ["cancelled", "failed"], cancelled: [], interrupted: ["retrying", "cancelled"], retrying: ["running", "failed", "cancelled"], failed: ["retrying"], completed: [],
};

export class InMemoryRunStore {
  private readonly runs = new Map<string, StoredRuntimeRun>();

  create(handle: RuntimeHandle, now = new Date().toISOString()) {
    if (this.runs.has(handle.runId)) throw new Error("RUN_ALREADY_EXISTS");
    const run: StoredRuntimeRun = { runId: handle.runId, runtimeKind: handle.runtimeKind, sessionId: handle.sessionId, profileRef: handle.profileRef, status: "created", lastSequence: -1, events: [], createdAt: now, updatedAt: now };
    this.runs.set(handle.runId, run); return this.get(handle.runId);
  }

  transition(runId: string, next: RuntimeStatus, detail: { failureCode?: string; sessionId?: string } = {}, now = new Date().toISOString()) {
    const run = this.require(runId);
    if (!transitions[run.status].includes(next)) throw new Error("RUN_TRANSITION_INVALID");
    run.status = next; run.updatedAt = now;
    if (detail.failureCode) run.failureCode = detail.failureCode;
    if (detail.sessionId) run.sessionId = detail.sessionId;
    return this.get(runId);
  }

  append(event: RuntimeEvent) {
    const run = this.require(event.runId);
    const existing = run.events.find((item) => item.sequence === event.sequence);
    if (existing) {
      if (existing.payloadHash !== event.payloadHash || existing.type !== event.type) throw new Error("RUNTIME_EVENT_CONFLICT");
      return this.get(event.runId);
    }
    if (event.sequence !== run.lastSequence + 1) throw new Error("RUNTIME_EVENT_OUT_OF_ORDER");
    run.events.push(Object.freeze({ ...event })); run.lastSequence = event.sequence; run.updatedAt = event.occurredAt;
    return this.get(event.runId);
  }

  checkpoint(runId: string, hash: string) { const run = this.require(runId); run.checkpointHash = hash; return this.get(runId); }
  get(runId: string) { const run = this.require(runId); return { ...run, events: run.events.map((event) => ({ ...event })) }; }
  private require(runId: string) { const run = this.runs.get(runId); if (!run) throw new Error("RUN_NOT_FOUND"); return run; }
}
