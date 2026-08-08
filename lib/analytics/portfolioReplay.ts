import { readFileSync } from "fs";
import path from "path";
import { contribution, seriesReturn } from "@/lib/analytics/returns";
import type { MarketData } from "@/lib/domain/contracts";
import type { DateRange } from "@/lib/domain/types";

export type HoldingInput = {
  tsCode: string;
  name: string;
  weight: number;
};

type IndexRow = { ts_code: string; trade_date: string; close: number; pct_chg: number };

function loadIndexDailyFallback(): IndexRow[] {
  const file = path.join(process.cwd(), "fixtures", "market", "index_daily.json");
  return JSON.parse(readFileSync(file, "utf8")) as IndexRow[];
}

function dailyReturns(points: Array<{ date: string; value: number }>): number[] {
  const out: number[] = [];
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1].value;
    if (!prev) continue;
    out.push((points[i].value / prev - 1) * 100);
  }
  return out;
}

function stdDev(values: number[]): number {
  if (values.length < 2) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance =
    values.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance);
}

function maxDrawdown(points: Array<{ date: string; value: number }>): number {
  if (points.length < 2) return 0;
  let peak = points[0].value;
  let maxDd = 0;
  for (const p of points) {
    if (p.value > peak) peak = p.value;
    const dd = peak ? ((p.value - peak) / peak) * 100 : 0;
    if (dd < maxDd) maxDd = dd;
  }
  return Number(maxDd.toFixed(2));
}

function covariance(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length);
  if (n < 2) return 0;
  const meanA = a.slice(0, n).reduce((s, v) => s + v, 0) / n;
  const meanB = b.slice(0, n).reduce((s, v) => s + v, 0) / n;
  return (
    a.slice(0, n).reduce((acc, v, i) => acc + (v - meanA) * (b[i] - meanB), 0) / (n - 1)
  );
}

function alignDailyReturns(
  seriesList: Array<{ weight: number; returns: number[] }>,
): number[] {
  const len = Math.min(...seriesList.map((s) => s.returns.length));
  if (len <= 0) return [];
  const out: number[] = [];
  for (let i = 0; i < len; i++) {
    const totalWeight = seriesList.reduce((s, x) => s + x.weight, 0) || 1;
    out.push(
      seriesList.reduce((acc, s) => acc + (s.weight / totalWeight) * s.returns[i], 0),
    );
  }
  return out;
}

function buildPortfolioNav(
  alignedReturns: number[],
  start = 100,
): Array<{ date: string; value: number }> {
  const nav: Array<{ date: string; value: number }> = [{ date: "start", value: start }];
  let v = start;
  alignedReturns.forEach((r, i) => {
    v *= 1 + r / 100;
    nav.push({ date: `d${i + 1}`, value: v });
  });
  return nav;
}

export async function replayCurrentWeights(opts: {
  market: MarketData;
  holdings: HoldingInput[];
  period?: DateRange;
  benchmarkTsCode?: "000300.SH";
}) {
  const period =
    opts.period ??
    ({
      start: "20240801",
      end: "20250815",
    } satisfies DateRange);

  const benchmarkTsCode = opts.benchmarkTsCode ?? "000300.SH";
  const attribution = [];
  let portfolioReturn = 0;
  const warnings: Array<{ code: string; message: string }> = [];
  const holdingSeries: Array<{ weight: number; points: Array<{ date: string; value: number }> }> =
    [];

  for (const h of opts.holdings) {
    const series = await opts.market.getSeries({
      tsCode: h.tsCode,
      metric: "close",
      period,
      adjust: "qfq",
    });
    const ret = seriesReturn(series.points);
    if (ret == null) {
      warnings.push({
        code: "missing_series",
        message: `${h.tsCode} 缺少复权价格序列`,
      });
      continue;
    }
    const contrib = contribution(h.weight, ret);
    portfolioReturn += contrib;
    attribution.push({
      tsCode: h.tsCode,
      name: h.name,
      contribution: Number(contrib.toFixed(2)),
      assetReturn: Number(ret.toFixed(2)),
      weight: h.weight,
    });
    holdingSeries.push({ weight: h.weight, points: series.points });
  }

  let benchmarkReturn = 0;
  let benchmarkDaily: number[] = [];
  try {
    const indexRows = await opts.market.getIndexDaily(benchmarkTsCode, period);
    const benchPoints = indexRows.map((r) => ({ date: r.tradeDate, value: r.close }));
    const ret = seriesReturn(benchPoints);
    benchmarkReturn = ret == null ? 0 : Number(ret.toFixed(2));
    benchmarkDaily = dailyReturns(benchPoints);
  } catch {
    try {
      const indexRows = loadIndexDailyFallback()
        .filter(
          (r) =>
            r.ts_code === benchmarkTsCode &&
            r.trade_date >= period.start &&
            r.trade_date <= period.end,
        )
        .sort((a, b) => a.trade_date.localeCompare(b.trade_date));
      const benchPoints = indexRows.map((r) => ({ date: r.trade_date, value: r.close }));
      const ret = seriesReturn(benchPoints);
      benchmarkReturn = ret == null ? 0 : Number(ret.toFixed(2));
      benchmarkDaily = dailyReturns(benchPoints);
    } catch {
      warnings.push({ code: "benchmark_missing", message: "缺少基准序列" });
    }
  }

  const dailySeries = await Promise.all(
    opts.holdings.map(async (h) => {
      const series = await opts.market.getSeries({
        tsCode: h.tsCode,
        metric: "close",
        period,
        adjust: "qfq",
      });
      return { weight: h.weight, returns: dailyReturns(series.points) };
    }),
  );
  const portfolioDaily = alignDailyReturns(dailySeries);
  const nav = buildPortfolioNav(portfolioDaily);
  const volatility = Number((stdDev(portfolioDaily) * Math.sqrt(252)).toFixed(2));
  const maxDd = maxDrawdown(nav);
  const benchSlice = benchmarkDaily.slice(-portfolioDaily.length);
  const beta =
    benchSlice.length >= 2
      ? Number(
          (
            covariance(portfolioDaily, benchSlice) /
            (stdDev(benchSlice) ** 2 || 1)
          ).toFixed(2),
        )
      : 0;
  const sharpe =
    volatility > 0 ? Number((portfolioReturn / volatility).toFixed(2)) : 0;

  attribution.sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));

  const sampleWindow = `${period.start}–${period.end}`;
  const formulas =
    "组合收益=Σ(权重×个股区间复权总收益)；波动率=日收益标准差×√252；最大回撤=峰值到谷值最大跌幅；Beta=Cov(组合,基准)/Var(基准)；Sharpe=组合收益/波动率（无风险利率=0）。";

  return {
    period,
    benchmark: benchmarkTsCode,
    portfolioReturn: Number(portfolioReturn.toFixed(2)),
    benchmarkReturn,
    attribution,
    volatility,
    maxDrawdown: maxDd,
    beta,
    sharpe,
    sampleWindow,
    formulas,
    boundary:
      "当前权重历史回放：按此刻归一化权重回放历史前复权价格，不含交易成本、税费、现金流入流出、再平衡与真实账户成本价。不等于券商账户收益。",
    warnings,
  };
}
