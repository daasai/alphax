import { beforeEach, describe, expect, it } from "vitest";
import { composeEtfAnswer } from "@/lib/agent/composeAnswer";
import { cancelProposal, confirmProposal, createProposal, listWorkbenches, resetControlPlane } from "@/lib/workbenches/controlPlane";
import { getV3State } from "@/lib/v3Store";
import { saveArtifact } from "@/lib/v3Store";

describe("V3 工作台提案与提交边界", () => {
  beforeEach(() => resetControlPlane());

  it("未确认前不产生工作台，确认后只创建一个版本并保持 live 引用", () => {
    const answer = composeEtfAnswer({ entities: ["510300.SH", "510880.SH"], period: "3Y", benchmark: "000300.SH" }, "artifact-owner-a"); saveArtifact({ id: answer.artifactId, userId: "user-a", answer, createdAt: new Date().toISOString() });
    const proposal = createProposal({ userId: "user-a", sourceArtifactId: answer.artifactId, name: "ETF 配置实验室", purpose: "持续比较", context: answer.context, componentIds: ["metric-comparison-1", "series-comparison-1", "exposure-table-1"], updatePolicy: { frequency: "weekly" }, notificationPolicy: { threshold: "material" }, idempotencyKey: "same-key" });
    expect(listWorkbenches("user-a")).toHaveLength(0);
    const workbench = confirmProposal("user-a", proposal.id, `confirm:${proposal.id}`);
    expect(workbench.components).toHaveLength(3);
    expect(workbench.components.every((component) => component.referenceMode === "live")).toBe(true);
    expect(confirmProposal("user-a", proposal.id, `confirm:${proposal.id}`).id).toBe(workbench.id);
    expect(getV3State().activity.some((item) => item.action === "workbench_committed")).toBe(true);
  });

  it("取消或过期的 Proposal 不能提交，同名确认保持单一工作台", () => {
    const answer = composeEtfAnswer({ entities: ["510300.SH", "510880.SH"], period: "3Y", benchmark: "000300.SH" }, "artifact-lifecycle"); saveArtifact({ id: answer.artifactId, userId: "user-a", answer, createdAt: new Date().toISOString() });
    const base = { userId: "user-a", sourceArtifactId: answer.artifactId, purpose: "持续比较", context: answer.context, componentIds: ["metric-comparison-1"], updatePolicy: { frequency: "weekly" as const }, notificationPolicy: { threshold: "material" as const } };
    const cancelled = createProposal({ ...base, name: "取消项", idempotencyKey: "cancel" });
    cancelProposal("user-a", cancelled.id);
    expect(() => confirmProposal("user-a", cancelled.id, `confirm:${cancelled.id}`)).toThrow("PROPOSAL_EXPIRED");
    const expired = createProposal({ ...base, name: "过期项", idempotencyKey: "expired" });
    expired.expiresAt = new Date(0).toISOString();
    expect(() => confirmProposal("user-a", expired.id, `confirm:${expired.id}`)).toThrow("PROPOSAL_EXPIRED");
    const first = createProposal({ ...base, name: "同名工作台", idempotencyKey: "same-1" });
    const second = createProposal({ ...base, name: "同名工作台", idempotencyKey: "same-2" });
    expect(confirmProposal("user-a", first.id, `confirm:${first.id}`).id).toBe(confirmProposal("user-a", second.id, `confirm:${second.id}`).id);
  });

  it("禁止跨用户读取或确认，并拒绝空组件提案", () => {
    const answer = composeEtfAnswer({ entities: ["510300.SH", "510880.SH"], period: "3Y", benchmark: "000300.SH" }, "artifact-owner-b"); saveArtifact({ id: answer.artifactId, userId: "user-a", answer, createdAt: new Date().toISOString() });
    expect(() => createProposal({ userId: "user-a", sourceArtifactId: answer.artifactId, name: "x", purpose: "x", context: answer.context, componentIds: [], updatePolicy: { frequency: "weekly" }, notificationPolicy: { threshold: "material" }, idempotencyKey: "x" })).toThrow("COMPONENT_REJECTED");
    const proposal = createProposal({ userId: "user-a", sourceArtifactId: answer.artifactId, name: "x", purpose: "x", context: answer.context, componentIds: ["metric-comparison-1"], updatePolicy: { frequency: "weekly" }, notificationPolicy: { threshold: "material" }, idempotencyKey: "y" });
    expect(() => confirmProposal("user-b", proposal.id, `confirm:${proposal.id}`)).toThrow("PERMISSION_DENIED");
  });
});
