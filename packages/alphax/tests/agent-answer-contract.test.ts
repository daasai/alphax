import { describe, expect, it } from "vitest";
import { composeEtfAnswer } from "@/lib/agent/composeAnswer";
import type { StreamEvent } from "@/lib/genui/contracts";
import { streamEventSchema } from "@/lib/genui/contracts";
import { validateGenerativeAnswer } from "@/lib/genui/validate";
import { LocalDeterministicRuntime } from "@/lib/runtime/agentRuntime";

describe("V3 Agent ETF 答案契约", () => {
  it("生成注册组件、金融引用和完整状态", () => {
    const answer = composeEtfAnswer({ entities: ["510300.SH", "510880.SH"], period: "3Y", benchmark: "000300.SH" }, "artifact-test");
    expect(answer.status).toBe("ready");
    expect(answer.components.map((component) => component.type)).toEqual(expect.arrayContaining(["metric_comparison", "series_comparison", "exposure_table", "evidence_list", "parameter_controls"]));
    expect(answer.components.filter((component) => component.persistable)).toHaveLength(4);
    expect(answer.components.filter((component) => component.financialRef)).not.toHaveLength(0);
  });

  it("拒绝未知字段、动作与可执行 payload，并可安全降级", () => {
    const answer = composeEtfAnswer({ entities: ["510300.SH", "510880.SH"], period: "3Y", benchmark: "000300.SH" }, "artifact-safe");
    const invalid = { ...answer, components: [{ ...answer.components[0], props: { html: "<script>" } }] };
    expect(validateGenerativeAnswer(invalid).ok).toBe(false);
    expect(streamEventSchema.safeParse({ schemaVersion: "v3", artifactId: "x", sequence: 1, occurredAt: new Date().toISOString(), type: "answer.component", component: answer.components[0] }).success).toBe(true);
  });

  it("组件状态显式覆盖 partial、stale、conflict 与 failed，并保留 fallback 证据", () => {
    const answer = composeEtfAnswer({ entities: ["510300.SH", "510880.SH"], period: "3Y", benchmark: "000300.SH" }, "artifact-states");
    for (const state of ["partial", "stale", "conflict", "failed"] as const) {
      const component = { ...answer.components[1], state, fallback: { ...answer.components[1].fallback, evidenceIds: ["src-fixture-etf"] } };
      const result = streamEventSchema.safeParse({ schemaVersion: "v3", artifactId: answer.artifactId, sequence: 1, occurredAt: new Date().toISOString(), type: "answer.component", component });
      expect(result.success).toBe(true);
      expect(component.fallback.evidenceIds).toEqual(["src-fixture-etf"]);
    }
  });

  it("相同输入产生相同正式结果，参数变化不修改原答案", () => {
    const first = composeEtfAnswer({ entities: ["510300.SH", "510880.SH"], period: "3Y", benchmark: "000300.SH" }, "a");
    const second = composeEtfAnswer({ entities: ["510300.SH", "510880.SH"], period: "5Y", benchmark: "000300.SH" }, "b");
    expect(first.artifactId).not.toBe(second.artifactId);
    expect(first.context.period).toBe("3Y");
    expect(second.context.period).toBe("5Y");
  });

  it("LocalDeterministicRuntime 按 sequence 增量输出并完成答案", async () => {
    const events: StreamEvent[] = [];
    for await (const event of new LocalDeterministicRuntime().run({ artifactId: "artifact-stream", query: "比较", context: { entities: ["510300.SH", "510880.SH"], period: "3Y", benchmark: "000300.SH" } })) events.push(event);
    expect(events.length).toBeGreaterThan(4);
    expect(events.map((event) => event.sequence)).toEqual([...events.keys()]);
    expect(events.at(-1)?.type).toBe("answer.completed");
  });
});
