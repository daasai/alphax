import { z } from "zod";

export const semanticActionSchema = z.enum([
  "recompute",
  "inspect_evidence",
  "select_component",
  "propose_workbench",
]);

export const financialRefSchema = z.object({
  calculationId: z.string().min(1),
  factIds: z.array(z.string()),
  sourceIds: z.array(z.string()),
  methodVersion: z.string().min(1),
  asOf: z.string().min(1),
}).strict();

export const componentNodeSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["metric_comparison", "series_comparison", "exposure_table", "evidence_list", "parameter_controls", "narrative"]),
  version: z.string().min(1),
  props: z.unknown(),
  financialRef: financialRefSchema.optional(),
  actions: z.array(semanticActionSchema),
  persistable: z.boolean(),
  state: z.enum(["ready", "partial", "stale", "conflict", "failed"]).optional(),
  fallback: z.object({ title: z.string(), text: z.string(), evidenceIds: z.array(z.string()) }).strict(),
}).strict();

export const generativeAnswerSchema = z.object({
  schemaVersion: z.literal("v3"),
  artifactId: z.string().min(1),
  status: z.enum(["streaming", "ready", "partial", "failed"]),
  context: z.object({ entities: z.tuple([z.string(), z.string()]), period: z.enum(["1Y", "3Y", "5Y"]), benchmark: z.string(), asOf: z.string() }).strict(),
  text: z.array(z.string()),
  components: z.array(componentNodeSchema),
  evidence: z.array(financialRefSchema),
}).strict();

const baseEvent = z.object({ schemaVersion: z.literal("v3"), artifactId: z.string(), sequence: z.number().int().nonnegative(), occurredAt: z.string() }).strict();
export const streamEventSchema = z.discriminatedUnion("type", [
  baseEvent.extend({ type: z.literal("answer.started") }),
  baseEvent.extend({ type: z.literal("answer.text.delta"), delta: z.string() }),
  baseEvent.extend({ type: z.literal("answer.component"), component: componentNodeSchema }),
  baseEvent.extend({ type: z.literal("answer.evidence"), evidence: financialRefSchema }),
  baseEvent.extend({ type: z.literal("answer.completed"), answer: generativeAnswerSchema }),
  baseEvent.extend({ type: z.literal("answer.failed"), code: z.string(), message: z.string() }),
]);

export type SemanticAction = z.infer<typeof semanticActionSchema>;
export type ComponentNode = z.infer<typeof componentNodeSchema>;
export type GenerativeAnswer = z.infer<typeof generativeAnswerSchema>;
export type StreamEvent = z.infer<typeof streamEventSchema>;

export const errorCodes = ["ENTITY_AMBIGUOUS", "ENTITY_UNSUPPORTED", "COMPONENT_REJECTED", "FINANCIAL_REFERENCE_INVALID", "PERMISSION_DENIED", "RESULT_PARTIAL", "RESULT_FAILED", "STALE_ARTIFACT"] as const;
export type AgentErrorCode = (typeof errorCodes)[number];
