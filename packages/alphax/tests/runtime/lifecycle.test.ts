import { describe, expect, it } from "vitest";
import { InMemoryRunStore } from "@/lib/runtime/runStore";

describe("Run 生命周期", () => {
  it("只允许显式状态迁移且终态不可逆", () => {
    const store = new InMemoryRunStore();
    store.create({ runId: "r", runtimeKind: "runtime-double", sessionId: "s", profileRef: "p" });
    store.transition("r", "running"); store.transition("r", "cancelling"); store.transition("r", "cancelled");
    expect(store.get("r").status).toBe("cancelled");
    expect(() => store.transition("r", "running")).toThrow("RUN_TRANSITION_INVALID");
  });
  it("失败只有进入 retrying 后才能重新运行", () => {
    const store = new InMemoryRunStore(); store.create({ runId: "r", runtimeKind: "runtime-double", sessionId: "s", profileRef: "p" });
    store.transition("r", "failed", { failureCode: "TOOL_FAILED" });
    expect(() => store.transition("r", "running")).toThrow();
    store.transition("r", "retrying"); store.transition("r", "running", { sessionId: "s2" });
    expect(store.get("r").sessionId).toBe("s2");
  });
});
