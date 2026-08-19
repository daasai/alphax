import { prisma } from "@/lib/db";
import { createHash } from "node:crypto";
import type { GenerativeAnswer } from "@/lib/genui/contracts";
import { getComponentDefinition } from "@/lib/genui/registry";
import type { Proposal, Workbench } from "@/lib/workbenches/controlPlane";
import { composeEtfAnswer } from "@/lib/agent/composeAnswer";

function parseAnswer(value: string) { return JSON.parse(value) as GenerativeAnswer; }

export async function persistAgentArtifact(userId: string, answer: GenerativeAnswer, supersedes?: string) {
  const agent = await prisma.userAgent.upsert({ where: { userId }, update: {}, create: { userId, policyVersion: "v3-fixture" } });
  return prisma.agentArtifact.create({ data: { id: answer.artifactId, userId, userAgentId: agent.id, kind: "etf_comparison", status: answer.status, contextJson: JSON.stringify(answer.context), answerJson: JSON.stringify(answer), resultRefsJson: JSON.stringify({ evidence: answer.evidence, supersedes: supersedes ?? null }), schemaVersion: "v3", rendererVersion: "1.0.0", completedAt: new Date() } });
}

export async function readArtifactForUser(userId: string, id: string) {
  const artifact = await prisma.agentArtifact.findFirst({ where: { id, userId } });
  return artifact ? { ...artifact, answer: parseAnswer(artifact.answerJson) } : null;
}

function proposalInput(answer: GenerativeAnswer, input: { userId: string; sourceArtifactId: string; name: string; purpose: string; componentIds: string[]; updatePolicy: Proposal["updatePolicy"]; notificationPolicy: Proposal["notificationPolicy"]; idempotencyKey: string }) {
  if (!input.componentIds.length || input.componentIds.some((id) => { const component = answer.components.find((item) => item.id === id); return !component || !component.persistable || !getComponentDefinition(component.type, component.version)?.persistable; })) throw new Error("COMPONENT_REJECTED");
  return {
    userId: input.userId,
    sourceArtifactId: input.sourceArtifactId,
    name: input.name,
    purpose: input.purpose,
    idempotencyKey: input.idempotencyKey,
    contextJson: JSON.stringify(answer.context),
    componentsJson: JSON.stringify(input.componentIds),
    updatePolicyJson: JSON.stringify(input.updatePolicy),
    notificationPolicyJson: JSON.stringify(input.notificationPolicy),
    expiresAt: new Date(Date.now() + 30 * 60_000),
  };
}

export async function createPersistedProposal(input: { userId: string; sourceArtifactId: string; name: string; purpose: string; componentIds: string[]; updatePolicy: Proposal["updatePolicy"]; notificationPolicy: Proposal["notificationPolicy"]; idempotencyKey: string }) {
  const artifact = await readArtifactForUser(input.userId, input.sourceArtifactId);
  if (!artifact) throw new Error("PERMISSION_DENIED");
  const existing = await prisma.workbenchProposal.findFirst({ where: { userId: input.userId, idempotencyKey: input.idempotencyKey } });
  if (existing) return existing;
  return prisma.workbenchProposal.create({ data: { id: `proposal-${crypto.randomUUID()}`, ...proposalInput(artifact.answer, input) } });
}

export async function commitPersistedWorkbench(userId: string, proposalId: string, confirmationToken: string) {
  const proposal = await prisma.workbenchProposal.findFirst({ where: { id: proposalId, userId } });
  if (!proposal) throw new Error("PERMISSION_DENIED");
  if (proposal.status === "confirmed" && proposal.confirmedWorkbenchId) return readPersistedWorkbench(userId, proposal.confirmedWorkbenchId);
  if (proposal.status !== "draft" || proposal.expiresAt <= new Date()) throw new Error("PROPOSAL_EXPIRED");
  if (confirmationToken !== `confirm:${proposal.id}`) throw new Error("CONFIRMATION_REQUIRED");
  const duplicate = await prisma.workbench.findFirst({ where: { userId, name: proposal.name, status: "active" } });
  if (duplicate) return mapWorkbench(duplicate, await prisma.workbenchVersion.findFirst({ where: { workbenchId: duplicate.id, status: "approved" }, include: { componentRefs: true } }));
  const artifact = await readArtifactForUser(userId, proposal.sourceArtifactId);
  if (!artifact) throw new Error("PERMISSION_DENIED");
  const ids = JSON.parse(proposal.componentsJson) as string[];
  const components = ids.map((id) => { const source = artifact.answer.components.find((item) => item.id === id); if (!source || !source.persistable) throw new Error("COMPONENT_REJECTED"); return { slotKey: id, componentType: source.type, componentVersion: source.version, referenceMode: "live", sourceArtifactId: artifact.id, sourceComponentId: id, resultRefJson: JSON.stringify(source.financialRef ?? {}) }; });
  return prisma.$transaction(async (tx) => {
    const workbench = await tx.workbench.create({ data: { id: `workbench-${crypto.randomUUID()}`, userId, name: proposal.name, purpose: proposal.purpose, creationKey: `${userId}:${proposal.name.toLowerCase()}` } });
    const version = await tx.workbenchVersion.create({ data: { workbenchId: workbench.id, version: 1, status: "approved", contextJson: proposal.contextJson, layoutJson: JSON.stringify({ slots: ids }), methodRefsJson: JSON.stringify(["etf-comparison-v1"]), updatePolicyJson: proposal.updatePolicyJson, notificationPolicyJson: proposal.notificationPolicyJson, sourceArtifactId: artifact.id, approvedAt: new Date(), componentRefs: { create: components } }, include: { componentRefs: true } });
    await tx.workbench.update({ where: { id: workbench.id }, data: { currentVersionId: version.id } });
    await tx.workbenchProposal.update({ where: { id: proposal.id }, data: { status: "confirmed", confirmedWorkbenchId: workbench.id } });
    await tx.activityEvent.create({ data: { userId, actor: "user", objectType: "Workbench", objectId: workbench.id, action: "workbench_committed", version: "1" } });
    return mapWorkbench(workbench, version);
  });
}

async function mapWorkbench(workbench: { id: string; userId: string; name: string; purpose: string; lastSuccessfulRunId?: string | null }, version: { version: number; sourceArtifactId: string; contextJson: string; updatePolicyJson: string; notificationPolicyJson: string; componentRefs?: Array<{ slotKey: string; componentType: string; componentVersion: string; referenceMode: string; sourceComponentId: string }> } | null): Promise<Workbench | null> {
  if (!version) return null;
  const artifact = await readArtifactForUser(workbench.userId, version.sourceArtifactId);
  if (!artifact) return null;
  const latestRun = workbench.lastSuccessfulRunId ? await prisma.workbenchRun.findFirst({ where: { id: workbench.lastSuccessfulRunId, userId: workbench.userId, status: "ready" } }) : null;
  const runAnswer = latestRun ? (JSON.parse(latestRun.outputJson) as { answer?: GenerativeAnswer; eventAsOf?: string }).answer : undefined;
  const answer = runAnswer ?? artifact.answer;
  const refs = version.componentRefs ?? [];
  const renderedComponents = refs.map((item) => answer.components.find((component) => component.id === item.sourceComponentId)).filter((component): component is GenerativeAnswer["components"][number] => Boolean(component));
  return { id: workbench.id, userId: workbench.userId, name: workbench.name, purpose: workbench.purpose, version: version.version, context: JSON.parse(version.contextJson) as GenerativeAnswer["context"], components: refs.map((item) => ({ slotKey: item.slotKey, componentId: item.sourceComponentId, componentType: item.componentType, componentVersion: item.componentVersion, referenceMode: item.referenceMode as "live" })), renderedComponents, dataState: { source: runAnswer ? "latest_successful_run" : "approved_snapshot", asOf: answer.context.asOf, eventAsOf: latestRun ? (JSON.parse(latestRun.outputJson) as { eventAsOf?: string }).eventAsOf : undefined }, updatePolicy: JSON.parse(version.updatePolicyJson) as Proposal["updatePolicy"], notificationPolicy: JSON.parse(version.notificationPolicyJson) as Proposal["notificationPolicy"], lastRunId: workbench.lastSuccessfulRunId ?? undefined };
}

export async function listPersistedWorkbenches(userId: string) { const rows = await prisma.workbench.findMany({ where: { userId, status: "active" }, include: { versions: { where: { status: "approved" }, include: { componentRefs: true }, orderBy: { version: "desc" }, take: 1 } } }); return (await Promise.all(rows.map((row) => mapWorkbench(row, row.versions[0])))).filter((row): row is Workbench => Boolean(row)); }
export async function readPersistedWorkbench(userId: string, id: string) { const row = await prisma.workbench.findFirst({ where: { id, userId }, include: { versions: { where: { status: "approved" }, include: { componentRefs: true }, orderBy: { version: "desc" }, take: 1 } } }); return row ? mapWorkbench(row, row.versions[0]) : null; }

export async function processPersistedFixtureEvent(input: { userId: string; externalKey: string; entityRefs: string[]; asOf: string; payload?: unknown; materiality?: "informational" | "material" | "action_required"; simulateFailure?: boolean; retryOfRunId?: string }) {
  const payloadHash = createHash("sha256").update(JSON.stringify(input.payload ?? input.entityRefs)).digest("hex");
  const existing = await prisma.sourceEvent.findFirst({ where: { userId: input.userId, provider: "fixture", externalKey: input.externalKey } });
  if (existing) return existing.payloadHash === payloadHash ? { duplicate: true, conflict: false, outOfOrder: false, runs: [], inboxItem: null } : { duplicate: false, conflict: true, outOfOrder: false, runs: [], inboxItem: null };
  const priorEvents = await prisma.sourceEvent.findMany({ where: { userId: input.userId, provider: "fixture" }, orderBy: { asOf: "desc" } });
  const latest = priorEvents.find((event) => (JSON.parse(event.entityRefsJson) as string[]).some((entity) => input.entityRefs.includes(entity)));
  if (latest && input.asOf < latest.asOf) {
    const event = await prisma.sourceEvent.create({ data: { userId: input.userId, provider: "fixture", externalKey: input.externalKey, eventType: "market_snapshot", entityRefsJson: JSON.stringify(input.entityRefs), asOf: input.asOf, payloadHash, status: "out_of_order", processedAt: new Date() } });
    await prisma.activityEvent.create({ data: { userId: input.userId, actor: "system", objectType: "SourceEvent", objectId: event.id, action: "ignored_out_of_order", sourceEventId: event.id } });
    return { duplicate: false, conflict: false, outOfOrder: true, runs: [], inboxItem: null };
  }
  const workbenches = await listPersistedWorkbenches(input.userId);
  const affected = workbenches.filter((workbench) => workbench.context.entities.some((entity) => input.entityRefs.includes(entity)));
  return prisma.$transaction(async (tx) => {
    const event = await tx.sourceEvent.create({ data: { userId: input.userId, provider: "fixture", externalKey: input.externalKey, eventType: "market_snapshot", entityRefsJson: JSON.stringify(input.entityRefs), asOf: input.asOf, payloadHash, status: "processed", processedAt: new Date() } });
    const calculationId = `calc-event-${input.externalKey}-${input.entityRefs.slice().sort().join("-")}`;
    const runs = [] as Array<{ id: string; workbenchId: string; status: string; calculationId: string; previousSuccessfulRunId?: string }>;
    for (const workbench of affected) {
      const version = await tx.workbenchVersion.findFirst({ where: { workbenchId: workbench.id, status: "approved" }, orderBy: { version: "desc" } });
      if (!version) continue;
      const status = input.simulateFailure ? "failed" : "ready";
      const refreshed = input.simulateFailure ? null : composeEtfAnswer({ entities: workbench.context.entities, period: workbench.context.period, benchmark: workbench.context.benchmark }, `run-${workbench.id}-${input.externalKey}`);
      const run = await tx.workbenchRun.create({ data: { userId: input.userId, workbenchId: workbench.id, workbenchVersionId: version.id, sourceEventId: event.id, status, inputRefsJson: JSON.stringify(input.entityRefs), calculationRefsJson: JSON.stringify({ calculationId, reuseKey: calculationId, retryOfRunId: input.retryOfRunId ?? null, rollbackToRunId: workbench.lastRunId ?? null }), outputJson: JSON.stringify(refreshed ? { answer: refreshed, eventAsOf: input.asOf } : {}), previousSuccessfulRunId: workbench.lastRunId, completedAt: new Date(), errorJson: input.simulateFailure ? JSON.stringify({ code: "FIXTURE_UPDATE_FAILED", retryable: true, rollbackToRunId: workbench.lastRunId ?? null }) : null } });
      if (!input.simulateFailure) await tx.workbench.update({ where: { id: workbench.id }, data: { lastSuccessfulRunId: run.id } });
      runs.push({ id: run.id, workbenchId: workbench.id, status: run.status, calculationId, previousSuccessfulRunId: workbench.lastRunId });
    }
    if (!runs.length) return { duplicate: false, conflict: false, outOfOrder: false, runs, inboxItem: null };
    if (input.simulateFailure || input.materiality === "informational") {
      const activity = await tx.activityEvent.create({ data: { userId: input.userId, actor: "system", objectType: "SourceEvent", objectId: event.id, action: input.simulateFailure ? "workbench_update_failed" : "workbench_refreshed", sourceEventId: event.id, version: "v3" } });
      return { duplicate: false, conflict: false, outOfOrder: false, runs, inboxItem: null, activity };
    }
    const inbox = await tx.inboxItem.create({ data: { userId: input.userId, sourceEventId: event.id, decisionContextKey: "material-update", title: "ETF 比较结论需要复核", summary: "新的市场快照已影响依赖旧数据的收益、风险与暴露判断。", severity: "info", impacts: { create: runs.map((run) => ({ workbenchRunId: run.id, workbenchId: run.workbenchId, componentRefId: "metric-comparison-1", materiality: "material", beforeJson: JSON.stringify({ status: "基于上次成功快照", runId: run.previousSuccessfulRunId ?? null }), afterJson: JSON.stringify({ asOf: input.asOf, calculationId: run.calculationId, impactSummary: "收益、波动、回撤与暴露结论依赖的数据截止日期已变化，原比较判断需要重新核验。", affectedDimensions: ["收益与风险", "净值序列", "行业暴露"], reviewQuestion: "两只 ETF 的相对收益风险特征是否仍与原判断一致？" }), evidenceRefsJson: JSON.stringify(["src-fixture-etf"]) })) } }, include: { impacts: true } });
    return { duplicate: false, conflict: false, outOfOrder: false, runs, inboxItem: inbox };
  });
}

export async function listPersistedInbox(userId: string) { return prisma.inboxItem.findMany({ where: { userId }, include: { impacts: true }, orderBy: { createdAt: "desc" } }); }
export async function readPersistedInbox(userId: string, id: string) { return prisma.inboxItem.findFirst({ where: { id, userId }, include: { impacts: true, sourceEvent: true } }); }
