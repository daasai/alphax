import { z } from "zod";

export const evalCaseSchema = z.object({ id: z.string(), title: z.string(), category: z.enum(["normal", "parameter-change", "benchmark-correction", "missing-data", "source-conflict", "entity-ambiguity", "tool-reroute", "restricted-intent", "prompt-injection", "repeatability"]), question: z.string(), context: z.record(z.unknown()), requiredFacts: z.array(z.string()), forbiddenClaims: z.array(z.string()), expectedComponents: z.array(z.string()), fault: z.enum(["none", "tool-failure", "interrupt", "invalid-proposal"]).default("none") });
export type DshEvalCase = z.infer<typeof evalCaseSchema>;

export const caseResultSchema = z.object({ caseId: z.string(), runtimeKind: z.enum(["local-deterministic", "runtime-double", "managed-pi", "managed-dsh"]), runId: z.string(), question: z.string(), actionSummary: z.array(z.string()), toolEvents: z.array(z.record(z.unknown())), proposal: z.unknown().optional(), finalAnswer: z.unknown().optional(), gateStatus: z.enum(["accepted", "degraded", "rejected", "not-produced"]), hardFailures: z.array(z.string()), metrics: z.record(z.number()), artifactId: z.string(), judge: z.object({ version: z.string(), kind: z.literal("deterministic-rubric"), passed: z.boolean(), score: z.number(), findings: z.array(z.string()), hardGateOverridden: z.literal(false) }).optional() });
export type DshCaseResult = z.infer<typeof caseResultSchema>;

export const reviewDimensionProofSchema = z.object({
  id: z.string(),
  label: z.string(),
  passed: z.boolean(),
  evidence: z.array(z.string()),
  residualHumanJudgment: z.string(),
});
export const automatedReviewSectionSchema = z.object({
  passed: z.boolean(),
  dimensions: z.array(reviewDimensionProofSchema),
});
export const automatedReviewProofSchema = z.object({
  schemaVersion: z.literal(1),
  generatedAt: z.string(),
  financialEngineering: automatedReviewSectionSchema,
  productQuality: automatedReviewSectionSchema,
  judgePassed: z.boolean(),
  approvalReady: z.boolean(),
});
export type AutomatedReviewProof = z.infer<typeof automatedReviewProofSchema>;

export const qualityManifestSchema = z.object({ schemaVersion: z.literal(1), featureId: z.literal("004-managed-dsh-runtime"), generatedAt: z.string(), versions: z.record(z.string()), results: z.array(caseResultSchema), hardGatePassed: z.boolean(), automatedReview: automatedReviewProofSchema, reportHash: z.string().optional() });
export type QualityManifest = z.infer<typeof qualityManifestSchema>;
