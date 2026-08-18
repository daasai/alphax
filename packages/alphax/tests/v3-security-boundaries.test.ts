import { describe, expect, it } from "vitest";
import { semanticActionSchema } from "@/lib/genui/contracts";
import { persistableComponents } from "@/lib/genui/registry";
import { composeEtfAnswer } from "@/lib/agent/composeAnswer";
import { confirmProposal, createProposal, resetControlPlane } from "@/lib/workbenches/controlPlane";
import { saveArtifact } from "@/lib/v3Store";
import fs from "node:fs";

describe("V3 安全边界", () => {
  it("语义动作不包含 advisory、交易、网络或代码执行", () => {
    expect(semanticActionSchema.options).toEqual(expect.arrayContaining(["recompute", "inspect_evidence", "select_component", "propose_workbench"]));
    expect(semanticActionSchema.options).not.toEqual(expect.arrayContaining(["buy", "sell", "trade", "execute", "fetch", "shell"]));
  });

  it("Generative UI 依赖护栏禁止基础设施、Provider 和模型 SDK", () => {
    const config = fs.readFileSync(new URL("../.dependency-cruiser.cjs", import.meta.url), "utf8");
    expect(config).toContain("genui-renderer-is-pure");
    expect(config).toMatch(/prismaV3.*runtime.*workbenches/);
    expect(config).toMatch(/openai\|anthropic/);
  });

  it("只有注册且声明可持久化的组件能进入工作台", () => {
    expect(persistableComponents()).toEqual(expect.arrayContaining(["metric_comparison@1.0.0", "series_comparison@1.0.0", "exposure_table@1.0.0", "evidence_list@1.0.0"]));
    expect(persistableComponents()).not.toContain("parameter_controls@1.0.0");
  });

  it("Artifact、Proposal、Workbench 严格按 owner 隔离，客户端不能 spoof 组件或上下文", () => {
    resetControlPlane();
    const answer = composeEtfAnswer({ entities: ["510300.SH", "510880.SH"], period: "3Y", benchmark: "000300.SH" }, "artifact-security");
    saveArtifact({ id: answer.artifactId, userId: "owner-a", answer, createdAt: new Date().toISOString() });
    expect(() => createProposal({ userId: "owner-b", sourceArtifactId: answer.artifactId, name: "伪造", purpose: "伪造", context: { ...answer.context, entities: ["FAKE", "FAKE2"] }, componentIds: ["metric-comparison-1"], updatePolicy: { frequency: "weekly" }, notificationPolicy: { threshold: "material" }, idempotencyKey: "spoof" })).toThrow("PERMISSION_DENIED");
    const proposal = createProposal({ userId: "owner-a", sourceArtifactId: answer.artifactId, name: "真实工作台", purpose: "真实", context: { ...answer.context, entities: ["FAKE", "FAKE2"] }, componentIds: ["metric-comparison-1", "series-comparison-1", "exposure-table-1"], updatePolicy: { frequency: "weekly" }, notificationPolicy: { threshold: "material" }, idempotencyKey: "real" });
    expect(proposal.context.entities).toEqual(answer.context.entities);
    expect(() => confirmProposal("owner-b", proposal.id, `confirm:${proposal.id}`)).toThrow("PERMISSION_DENIED");
  });
});
