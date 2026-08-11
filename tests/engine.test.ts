import { describe, expect, it } from "vitest";
import { SCREEN_TABLE_COLUMNS, createResearchEngine } from "../lib/engine/researchEngine";
import { createDeterministicPlanner } from "../lib/ai/deterministicPlanner";

describe("research engine", () => {
  it("executes screen golden path with grounded claims", async () => {
    const planner = createDeterministicPlanner();
    const engine = createResearchEngine();
    const plan = await planner.plan("通信设备里市盈率低于40的股票");
    const result = await engine.execute(plan);
    expect(result.blocks.some((b) => b.type === "result_table")).toBe(true);
    expect(result.facts.length).toBeGreaterThan(0);
    expect(result.sources.length).toBeGreaterThan(0);
    expect(result.claims.length).toBeGreaterThan(0);
  });

  it("exposes the 11 A-share screening columns with matching row keys", async () => {
    const planner = createDeterministicPlanner();
    const engine = createResearchEngine();
    const plan = await planner.plan("通信设备里市盈率低于40的股票");
    const result = await engine.execute(plan);
    const table = result.blocks.find((b) => b.type === "result_table");
    expect(table).toBeDefined();
    if (table?.type !== "result_table") return;

    expect(table.columns).toHaveLength(11);
    expect(table.columns.map((c) => c.key)).toEqual(SCREEN_TABLE_COLUMNS.map((c) => c.key));
    expect(table.rows.length).toBeGreaterThan(0);
    for (const column of table.columns) {
      expect(Object.keys(table.rows[0])).toContain(column.key);
    }
    expect(String(table.rows[0].source)).toContain(result.asOf);
  });

  it("executes portfolio replay with risk metrics", async () => {
    const planner = createDeterministicPlanner();
    const engine = createResearchEngine();
    const plan = await planner.plan("我的组合相对市场表现如何");
    expect(plan.kind).toBe("portfolioReplay");
    const result = await engine.execute(plan, {
      portfolioId: "rp-ai-optics",
      holdings: [
        { tsCode: "300502.SZ", name: "新易盛", weight: 40 },
        { tsCode: "300308.SZ", name: "中际旭创", weight: 35 },
        { tsCode: "688256.SH", name: "寒武纪", weight: 25 },
      ],
    });
    const block = result.blocks.find((b) => b.type === "portfolio_replay");
    expect(block).toBeDefined();
    if (block?.type === "portfolio_replay") {
      expect(block.volatility).toBeDefined();
      expect(block.boundary).toContain("不含交易成本");
    }
  });
});
