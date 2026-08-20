export const ALPHABASE_CONTRACT_VERSION = "1" as const;

export type AlphaBaseOperation =
  | "system.getProviderMode"
  | "market.searchSecurities"
  | "market.getSnapshot"
  | "market.getSeries"
  | "market.getDisclosures"
  | "market.getIndexDaily"
  | "market.getLatestTradeDate"
  | "analytics.percentileRank"
  | "analytics.portfolioReplay"
  | "company.buildProfile"
  | "alerts.evaluate";

export type AlphaBaseErrorCode =
  | "INVALID_REQUEST"
  | "UNAUTHORIZED"
  | "CONTRACT_MISMATCH"
  | "IDEMPOTENCY_CONFLICT"
  | "UPSTREAM_FAILURE"
  | "INTERNAL_ERROR"
  | "UNAVAILABLE"
  | "TIMEOUT";

export interface AlphaBaseCallEnvelope {
  contractVersion: typeof ALPHABASE_CONTRACT_VERSION;
  requestId: string;
  caller: "alphax";
  idempotencyKey: string;
  dataCutoff: string;
  capability: "financial-read";
  operation: AlphaBaseOperation;
  input: unknown;
}

export type AlphaBaseCallResult =
  | { ok: true; requestId: string; result: unknown }
  | { ok: false; requestId: string; error: { code: AlphaBaseErrorCode; message: string; retryable: boolean } };

export function isAlphaBaseCallEnvelope(value: unknown): value is AlphaBaseCallEnvelope {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return item.contractVersion === ALPHABASE_CONTRACT_VERSION
    && typeof item.requestId === "string"
    && item.caller === "alphax"
    && typeof item.idempotencyKey === "string"
    && typeof item.dataCutoff === "string"
    && item.capability === "financial-read"
    && typeof item.operation === "string"
    && "input" in item;
}
