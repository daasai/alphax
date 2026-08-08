import { describe, expect, it } from "vitest";
import { buildGuideClarify, isTradeIntent } from "../lib/guide";

describe("guide clarify", () => {
  it("redirects trade intent to research tasks", () => {
    expect(isTradeIntent("新易盛值得买吗")).toBe(true);
    const g = buildGuideClarify("帮我买入新易盛");
    expect(g.question).toMatch(/不在/);
    expect(g.followUps.join("")).not.toMatch(/买入|卖出|推荐|目标/);
  });

  it("preserves context scope in clarification", () => {
    const g = buildGuideClarify("好股票\n\n[上下文：300502.SZ]");
    expect(g.question).toContain("300502.SZ");
  });
});
