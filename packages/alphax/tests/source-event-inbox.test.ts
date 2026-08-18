import { beforeEach, describe, expect, it } from "vitest";
import { composeEtfAnswer } from "@/lib/agent/composeAnswer";
import { confirmProposal, createProposal, listWorkbenches, resetControlPlane } from "@/lib/workbenches/controlPlane";
import { processFixtureEvent } from "@/lib/workbenches/updateEngine";
import { resetSourceEvents } from "@/lib/workbenches/sourceEvents";
import { listInbox, resetInbox, routeWorkbenchImpacts } from "@/lib/inbox/router";
import { saveArtifact } from "@/lib/v3Store";

describe("V3 SourceEvent 更新与 Inbox 聚合", () => {
  beforeEach(() => { resetControlPlane(); resetSourceEvents(); resetInbox(); });

  it("一个事件刷新两个工作台并最多形成一条含两个 Impact 的 Inbox", () => {
    const answer = composeEtfAnswer({ entities: ["510300.SH", "510880.SH"], period: "3Y", benchmark: "000300.SH" }, "artifact-update");
    saveArtifact({ id: answer.artifactId, userId: "user-a", answer, createdAt: new Date().toISOString() });
    for (const name of ["ETF 配置实验室", "ETF 风险复核"]) {
      const proposal = createProposal({ userId: "user-a", sourceArtifactId: answer.artifactId, name, purpose: "持续比较", context: answer.context, componentIds: ["metric-comparison-1"], updatePolicy: { frequency: "weekly" }, notificationPolicy: { threshold: "material" }, idempotencyKey: name });
      confirmProposal("user-a", proposal.id, `confirm:${proposal.id}`);
    }
    const result = processFixtureEvent({ userId: "user-a", provider: "fixture", externalKey: "snapshot-1", entityRefs: ["510300.SH", "510880.SH"], asOf: "2026-08-07", workbenches: listWorkbenches("user-a") });
    expect(result.runs).toHaveLength(2);
    expect(result.inboxItem?.impacts).toHaveLength(2);
    expect(listInbox("user-a")).toHaveLength(1);
    const replay = processFixtureEvent({ userId: "user-a", provider: "fixture", externalKey: "snapshot-1", entityRefs: ["510300.SH", "510880.SH"], asOf: "2026-08-07", workbenches: listWorkbenches("user-a") });
    expect(replay.duplicate).toBe(true);
    expect(replay.runs).toHaveLength(0);
    expect(listInbox("user-a")).toHaveLength(1);
  });

  it("同一外部键携带不同 payload 进入 conflict，不覆盖已接受事件", () => {
    processFixtureEvent({ userId: "user-a", provider: "fixture", externalKey: "snapshot-conflict", entityRefs: ["510300.SH"], asOf: "2026-08-07", workbenches: [], payload: { value: 1 } });
    const conflict = processFixtureEvent({ userId: "user-a", provider: "fixture", externalKey: "snapshot-conflict", entityRefs: ["510300.SH"], asOf: "2026-08-07", workbenches: [], payload: { value: 2 } });
    expect(conflict.conflict).toBe(true);
    expect(conflict.runs).toHaveLength(0);
  });

  it("乱序事件不会生成运行或 Inbox", () => {
    processFixtureEvent({ userId: "user-a", provider: "fixture", externalKey: "newer", entityRefs: ["510300.SH"], asOf: "2026-08-07", workbenches: [] });
    const older = processFixtureEvent({ userId: "user-a", provider: "fixture", externalKey: "older", entityRefs: ["510300.SH"], asOf: "2026-08-01", workbenches: [] });
    expect(older.outOfOrder).toBe(true);
    expect(older.runs).toHaveLength(0);
    expect(older.inboxItem).toBeNull();
  });

  it("非重要变化只形成 Activity，不进入 Inbox", () => {
    const answer = composeEtfAnswer({ entities: ["510300.SH", "510880.SH"], period: "3Y", benchmark: "000300.SH" }, "artifact-info");
    saveArtifact({ id: answer.artifactId, userId: "user-a", answer, createdAt: new Date().toISOString() });
    const proposal = createProposal({ userId: "user-a", sourceArtifactId: answer.artifactId, name: "信息工作台", purpose: "持续比较", context: answer.context, componentIds: ["metric-comparison-1"], updatePolicy: { frequency: "weekly" }, notificationPolicy: { threshold: "material" }, idempotencyKey: "info" });
    const workbench = confirmProposal("user-a", proposal.id, `confirm:${proposal.id}`);
    const result = processFixtureEvent({ userId: "user-a", provider: "fixture", externalKey: "info-event", entityRefs: ["510300.SH"], asOf: "2026-08-07", workbenches: [workbench], payload: { materiality: "informational" } });
    resetInbox();
    const routed = routeWorkbenchImpacts({ userId: "user-a", sourceEventId: result.event.id, impacts: [{ workbenchId: workbench.id, workbenchRunId: "run-info", componentRefId: "metric-comparison-1", materiality: "informational", before: {}, after: {}, evidenceRefs: [] }] });
    expect(routed.inboxItem).toBeNull();
    expect(routed.activity).toHaveLength(1);
    expect(listInbox("user-a")).toHaveLength(0);
  });
});
