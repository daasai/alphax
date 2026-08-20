import type { Proposal, Workbench } from "@/lib/v3Types";
import { getComponentDefinition } from "@/lib/genui/registry";
import { getArtifactForUser, getV3State, resetV3Store, saveV3State } from "@/lib/v3Store";

export type { Proposal, Workbench } from "@/lib/v3Types";

function assertArtifactComponents(userId: string, sourceArtifactId: string, componentIds: string[]) {
  const artifact = getArtifactForUser(userId, sourceArtifactId);
  if (!artifact) throw new Error("PERMISSION_DENIED");
  if (!componentIds.length || componentIds.some((id) => {
    const component = artifact.answer.components.find((item) => item.id === id);
    if (!component || !component.persistable) return true;
    return !getComponentDefinition(component.type, component.version)?.persistable;
  })) throw new Error("COMPONENT_REJECTED");
  return artifact;
}

export function createProposalFromArtifact(input: { userId: string; sourceArtifactId: string; name: string; purpose: string; componentIds: string[]; updatePolicy: Proposal["updatePolicy"]; notificationPolicy: Proposal["notificationPolicy"]; idempotencyKey: string }) {
  const artifact = assertArtifactComponents(input.userId, input.sourceArtifactId, input.componentIds);
  const state = getV3State();
  const existing = state.proposals.find((item) => item.userId === input.userId && item.idempotencyKey === input.idempotencyKey);
  if (existing) return existing;
  const proposal: Proposal = { ...input, id: `proposal-${crypto.randomUUID()}`, context: artifact.answer.context, status: "draft", expiresAt: new Date(Date.now() + 30 * 60_000).toISOString() };
  saveV3State({ ...state, proposals: [...state.proposals, proposal] }); return proposal;
}

export function createProposal(input: Omit<Proposal, "id" | "status" | "expiresAt">) { return createProposalFromArtifact(input); }

export function cancelProposal(userId: string, proposalId: string) {
  const state = getV3State();
  const proposal = state.proposals.find((item) => item.id === proposalId);
  if (!proposal || proposal.userId !== userId) throw new Error("PERMISSION_DENIED");
  if (proposal.status !== "draft") throw new Error("PROPOSAL_NOT_DRAFT");
  const cancelled = { ...proposal, status: "cancelled" as const };
  saveV3State({ ...state, proposals: state.proposals.map((item) => item.id === proposalId ? cancelled : item) });
  return cancelled;
}

export function confirmProposal(userId: string, proposalId: string, confirmationToken: string) {
  const state = getV3State();
  const proposal = state.proposals.find((item) => item.id === proposalId);
  if (!proposal || proposal.userId !== userId) throw new Error("PERMISSION_DENIED");
  const existing = state.workbenches.find((item) => item.userId === userId && item.name.trim().toLowerCase() === proposal.name.trim().toLowerCase());
  if (proposal.status === "confirmed" && existing) return existing;
  if (proposal.status !== "draft" || new Date(proposal.expiresAt) <= new Date()) throw new Error("PROPOSAL_EXPIRED");
  if (confirmationToken !== `confirm:${proposal.id}`) throw new Error("CONFIRMATION_REQUIRED");
  if (existing) return existing;
  const artifact = assertArtifactComponents(userId, proposal.sourceArtifactId, proposal.componentIds);
  const components = proposal.componentIds.map((componentId) => {
    const source = artifact.answer.components.find((component) => component.id === componentId)!;
    return { slotKey: componentId, componentId, componentType: source.type, componentVersion: source.version, referenceMode: "live" as const };
  });
  const renderedComponents = proposal.componentIds.map((id) => artifact.answer.components.find((component) => component.id === id)!).filter(Boolean);
  const workbench: Workbench = { id: `workbench-${crypto.randomUUID()}`, userId, name: proposal.name.trim(), purpose: proposal.purpose, version: 1, context: proposal.context, components, renderedComponents, dataState: { source: "approved_snapshot", asOf: artifact.answer.context.asOf }, updatePolicy: proposal.updatePolicy, notificationPolicy: proposal.notificationPolicy };
  saveV3State({ ...state, proposals: state.proposals.map((item) => item.id === proposal.id ? { ...item, status: "confirmed" as const } : item), workbenches: [...state.workbenches, workbench], activity: [...state.activity, { id: `activity-${crypto.randomUUID()}`, userId, sourceEventId: proposal.id, action: "workbench_committed" }] });
  return workbench;
}

export function listWorkbenches(userId: string) { return getV3State().workbenches.filter((item) => item.userId === userId); }
export function getWorkbench(userId: string, id: string) { return getV3State().workbenches.find((item) => item.id === id && item.userId === userId) ?? null; }
export function resetControlPlane() { resetV3Store(); }
