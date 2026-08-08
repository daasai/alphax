/**
 * A-share adjusted return helpers.
 * qfq: close * adj_factor / latest_adj_factor
 */

export function qfqClose(
  close: number,
  adjFactor: number,
  latestAdjFactor: number,
): number {
  if (!latestAdjFactor) return close;
  return (close * adjFactor) / latestAdjFactor;
}

export function seriesReturn(
  points: Array<{ date: string; value: number }>,
): number | null {
  if (points.length < 2) return null;
  const first = points[0].value;
  const last = points[points.length - 1].value;
  if (!first) return null;
  return (last / first - 1) * 100;
}

export function contribution(
  weightPct: number,
  assetReturnPct: number,
): number {
  return (weightPct / 100) * assetReturnPct;
}

export function percentileRank(values: number[], current: number): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const below = sorted.filter((v) => v <= current).length;
  return (below / sorted.length) * 100;
}
