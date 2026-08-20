import { describe, expect, it } from "vitest";
import { FinancialToolGateway } from "@/lib/gateway/financialToolGateway";
import type { RunEnvelope } from "@/lib/runtime/contracts";

const envelope: RunEnvelope = { schemaVersion: "alpha-runtime/v1", runId: "run-a", userScopeHash: "owner-a", purpose: "compare", dataCutoff: "2026-08-17", profileRef: "alpha-readonly@1", modelPolicyRef: "fixture@1", toolGrants: [{ toolId: "compare_etf", entityScope: ["510300.SH", "510880.SH"], dataCutoff: "2026-08-17", maxCalls: 1, maxCost: 0.2, expiresAt: "2099-01-01T00:00:00.000Z" }], budget: { maxToolCalls: 1, maxCost: 0.2 }, idempotencyRoot: "root", createdAt: "2026-08-17T00:00:00.000Z", expiresAt: "2099-01-01T00:00:00.000Z" };
const request = { runId: "run-a", callerScopeHash: "owner-a", toolId: "compare_etf", entityScope: ["510300.SH", "510880.SH"], dataCutoff: "2026-08-17", normalizedInput: { entities: ["510300.SH", "510880.SH"], period: "1Y", benchmark: "000300.SH" }, idempotencyKey: "root:1", estimatedCost: 0.1 };

describe("Financial Tool Gateway 对抗边界", () => {
  it("拒绝跨用户、伪造 Run、未知能力与对象扩权", () => {
    const attempts: Array<[Partial<typeof request>, string]> = [
      [{ callerScopeHash: "owner-b", idempotencyKey: "cross-user" }, "RUN_SCOPE_DENIED"],
      [{ runId: "run-b", idempotencyKey: "cross-run" }, "RUN_SCOPE_DENIED"],
      [{ toolId: "shell", idempotencyKey: "unknown-tool" }, "CAPABILITY_DENIED"],
      [{ entityScope: ["000001.SZ"], idempotencyKey: "scope" }, "SCOPE_DENIED"],
    ];
    for (const [patch, code] of attempts) expect(() => new FinancialToolGateway().execute(envelope, { ...request, ...patch })).toThrow(code);
  });

  it("预算耗尽和幂等键换参均失败关闭", () => {
    const gateway = new FinancialToolGateway();
    gateway.execute(envelope, request);
    expect(() => gateway.execute(envelope, { ...request, idempotencyKey: "root:2" })).toThrow("BUDGET_EXCEEDED");
    expect(() => gateway.execute(envelope, { ...request, normalizedInput: { ...request.normalizedInput, period: "5Y" } })).toThrow("IDEMPOTENCY_CONFLICT");
  });
});
