import { describe, expect, it } from "vitest";
import { runtimeEvent, type RunEnvelope } from "@/lib/runtime/contracts";
import { buildRecoveryContext } from "@/lib/runtime/recovery";
import { InMemoryRunStore } from "@/lib/runtime/runStore";

const envelope = { runId: "r" } as RunEnvelope;
describe("Run 恢复", () => {
  it("恢复 Context 复用完成回执而非伪造原地恢复", () => {
    const store = new InMemoryRunStore(); store.create({ runId: "r", runtimeKind: "runtime-double", sessionId: "old", profileRef: "p" }); store.transition("r", "running");
    store.append(runtimeEvent("r", 0, "tool.completed", { toolId: "compare_etf", idempotencyKey: "k", referenceIds: ["calc"] }));
    store.transition("r", "interrupted", { failureCode: "RUNTIME_EXITED" });
    const context = buildRecoveryContext(store.get("r"), envelope);
    expect(context.previousSessionId).toBe("old"); expect(context.completedToolReceipts).toEqual([{ toolId: "compare_etf", idempotencyKey: "k", referenceIds: ["calc"] }]);
  });
  it("拒绝恢复健康运行", () => {
    const store = new InMemoryRunStore(); store.create({ runId: "r", runtimeKind: "runtime-double", sessionId: "s", profileRef: "p" });
    expect(() => buildRecoveryContext(store.get("r"), envelope)).toThrow("RUN_NOT_RECOVERABLE");
  });
});
