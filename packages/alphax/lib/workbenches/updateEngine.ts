import type { Workbench } from "./controlPlane";
import { routeWorkbenchImpacts, type Impact } from "@/lib/inbox/router";
import { ingestSourceEvent } from "./sourceEvents";

export function processFixtureEvent(input: { userId: string; provider: string; externalKey: string; entityRefs: string[]; asOf: string; workbenches: Workbench[]; payload?: unknown }) {
  const receipt = ingestSourceEvent({ ...input, eventType: "market_snapshot" });
  if (receipt.duplicate || receipt.conflict || receipt.outOfOrder) return { ...receipt, runs: [], inboxItem: null };
  const affected = input.workbenches.filter((workbench) => workbench.userId === input.userId && workbench.context.entities.some((entity) => input.entityRefs.includes(entity)));
  const calculationId = `calc-event-${input.externalKey}-${input.entityRefs.join("-")}`;
  const runs = affected.map((workbench) => ({ id: `run-${crypto.randomUUID()}`, workbenchId: workbench.id, status: "ready" as const, calculationId, previousSuccessfulRunId: workbench.lastRunId }));
  const impacts: Impact[] = runs.map((run) => ({ workbenchId: run.workbenchId, workbenchRunId: run.id, componentRefId: "metric-comparison-1", materiality: "material", before: { asOf: input.asOf }, after: { asOf: input.asOf, calculationId }, evidenceRefs: ["src-fixture-etf"] }));
  const routed = routeWorkbenchImpacts({ userId: input.userId, sourceEventId: receipt.event.id, impacts });
  return { ...receipt, runs, inboxItem: routed.inboxItem };
}
