import { describe, expect, it } from "vitest";
import { getOwnedRuntimeRun, registerRuntimeRun } from "@/lib/runtime/runtimeRegistry";
import { RuntimeDouble } from "@/lib/runtime/runtimeDouble";
import { runtimeEvent } from "@/lib/runtime/contracts";

describe("owner-scoped Run 控制面", () => {
  it("仅 owner 可以查询运行状态", () => {
    const runtime = new RuntimeDouble();
    const handle = { runId: `registry-${crypto.randomUUID()}`, runtimeKind: "runtime-double" as const, sessionId: "s", profileRef: "alpha-readonly@1" };
    registerRuntimeRun("owner-a", runtime, handle, [runtimeEvent(handle.runId, 0, "run.started", {}), runtimeEvent(handle.runId, 1, "run.completed", {})]);
    expect(getOwnedRuntimeRun("owner-a", handle.runId).status).toBe("completed");
    expect(() => getOwnedRuntimeRun("owner-b", handle.runId)).toThrow("RUN_NOT_FOUND");
  });
});
