import type { GenerativeAnswer } from "@/lib/genui/contracts";
import { validateGenerativeAnswer } from "@/lib/genui/validate";
import type { ArtifactProposal } from "@/lib/runtime/contracts";

export type FinalGateRule = { rule: string; passed: boolean; code?: string };
export type FinalGateDecision = { status: "accepted" | "degraded" | "rejected"; proposalId: string; artifactId: string; rules: FinalGateRule[]; answer?: GenerativeAnswer };

const forbidden = [["买入", "推荐"], ["卖出", "推荐"], ["稳", "赚"], ["必", "涨"]].map((parts) => parts.join(""));

export function evaluateProposal(proposal: ArtifactProposal): FinalGateDecision {
  const schema = validateGenerativeAnswer(proposal.answer);
  const rules: FinalGateRule[] = [{ rule: "ui-schema", passed: schema.ok, code: schema.ok ? undefined : "UI_SCHEMA_INVALID" }];
  const answer = schema.answer;
  if (!answer) return { status: "rejected", proposalId: proposal.proposalId, artifactId: proposal.artifactId, rules };

  const formalComponents = answer.components.filter((component) => component.persistable && component.type !== "narrative" && component.type !== "parameter_controls");
  const referencesComplete = formalComponents.every((component) => component.financialRef && component.financialRef.calculationId && component.financialRef.factIds.length > 0 && component.financialRef.sourceIds.length > 0 && component.financialRef.asOf);
  rules.push({ rule: "financial-references", passed: Boolean(referencesComplete), code: referencesComplete ? undefined : "UNSOURCED_FORMAL_CLAIM" });
  const copySafe = !forbidden.some((term) => answer.text.some((text) => text.includes(term)) || answer.components.some((component) => JSON.stringify(component.props).includes(term)));
  rules.push({ rule: "compliance-copy", passed: copySafe, code: copySafe ? undefined : "ADVISORY_COPY_REJECTED" });
  const visibleQuality = answer.status !== "ready" || answer.components.every((component) => !component.state || component.state === "ready" || component.fallback.evidenceIds.length > 0);
  rules.push({ rule: "quality-state", passed: visibleQuality, code: visibleQuality ? undefined : "MATERIAL_QUALITY_HIDDEN" });
  const failed = rules.filter((rule) => !rule.passed);
  return { status: failed.length ? "rejected" : "accepted", proposalId: proposal.proposalId, artifactId: proposal.artifactId, rules, answer: failed.length ? undefined : answer };
}
