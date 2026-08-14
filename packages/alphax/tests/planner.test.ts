import { describe, expect, it } from "vitest";
import { createDeterministicPlanner } from "../lib/ai/deterministicPlanner";

describe("deterministic planner", () => {
  const planner = createDeterministicPlanner();

  it("plans screen queries", async () => {
    const plan = await planner.plan("通信设备里市盈率低于40的股票");
    expect(plan.kind).toBe("screen");
    if (plan.kind === "screen") {
      expect(plan.filters.some((f) => f.field === "industry")).toBe(true);
      expect(plan.filters.some((f) => f.field === "pe_ttm")).toBe(true);
    }
  });

  it("plans metric queries", async () => {
    const plan = await planner.plan("新易盛市盈率趋势");
    expect(plan.kind).toBe("metric");
  });

  it("plans disclosure and portfolio", async () => {
    expect((await planner.plan("新易盛最近公告")).kind).toBe("disclosure");
    expect((await planner.plan("我的组合当前权重历史回放")).kind).toBe("portfolioReplay");
  });

  it("plans guide and trade intents as clarify with follow-ups", async () => {
    const guide = await planner.plan("引导我 · 好股票");
    expect(guide.kind).toBe("clarify");
    if (guide.kind === "clarify") {
      expect(guide.followUps?.length).toBeGreaterThan(0);
      expect(guide.followUps?.join("")).not.toMatch(/买入|卖出|推荐/);
    }
    const trade = await planner.plan("新易盛值得买吗");
    expect(trade.kind).toBe("clarify");
  });
});
