import type { QueryPlan } from "@alpha/alphabase/domain/types";

export function getFollowUps(plan: QueryPlan | undefined, securityName?: string): string[] {
  if (!plan) return defaultFollowUps();
  switch (plan.kind) {
    case "screen":
      return [
        `${plan.filters?.[0] ? `继续筛选 ${plan.filters[0].value}` : "继续探索"} — 加 ROE > 15 条件`,
        "对比选中股票",
        "引导我 · 优化筛选条件",
      ];
    case "metric":
      return [
        `${plan.security?.name ?? securityName ?? "该股"} 的 ROE 历史趋势`,
        `${plan.security?.name ?? securityName ?? "该股"} 最近公告`,
        `${plan.security?.name ?? securityName ?? "该股"} 与同行对比 PE`,
      ];
    case "disclosure":
      return [
        `${plan.security?.name ?? securityName ?? "该股"} 的 PE_TTM 历史`,
        `${plan.security?.name ?? securityName ?? "该股"} ROE 趋势`,
        "引导我 · 分析这家公司",
      ];
    case "portfolioReplay":
      return [
        "查看组合各仓位贡献",
        "换沪深300为创业板指基准",
        "引导我 · 优化持仓结构",
      ];
    default:
      return defaultFollowUps();
  }
}

function defaultFollowUps() {
  return [
    "通信设备里市盈率低于40的股票",
    "新易盛最近公告",
    "引导我 · 好股票",
  ];
}
