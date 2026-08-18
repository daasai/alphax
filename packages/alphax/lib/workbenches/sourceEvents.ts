import { createHash } from "node:crypto";
import { getV3State, resetV3Store, saveV3State } from "@/lib/v3Store";
import type { SourceEvent } from "@/lib/v3Types";

export type { SourceEvent } from "@/lib/v3Types";
export function ingestSourceEvent(input: Omit<SourceEvent, "id" | "payloadHash" | "status"> & { payload?: unknown }) {
  const key = `${input.userId}:${input.provider}:${input.externalKey}`;
  const payloadHash = createHash("sha256").update(JSON.stringify(input.payload ?? input.entityRefs)).digest("hex");
  const state = getV3State();
  const existing = state.sourceEvents.find((item) => `${item.userId}:${item.provider}:${item.externalKey}` === key);
  if (existing) {
    if (existing.payloadHash !== payloadHash) return { event: { ...existing, status: "conflict" as const }, duplicate: false, conflict: true, outOfOrder: false };
    return { event: existing, duplicate: true, conflict: false, outOfOrder: false };
  }
  const latest = state.sourceEvents.filter((item) => item.userId === input.userId && item.provider === input.provider && item.entityRefs.some((entity) => input.entityRefs.includes(entity))).sort((a, b) => b.asOf.localeCompare(a.asOf))[0];
  if (latest && input.asOf < latest.asOf) return { event: { ...latest, status: "out_of_order" as const }, duplicate: false, conflict: false, outOfOrder: true };
  const event: SourceEvent = { id: `event-${crypto.randomUUID()}`, userId: input.userId, provider: input.provider, externalKey: input.externalKey, eventType: input.eventType, entityRefs: input.entityRefs, asOf: input.asOf, payloadHash, status: "accepted" };
  saveV3State({ ...state, sourceEvents: [...state.sourceEvents, event] }); return { event, duplicate: false, conflict: false, outOfOrder: false };
}

export function resetSourceEvents() { resetV3Store(); }
