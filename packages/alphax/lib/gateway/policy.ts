import type { RunEnvelope, ToolGrant } from "@/lib/runtime/contracts";

export type GatewayRequest = { runId: string; callerScopeHash: string; toolId: string; entityScope: string[]; dataCutoff: string; normalizedInput: Record<string, unknown>; idempotencyKey: string; estimatedCost?: number };
export type GrantUsage = { calls: number; cost: number };
export type PolicyDecision = { allowed: true; grant: ToolGrant } | { allowed: false; code: "RUN_SCOPE_DENIED" | "CAPABILITY_DENIED" | "SCOPE_DENIED" | "DATA_CUTOFF_INVALID" | "BUDGET_EXCEEDED" | "GRANT_EXPIRED" };

export function evaluateToolPolicy(envelope: RunEnvelope, request: GatewayRequest, usage: GrantUsage, now = Date.now()): PolicyDecision {
  if (request.runId !== envelope.runId || request.callerScopeHash !== envelope.userScopeHash) return { allowed: false, code: "RUN_SCOPE_DENIED" };
  const grant = envelope.toolGrants.find((candidate) => candidate.toolId === request.toolId);
  if (!grant) return { allowed: false, code: "CAPABILITY_DENIED" };
  if (new Date(grant.expiresAt).getTime() <= now || new Date(envelope.expiresAt).getTime() <= now) return { allowed: false, code: "GRANT_EXPIRED" };
  if (request.entityScope.some((entity) => !grant.entityScope.includes(entity))) return { allowed: false, code: "SCOPE_DENIED" };
  if (request.dataCutoff > grant.dataCutoff || request.dataCutoff > envelope.dataCutoff) return { allowed: false, code: "DATA_CUTOFF_INVALID" };
  const cost = request.estimatedCost ?? 0;
  if (usage.calls >= grant.maxCalls || usage.calls >= envelope.budget.maxToolCalls || usage.cost + cost > grant.maxCost || usage.cost + cost > envelope.budget.maxCost) return { allowed: false, code: "BUDGET_EXCEEDED" };
  return { allowed: true, grant };
}
