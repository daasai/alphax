/**
 * 模拟研究组合市值的唯一口径。
 * 转录 01 §5 要求侧栏底部与 Home 的组合数值一致，因此两处必须共用这一函数，
 * 不允许各自硬编码基数——否则两个数会随改动悄悄漂移。
 */

/** 模拟组合的名义本金，权重按百分比折算 */
export const SIMULATED_BASE_CNY = 100_000;

export interface WeightedHolding {
  weight?: number;
}

/** 权重合计（%）。空组合返回 0。 */
export function totalWeightPct(holdings: WeightedHolding[]): number {
  return holdings.reduce((sum, h) => sum + (h.weight ?? 0), 0);
}

/** 模拟市值（元，整数）。空组合返回 null，供调用方渲染「—」空态。 */
export function simulatedPortfolioValue(holdings: WeightedHolding[]): number | null {
  if (holdings.length === 0) return null;
  return Math.round(SIMULATED_BASE_CNY * (totalWeightPct(holdings) / 100));
}

export function formatCny(value: number): string {
  return `¥${value.toLocaleString("zh-CN")}`;
}
