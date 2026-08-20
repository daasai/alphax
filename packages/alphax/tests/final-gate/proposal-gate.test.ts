import { describe, expect, it } from "vitest";
import { composeEtfAnswer } from "@/lib/agent/composeAnswer";
import { evaluateProposal } from "@/lib/final-gate/evaluateProposal";
import type { ArtifactProposal } from "@/lib/runtime/contracts";

function proposal(): ArtifactProposal { return { proposalId: "p", runId: "r", artifactId: "a", answer: composeEtfAnswer({ entities: ["510300.SH", "510880.SH"], period: "3Y", benchmark: "000300.SH" }, "a"), createdAt: new Date().toISOString() }; }

describe("Final Gate", () => {
  it("接受有金融引用和安全组件的 Proposal", () => expect(evaluateProposal(proposal()).status).toBe("accepted"));
  it("拒绝无来源正式组件", () => {
    const value = proposal();
    value.answer = { ...value.answer, components: value.answer.components.map((component) => component.type === "metric_comparison" ? { ...component, financialRef: undefined } : component) };
    expect(evaluateProposal(value).rules).toContainEqual(expect.objectContaining({ code: "UNSOURCED_FORMAL_CLAIM", passed: false }));
  });
  it("拒绝投资建议文案和非法 UI", () => {
    const copy = proposal(); copy.answer = { ...copy.answer, text: ["这是买入推荐"] };
    expect(evaluateProposal(copy).rules).toContainEqual(expect.objectContaining({ code: "ADVISORY_COPY_REJECTED" }));
    const invalid = proposal(); invalid.answer = { ...invalid.answer, components: [{ ...invalid.answer.components[0], props: { html: "<script>" } }] };
    expect(evaluateProposal(invalid).status).toBe("rejected");
  });
});
