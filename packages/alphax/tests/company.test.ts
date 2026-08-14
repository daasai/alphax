import { describe, expect, it } from "vitest";
import {
  COMPANY_TABS,
  getFixtureCompanyProfile,
  pagerState,
  resolveRelations,
  visibleTabs,
} from "../lib/company";
import { DISCLAIMERS, type DisclaimerKind } from "../lib/disclaimers";
import { HOLDINGS, WATCHLIST } from "../fixtures/seed/demoData";
import { buildStockNarrative, matchStockNarrativeIntent, stockNarrativeAsk } from "../lib/stockNarrative";

const TEST_PORTFOLIO = HOLDINGS.map((h) => ({ tsCode: h.ticker, name: h.name, weight: h.weight }));

describe("公司页 tab 关系矩阵", () => {
  it("持有关系有 10 个 tab，含「我的持仓」", () => {
    const tabs = visibleTabs(["owned"]);
    expect(tabs).toHaveLength(10);
    expect(tabs.map((t) => t.id)).toContain("position");
  });

  it("仅自选关系有 9 个 tab，不含「我的持仓」", () => {
    const tabs = visibleTabs(["following"]);
    expect(tabs).toHaveLength(9);
    expect(tabs.map((t) => t.id)).not.toContain("position");
  });

  it("持有与自选可以共存，仍是 10 个 tab", () => {
    expect(visibleTabs(["owned", "following"])).toHaveLength(10);
  });

  it("关系由持仓与自选的实时状态推导", () => {
    expect(resolveRelations("600519.SH", WATCHLIST, TEST_PORTFOLIO)).toEqual(["owned", "following"]);
    expect(resolveRelations("300502.SZ", WATCHLIST, TEST_PORTFOLIO)).toEqual(["owned"]);
    expect(resolveRelations("002594.SZ", WATCHLIST, TEST_PORTFOLIO)).toEqual(["following"]);
    expect(resolveRelations("000651.SZ", WATCHLIST, TEST_PORTFOLIO)).toEqual([]);
  });

  it("移出自选后不再持有的标的失去全部关系", () => {
    const without = WATCHLIST.filter((w) => w.ticker !== "002594.SZ");
    expect(resolveRelations("002594.SZ", without, TEST_PORTFOLIO)).toEqual([]);
  });
});

describe("分页器", () => {
  it("给出 1/N 位置与下一个 tab 名", () => {
    const tabs = visibleTabs(["owned"]);
    const first = pagerState(tabs, "bottomLine");
    expect(first.position).toBe("1 / 10");
    expect(first.next?.id).toBe("position");
    expect(first.prev).toBeNull();
  });

  it("仅自选时首屏的下一个 tab 跳过「我的持仓」", () => {
    const tabs = visibleTabs(["following"]);
    const first = pagerState(tabs, "bottomLine");
    expect(first.position).toBe("1 / 9");
    expect(first.next?.id).toBe("performance");
  });

  it("末尾 tab 没有下一个", () => {
    const tabs = visibleTabs(["owned"]);
    expect(pagerState(tabs, "health").next).toBeNull();
  });
});

describe("fixture 完整性", () => {
  const codes = ["600519.SH", "300502.SZ", "002594.SZ"];

  it.each(codes)("%s 覆盖其关系对应的全部 tab", (code) => {
    const profile = getFixtureCompanyProfile(code);
    expect(profile).toBeDefined();
    if (!profile) return;

    for (const tab of visibleTabs(profile.relations)) {
      if (tab.id === "position") {
        expect(profile.position).toBeDefined();
        continue;
      }
      expect(profile[tab.id as keyof typeof profile]).toBeDefined();
    }
  });

  it("仅自选的标的没有持仓数据", () => {
    expect(getFixtureCompanyProfile("002594.SZ")?.position).toBeUndefined();
  });

  it("持有的标的都在 HOLDINGS 里", () => {
    for (const code of codes) {
      const profile = getFixtureCompanyProfile(code);
      if (profile?.relations.includes("owned")) {
        expect(HOLDINGS.some((h) => h.ticker === code)).toBe(true);
      }
    }
  });

  it("表现 tab 的相对回报等于自身减基准", () => {
    for (const code of codes) {
      for (const row of getFixtureCompanyProfile(code)!.performance.returns) {
        expect(row.relative).toBeCloseTo(row.self - row.benchmark, 1);
      }
    }
  });

  it("收入结构占比合计为 100%", () => {
    for (const code of codes) {
      const mix = getFixtureCompanyProfile(code)!.financials.revenueMix;
      const sum = (slices: { sharePct: number }[]) =>
        slices.reduce((s, x) => s + x.sharePct, 0);
      expect(sum(mix.byProduct)).toBe(100);
      expect(sum(mix.byGeography)).toBe(100);
    }
  });
});

describe("免责体系", () => {
  it("每个 tab 都声明了至少一类免责", () => {
    for (const tab of COMPANY_TABS) {
      expect(tab.disclaimers.length).toBeGreaterThan(0);
    }
  });

  it("tab 声明的免责类型都有对应文案", () => {
    for (const tab of COMPANY_TABS) {
      for (const kind of tab.disclaimers) {
        expect(DISCLAIMERS[kind]).toBeDefined();
        expect(DISCLAIMERS[kind].short.length).toBeGreaterThan(0);
        expect(DISCLAIMERS[kind].full.length).toBeGreaterThan(0);
      }
    }
  });

  it("七类免责全部有文案", () => {
    const kinds: DisclaimerKind[] = [
      "aiNarrative",
      "modelScore",
      "positionEstimate",
      "companyProfile",
      "analystAggregate",
      "forwardLooking",
      "regulatory",
    ];
    expect(Object.keys(DISCLAIMERS).sort()).toEqual([...kinds].sort());
  });

  it("一致预期与预期的免责明确排除自有结论", () => {
    expect(DISCLAIMERS.analystAggregate.full).toContain("第三方聚合");
    expect(DISCLAIMERS.analystAggregate.full).toContain("不是本产品的研究结论");
    expect(DISCLAIMERS.modelScore.full).toContain("不是信用评级");
  });
});

describe("个股叙述五段", () => {
  it("五段顺序固定：开场→表现→暴露→风险→情绪", () => {
    const n = buildStockNarrative("600519.SH");
    expect(n?.sections.map((s) => s.id)).toEqual([
      "opening",
      "performance",
      "exposure",
      "risk",
      "sentiment",
    ]);
  });

  it("持有标的的暴露段给出研究权重，未持有标的说明无暴露", () => {
    const owned = buildStockNarrative("600519.SH", [
      { tsCode: "600519.SH", name: "贵州茅台", weight: 12 },
    ]);
    const ownedExposure = owned?.sections.find((s) => s.id === "exposure");
    expect(ownedExposure?.bullets.map((b) => b.label)).toEqual(["组合权重", "标的"]);
    expect(ownedExposure?.bullets[0].emphasis).toBe("12%");

    const watched = buildStockNarrative("002594.SZ");
    const watchedExposure = watched?.sections.find((s) => s.id === "exposure");
    expect(watchedExposure?.bullets).toHaveLength(1);
    expect(watchedExposure?.bullets[0].text).toContain("没有直接暴露");
  });

  it("叙述意图需同时命中问法与已覆盖标的", () => {
    expect(matchStockNarrativeIntent("是什么在驱动贵州茅台")).toBe("600519.SH");
    expect(matchStockNarrativeIntent("仔细看看 300502.SZ")).toBe("300502.SZ");
    // UI 统一出口：stockNarrativeAsk 生成的文案必须命中
    expect(matchStockNarrativeIntent(stockNarrativeAsk("新易盛"))).toBe("300502.SZ");
    expect(matchStockNarrativeIntent(stockNarrativeAsk("贵州茅台", "today"))).toBe("600519.SH");
    // 只有标的没有叙述问法 → 交给筛选引擎
    expect(matchStockNarrativeIntent("贵州茅台的市盈率")).toBeUndefined();
    // 旧 Investments 漂移文案不得再被当成叙述路径
    expect(
      matchStockNarrativeIntent(
        "分析 新易盛（300502.SZ）在研究组合「演示」里的表现与主要驱动因素",
      ),
    ).toBeUndefined();
    // 有问法但标的无结构化数据 → 交给筛选引擎
    expect(matchStockNarrativeIntent("是什么在驱动某只没覆盖的股票")).toBeUndefined();
  });

  it("叙述携带数据截止日与来源，供免责区标注", () => {
    const n = buildStockNarrative("600519.SH");
    expect(n?.asOf).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(n?.providers.length).toBeGreaterThan(0);
  });
});
