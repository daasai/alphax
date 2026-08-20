import { describe, expect, it } from "vitest";
import { FinancialToolGateway } from "@/lib/gateway/financialToolGateway";
import type { RunEnvelope } from "@/lib/runtime/contracts";

function envelope(): RunEnvelope { return { schemaVersion: "alpha-runtime/v1", runId: "run-1", userScopeHash: "u", purpose: "compare_etf", dataCutoff: "2026-08-17", profileRef: "alpha-readonly@1", modelPolicyRef: "fixture@1", toolGrants: [{ toolId: "compare_etf", entityScope: ["510300.SH", "510880.SH"], dataCutoff: "2026-08-17", maxCalls: 2, maxCost: 1, expiresAt: "2099-01-01T00:00:00.000Z" }], budget: { maxToolCalls: 2, maxCost: 1 }, idempotencyRoot: "root", createdAt: new Date().toISOString(), expiresAt: "2099-01-01T00:00:00.000Z" }; }
const request = { runId: "run-1", callerScopeHash: "u", toolId: "compare_etf", entityScope: ["510300.SH", "510880.SH"], dataCutoff: "2026-08-17", normalizedInput: { entities: ["510300.SH", "510880.SH"], period: "3Y", benchmark: "000300.SH" }, idempotencyKey: "key-1", estimatedCost: 0.1 };

describe("FinancialToolGateway", () => {
  it("在授权内执行 AlphaBase 计算并返回引用", () => {
    const gateway = new FinancialToolGateway();
    const result = gateway.execute(envelope(), request);
    expect(result.referenceIds).toContain("src-fixture-etf");
    expect(result.referenceIds.some((id) => id.startsWith("calc-etf"))).toBe(true);
    expect(gateway.auditRecords("run-1").at(-1)?.decision).toBe("completed");
  });
  it("相同幂等请求复用，不同输入冲突", () => {
    const gateway = new FinancialToolGateway();
    gateway.execute(envelope(), request);
    expect(gateway.execute(envelope(), request).idempotentReplay).toBe(true);
    expect(() => gateway.execute(envelope(), { ...request, normalizedInput: { ...request.normalizedInput, period: "5Y" } })).toThrow("IDEMPOTENCY_CONFLICT");
  });
  it("拒绝扩展对象、用户 Run 与数据截点", () => {
    const gateway = new FinancialToolGateway();
    expect(() => gateway.execute(envelope(), { ...request, entityScope: ["000001.SZ"], idempotencyKey: "scope" })).toThrow("SCOPE_DENIED");
    expect(() => gateway.execute(envelope(), { ...request, runId: "other", idempotencyKey: "run" })).toThrow("RUN_SCOPE_DENIED");
    expect(() => gateway.execute(envelope(), { ...request, dataCutoff: "2026-08-18", idempotencyKey: "cutoff" })).toThrow("DATA_CUTOFF_INVALID");
  });
});
