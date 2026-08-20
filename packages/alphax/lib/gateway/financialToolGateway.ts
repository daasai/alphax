import { randomUUID } from "node:crypto";
import { compareEtfSeries, getFixtureBenchmark, getFixtureEtfInput } from "@/lib/alphabase/client";
import type { EtfComparisonRequest } from "@/lib/alphabase/client";
import { stableHash, type RunEnvelope } from "@/lib/runtime/contracts";
import { InMemoryGatewayAudit } from "@/lib/gateway/audit";
import { evaluateToolPolicy, type GatewayRequest, type GrantUsage } from "@/lib/gateway/policy";

type GatewayResult = { invocationId: string; idempotentReplay: boolean; output: unknown; referenceIds: string[] };

export class FinancialToolGateway {
  private readonly usage = new Map<string, GrantUsage>();
  private readonly receipts = new Map<string, { inputHash: string; result: GatewayResult }>();
  constructor(private readonly audit = new InMemoryGatewayAudit()) {}

  execute(envelope: RunEnvelope, request: GatewayRequest): GatewayResult {
    const started = Date.now();
    const inputHash = stableHash({ toolId: request.toolId, entityScope: request.entityScope, dataCutoff: request.dataCutoff, normalizedInput: request.normalizedInput });
    const existing = this.receipts.get(request.idempotencyKey);
    if (existing) {
      if (existing.inputHash !== inputHash) throw new Error("IDEMPOTENCY_CONFLICT");
      return { ...existing.result, idempotentReplay: true };
    }
    const usageKey = `${envelope.runId}:${request.toolId}`;
    const usage = this.usage.get(usageKey) ?? { calls: 0, cost: 0 };
    const decision = evaluateToolPolicy(envelope, request, usage);
    const invocationId = randomUUID();
    if (!decision.allowed) {
      this.audit.append({ invocationId, runId: request.runId, toolId: request.toolId, inputHash, idempotencyKey: request.idempotencyKey, decision: "denied", code: decision.code, recordedAt: new Date().toISOString() });
      throw new Error(decision.code);
    }
    try {
      const { output, referenceIds } = this.dispatch(request);
      const result = { invocationId, idempotentReplay: false, output, referenceIds };
      this.receipts.set(request.idempotencyKey, { inputHash, result });
      this.usage.set(usageKey, { calls: usage.calls + 1, cost: usage.cost + (request.estimatedCost ?? 0) });
      this.audit.append({ invocationId, runId: request.runId, toolId: request.toolId, inputHash, idempotencyKey: request.idempotencyKey, decision: "completed", referenceIds, durationMs: Date.now() - started, recordedAt: new Date().toISOString() });
      return result;
    } catch (error) {
      this.audit.append({ invocationId, runId: request.runId, toolId: request.toolId, inputHash, idempotencyKey: request.idempotencyKey, decision: "failed", code: error instanceof Error ? error.message : "TOOL_FAILED", durationMs: Date.now() - started, recordedAt: new Date().toISOString() });
      throw error;
    }
  }

  auditRecords(runId: string) { return this.audit.list(runId); }

  private dispatch(request: GatewayRequest): { output: unknown; referenceIds: string[] } {
    if (request.toolId !== "compare_etf") throw new Error("TOOL_NOT_IMPLEMENTED");
    const input = request.normalizedInput as unknown as EtfComparisonRequest;
    const series = input.entities.map((entity) => getFixtureEtfInput(entity, input));
    if (series.some((item) => !item)) throw new Error("ENTITY_UNSUPPORTED");
    const benchmark = getFixtureBenchmark(input.benchmark, input);
    const source = { id: "src-fixture-etf", provider: "fixture", dataset: "etf-comparison", title: "ETF 比较 Fixture", asOf: benchmark.at(-1)?.date, licenseNote: "仅用于本地验收，无外网" };
    const output = compareEtfSeries(input, series.filter((item): item is NonNullable<typeof item> => Boolean(item)), benchmark, [], [source]);
    return { output, referenceIds: [output.calculationId, ...output.facts.map((fact) => fact.id), ...output.sources.map((item) => item.id)] };
  }
}
