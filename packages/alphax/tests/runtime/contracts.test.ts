import { describe, expect, it } from "vitest";
import { runtimeEvent, type RunEnvelope } from "@/lib/runtime/contracts";
import { RuntimeDouble } from "@/lib/runtime/runtimeDouble";

const envelope = (): RunEnvelope => ({ schemaVersion: "alpha-runtime/v1", runId: crypto.randomUUID(), userScopeHash: "user-hash", purpose: "compare_etf", dataCutoff: "2026-08-17", profileRef: "alpha-readonly@1", modelPolicyRef: "fixture@1", toolGrants: [{ toolId: "compare_etf", entityScope: ["510300.SH", "510880.SH"], dataCutoff: "2026-08-17", maxCalls: 3, maxCost: 1, expiresAt: "2099-01-01T00:00:00.000Z" }], budget: { maxToolCalls: 3, maxCost: 1 }, idempotencyRoot: "idem", createdAt: new Date().toISOString(), expiresAt: "2099-01-01T00:00:00.000Z" });

describe("AgentRuntime 合同", () => {
  it("Double 输出自主计划、工具调用、Proposal 和完成事件", async () => {
    const runtime = new RuntimeDouble();
    const handle = await runtime.submit(envelope(), { artifactId: "artifact-1", query: "比较", context: { entities: ["510300.SH", "510880.SH"], period: "3Y", benchmark: "000300.SH" } });
    const events = [];
    for await (const event of runtime.events(handle)) events.push(event);
    expect(events.map((event) => event.type)).toEqual(["run.started", "plan.updated", "tool.requested", "tool.completed", "proposal.created", "run.completed"]);
    expect(events.map((event) => event.sequence)).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("取消后不再投影事件", async () => {
    const runtime = new RuntimeDouble();
    const handle = await runtime.submit(envelope(), { artifactId: "artifact-2", query: "比较", context: { entities: ["510300.SH", "510880.SH"], period: "3Y", benchmark: "000300.SH" } });
    expect((await runtime.cancel(handle, "user_request")).status).toBe("cancelled");
    const events = [];
    for await (const event of runtime.events(handle)) events.push(event);
    expect(events).toHaveLength(0);
  });

  it("事件 hash 对相同 payload 稳定", () => {
    expect(runtimeEvent("r", 0, "run.started", { b: 2, a: 1 }).payloadHash).toBe(runtimeEvent("r", 0, "run.started", { a: 1, b: 2 }).payloadHash);
  });
});
