import type { RunStore } from "@alpha/alphabase/domain/contracts";
import type { RunStatus } from "@alpha/alphabase/domain/types";
import { sha256 } from "@alpha/alphabase/utils/hash";

type Row = {
  id: string;
  status: RunStatus;
  userInput: string;
  userInputHash: string;
  promptVersion: string;
  model?: string;
  planJson?: unknown;
  resultHash?: string;
  tokensIn?: number;
  tokensOut?: number;
  latencyMs?: number;
  stageLatencies?: Record<string, number>;
  errorClass?: string;
  errorMessage?: string;
  timelineJson: Array<{ at: string; status: RunStatus; note?: string }>;
  createdAt: string;
  updatedAt: string;
};

const g = globalThis as unknown as { __alphaRunStore?: Map<string, Row> };
const mem = g.__alphaRunStore ?? new Map<string, Row>();
g.__alphaRunStore = mem;

export function createMemoryRunStore(): RunStore {
  return {
    async create(input) {
      const id = sha256(`${input.userInputHash}:${Date.now()}`).slice(0, 16);
      const now = new Date().toISOString();
      mem.set(id, {
        id,
        status: "created",
        userInput: input.userInput,
        userInputHash: input.userInputHash,
        promptVersion: input.promptVersion,
        model: input.model,
        timelineJson: [{ at: now, status: "created" }],
        createdAt: now,
        updatedAt: now,
      });
      return { runId: id };
    },
    async update(runId, patch) {
      const row = mem.get(runId);
      if (!row) return;
      if (patch.status) row.status = patch.status;
      if (patch.planJson !== undefined) row.planJson = patch.planJson;
      if (patch.resultHash !== undefined) row.resultHash = patch.resultHash;
      if (patch.tokensIn !== undefined) row.tokensIn = patch.tokensIn;
      if (patch.tokensOut !== undefined) row.tokensOut = patch.tokensOut;
      if (patch.latencyMs !== undefined) row.latencyMs = patch.latencyMs;
      if (patch.stageLatencies !== undefined) row.stageLatencies = patch.stageLatencies;
      if (patch.errorClass !== undefined) row.errorClass = patch.errorClass;
      if (patch.errorMessage !== undefined) row.errorMessage = patch.errorMessage;
      if (patch.timelineEvent) row.timelineJson.push(patch.timelineEvent);
      row.updatedAt = new Date().toISOString();
      mem.set(runId, row);
    },
    async get(runId) {
      const row = mem.get(runId);
      if (!row) return null;
      return {
        id: row.id,
        status: row.status,
        userInput: row.userInput,
        planJson: row.planJson,
        timelineJson: row.timelineJson,
      };
    },
  };
}

export function listRecentRuns(limit = 20): Row[] {
  return [...mem.values()]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}
