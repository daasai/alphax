import { describe, expect, it } from "vitest";
import { createRunEnvelope, executeRuntimeAnswer } from "@/lib/runtime/executeRuntimeAnswer";
import { RuntimeDouble } from "@/lib/runtime/runtimeDouble";

const input = { artifactId: "artifact-test", query: "比较两只 ETF", context: { entities: ["510300.SH", "510880.SH"], period: "1Y", benchmark: "000300.SH" } };

describe("Runtime 回答控制面", () => {
  it("只接收通过 Final Gate 的 Proposal", async () => {
    const result = await executeRuntimeAnswer(new RuntimeDouble(), createRunEnvelope("user-1", input), input);
    expect(result.handle.runtimeKind).toBe("runtime-double");
    expect(result.gate.status).toBe("accepted");
    expect(result.answer.artifactId).toBe(input.artifactId);
  });

  it("非法 Proposal 不会成为最终回答", async () => {
    await expect(executeRuntimeAnswer(new RuntimeDouble("invalid-proposal"), createRunEnvelope("user-1", input), input)).rejects.toThrow("FINAL_GATE_REJECTED");
  });

  it("运行时失败不会伪造 Proposal", async () => {
    await expect(executeRuntimeAnswer(new RuntimeDouble("tool-failure"), createRunEnvelope("user-1", input), input)).rejects.toThrow("RUNTIME_PROPOSAL_MISSING");
  });
});
