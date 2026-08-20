export type GatewayAuditRecord = { invocationId: string; runId: string; toolId: string; inputHash: string; idempotencyKey: string; decision: "allowed" | "denied" | "completed" | "failed"; code?: string; referenceIds?: string[]; durationMs?: number; recordedAt: string };

export class InMemoryGatewayAudit {
  private readonly records: GatewayAuditRecord[] = [];
  append(record: GatewayAuditRecord) { this.records.push(Object.freeze({ ...record })); }
  list(runId: string) { return this.records.filter((record) => record.runId === runId).map((record) => ({ ...record })); }
}
