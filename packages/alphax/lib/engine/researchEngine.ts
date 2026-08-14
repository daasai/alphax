import { replayCurrentWeights } from "@alpha/alphabase/analytics/portfolioReplay";
import { percentileRank } from "@alpha/alphabase/analytics/returns";
import type { ResearchEngine, MarketData } from "@alpha/alphabase/domain/contracts";
import type {
  DataWarning,
  Fact,
  QueryPlan,
  ResearchContext,
  ResearchResult,
  ResultBlock,
  SourceRef,
} from "@alpha/alphabase/domain/types";
import { composeTemplateClaims, verifyClaims } from "@/lib/ai/grounding";
import { getMarketData } from "@/lib/alphabase/client";
import { sha256, stableStringify } from "@alpha/alphabase/utils/hash";

function fid(prefix: string, value: unknown): string {
  return `${prefix}_${sha256(stableStringify(value)).slice(0, 10)}`;
}

/**
 * A 股筛选结果表的 11 列口径。顺序即默认展示顺序；列可见性由结果表 UI 控制。
 * 最后一列 source 让每一行都自带 provider + 交易日，避免脱离上下文引用数字。
 */
export const SCREEN_TABLE_COLUMNS: Array<{ key: string; label: string; unit?: string }> = [
  { key: "tsCode", label: "代码" },
  { key: "name", label: "名称" },
  { key: "industry", label: "行业" },
  { key: "close", label: "现价", unit: "元" },
  { key: "pct_chg", label: "涨跌幅", unit: "%" },
  { key: "pe_ttm", label: "市盈率TTM", unit: "x" },
  { key: "pb", label: "市净率", unit: "x" },
  { key: "dv_ttm", label: "股息率", unit: "%" },
  { key: "total_mv", label: "总市值", unit: "万元" },
  { key: "turnover_rate", label: "换手率", unit: "%" },
  { key: "source", label: "数据来源" },
];

function wrapMarketForTiming(market: MarketData, stageTimings: { fetching: number; calculating: number }) {
  const timed = async <T>(fn: () => Promise<T>): Promise<T> => {
    const s = Date.now();
    const out = await fn();
    stageTimings.fetching += Date.now() - s;
    return out;
  };
  return {
    searchSecurities: (query: string) => timed(() => market.searchSecurities(query)),
    getSnapshot: (query: Parameters<MarketData["getSnapshot"]>[0]) =>
      timed(() => market.getSnapshot(query)),
    getSeries: (query: Parameters<MarketData["getSeries"]>[0]) =>
      timed(() => market.getSeries(query)),
    getDisclosures: (query: Parameters<MarketData["getDisclosures"]>[0]) =>
      timed(() => market.getDisclosures(query)),
    getIndexDaily: (
      tsCode: string,
      period: Parameters<MarketData["getIndexDaily"]>[1],
    ) => timed(() => market.getIndexDaily(tsCode, period)),
  } satisfies MarketData;
}

export function createResearchEngine(): ResearchEngine {
  return {
    async execute(plan: QueryPlan, context: ResearchContext = {}): Promise<ResearchResult> {
      const runId = fid("run", { plan, at: Date.now() });
      const facts: Fact[] = [];
      const sources: SourceRef[] = [];
      const blocks: ResultBlock[] = [];
      const warnings: DataWarning[] = [];
      const stageTimings = context.stageTimings ?? { fetching: 0, calculating: 0 };
      const engineStarted = Date.now();

      const market = wrapMarketForTiming(getMarketData(), stageTimings);

      const finish = <T>(draft: T): T => {
        stageTimings.calculating += Date.now() - engineStarted - stageTimings.fetching;
        return draft;
      };

      if (plan.kind === "clarify") {
        return finish({
          runId,
          asOf: new Date().toISOString(),
          blocks: [
            {
              type: "clarify",
              state: "ready",
              question: plan.question,
              missing: plan.missing,
              followUps: plan.followUps,
            },
          ],
          facts: [],
          sources: [],
          warnings: [],
          claims: [],
        });
      }

      if (plan.kind === "screen") {
        const snap = await market.getSnapshot({
          filters: plan.filters,
          sort: plan.sort,
          limit: plan.limit,
        });
        sources.push(...snap.sources);
        warnings.push(...snap.warnings);
        const countFact: Fact = {
          id: fid("count", snap.rows.length),
          label: "命中数量",
          value: snap.rows.length,
          unit: "条",
          asOf: snap.asOf,
          methodology: "deterministic snapshot filter",
          sourceIds: snap.sources.map((s) => s.id),
        };
        facts.push(countFact);
        const snapshotProvider = snap.sources[0]?.provider ?? "fixture";
        const rows = snap.rows.map((r) => ({
          tsCode: r.security.tsCode,
          name: r.security.name,
          industry: r.industry ?? null,
          close: r.close ?? null,
          pct_chg: r.pctChg ?? null,
          pe_ttm: r.peTtm ?? null,
          pb: r.pb ?? null,
          dv_ttm: r.dvTtm ?? null,
          total_mv: r.totalMv ?? null,
          turnover_rate: r.turnoverRate ?? null,
          source: `${snapshotProvider} · ${snap.asOf}`,
        }));
        for (const r of snap.rows.slice(0, 5)) {
          if (r.peTtm != null) {
            facts.push({
              id: fid("pe", { code: r.security.tsCode, pe: r.peTtm, d: snap.asOf }),
              label: `${r.security.name} PE_TTM`,
              value: r.peTtm,
              unit: "x",
              asOf: snap.asOf,
              methodology: "daily_basic.pe_ttm",
              sourceIds: snap.sources.map((s) => s.id),
            });
          }
        }
        blocks.push({
          type: "result_table",
          state: rows.length ? "ready" : "empty",
          title: "筛选结果",
          columns: SCREEN_TABLE_COLUMNS,
          rows,
          factIds: facts.map((f) => f.id),
          sortReason: plan.sort
            ? `按 ${plan.sort.field} ${plan.sort.direction === "desc" ? "降序" : "升序"}`
            : "默认按总市值降序",
        });
        blocks.push({
          type: "source_drawer",
          state: "ready",
          title: "来源与口径",
          sourceIds: sources.map((s) => s.id),
        });

        const draft = {
          runId,
          asOf: snap.asOf,
          blocks,
          facts,
          sources,
          warnings,
        };
        const claims = composeTemplateClaims(draft);
        const verified = verifyClaims(claims, facts);
        return finish({ ...draft, claims: verified.ok ? verified.claims : [] });
      }

      if (plan.kind === "metric") {
        const series = await market.getSeries({
          tsCode: plan.security.tsCode,
          metric: plan.metric,
          period: plan.period,
          adjust: plan.metric === "close" ? "qfq" : "none",
        });
        sources.push(...series.sources);
        warnings.push(...series.warnings);
        const last = series.points.at(-1);
        const lastFact: Fact = {
          id: fid("last", { m: plan.metric, v: last?.value, d: last?.date }),
          label: `${plan.security.name} ${plan.metric}`,
          value: last?.value ?? null,
          unit: series.unit,
          asOf: last?.date,
          methodology: series.methodology,
          sourceIds: series.sources.map((s) => s.id),
        };
        facts.push(lastFact);

        let percentile: number | null = null;
        if (["pe_ttm", "pb", "ps_ttm"].includes(plan.metric) && series.points.length) {
          percentile = percentileRank(
            series.points.map((p) => p.value),
            last!.value,
          );
          if (percentile != null) {
            facts.push({
              id: fid("pct", { m: plan.metric, p: percentile }),
              label: `${plan.metric} 历史分位`,
              value: Number(percentile.toFixed(1)),
              unit: "%",
              asOf: last?.date,
              methodology: "percentile rank within requested window",
              sourceIds: series.sources.map((s) => s.id),
            });
          }
        }

        blocks.push({
          type: "metric_card",
          state: last ? "ready" : "empty",
          title: `${plan.security.name} · ${plan.metric}`,
          factIds: facts.map((f) => f.id),
          description: percentile != null ? `窗口内分位 ${percentile.toFixed(1)}%` : series.methodology,
        });
        blocks.push({
          type: "trend_chart",
          state: series.points.length ? "ready" : "empty",
          title: `${plan.metric} 趋势`,
          metric: plan.metric,
          points: series.points,
          factIds: [lastFact.id],
        });
        blocks.push({
          type: "source_drawer",
          state: "ready",
          title: "来源与口径",
          sourceIds: sources.map((s) => s.id),
        });

        const draft = {
          runId,
          asOf: last?.date ?? plan.period.end,
          blocks,
          facts,
          sources,
          warnings,
        };
        const claims = composeTemplateClaims(draft);
        const verified = verifyClaims(claims, facts);
        return finish({ ...draft, claims: verified.ok ? verified.claims : [] });
      }

      if (plan.kind === "disclosure") {
        const items = await market.getDisclosures({
          tsCode: plan.security.tsCode,
          categories: plan.categories,
          period: plan.period,
        });
        const countFact: Fact = {
          id: fid("disc", items.length),
          label: "披露条数",
          value: items.length,
          unit: "条",
          asOf: plan.period.end,
          methodology: "announcement/forecast metadata",
          sourceIds: ["src-disclosure"],
        };
        facts.push(countFact);
        sources.push({
          id: "src-disclosure",
          provider: process.env.MARKET_DATA_PROVIDER ?? "unset",
          dataset: "anns_d/forecast",
          title: "正式披露元数据",
          asOf: plan.period.end,
          licenseNote: "标题与链接；不承诺 PDF 全文授权",
        });
        blocks.push({
          type: "announcement_list",
          state: items.length ? "ready" : "empty",
          title: `${plan.security.name} 披露`,
          items: items.map((i) => ({
            id: i.id,
            date: i.date,
            title: i.title,
            url: i.url,
            category: i.category,
          })),
          factIds: [countFact.id],
        });
        blocks.push({
          type: "source_drawer",
          state: "ready",
          title: "来源与口径",
          sourceIds: sources.map((s) => s.id),
        });
        const draft = {
          runId,
          asOf: plan.period.end,
          blocks,
          facts,
          sources,
          warnings,
        };
        const claims = composeTemplateClaims(draft);
        const verified = verifyClaims(claims, facts);
        return finish({ ...draft, claims: verified.ok ? verified.claims : [] });
      }

      // portfolioReplay
      const holdings =
        context.holdings && context.holdings.length > 0
          ? context.holdings
          : context.portfolioId === "empty"
            ? []
            : [
                { tsCode: "300502.SZ", name: "新易盛", weight: 40 },
                { tsCode: "300308.SZ", name: "中际旭创", weight: 35 },
                { tsCode: "688256.SH", name: "寒武纪", weight: 25 },
              ];
      const replay = await replayCurrentWeights({
        market,
        holdings,
        period: plan.period,
        benchmarkTsCode: plan.benchmark,
      });
      warnings.push(...replay.warnings);
      const pfFact: Fact = {
        id: fid("pf", replay.portfolioReturn),
        label: "组合回放收益",
        value: replay.portfolioReturn,
        unit: "%",
        asOf: plan.period.end,
        methodology: "sum(weight * qfq total return)",
        sourceIds: ["src-portfolio-replay"],
      };
      const bmFact: Fact = {
        id: fid("bm", replay.benchmarkReturn),
        label: `${replay.benchmark} 基准收益`,
        value: replay.benchmarkReturn,
        unit: "%",
        asOf: plan.period.end,
        methodology: "index close total return",
        sourceIds: ["src-portfolio-replay"],
      };
      const volFact: Fact = {
        id: fid("vol", replay.volatility),
        label: "年化波动率",
        value: replay.volatility,
        unit: "%",
        asOf: plan.period.end,
        methodology: "daily return stdev * sqrt(252)",
        sourceIds: ["src-portfolio-replay"],
      };
      const ddFact: Fact = {
        id: fid("dd", replay.maxDrawdown),
        label: "最大回撤",
        value: replay.maxDrawdown,
        unit: "%",
        asOf: plan.period.end,
        methodology: "peak-to-trough on replay NAV",
        sourceIds: ["src-portfolio-replay"],
      };
      const betaFact: Fact = {
        id: fid("beta", replay.beta),
        label: "Beta",
        value: replay.beta,
        asOf: plan.period.end,
        methodology: "cov(portfolio, benchmark)/var(benchmark)",
        sourceIds: ["src-portfolio-replay"],
      };
      const sharpeFact: Fact = {
        id: fid("sharpe", replay.sharpe),
        label: "Sharpe",
        value: replay.sharpe,
        asOf: plan.period.end,
        methodology: "portfolio return / volatility (rf=0)",
        sourceIds: ["src-portfolio-replay"],
      };
      facts.push(pfFact, bmFact, volFact, ddFact, betaFact, sharpeFact);
      sources.push({
        id: "src-portfolio-replay",
        provider: "analytics",
        dataset: "qfq_close+index_daily",
        title: "当前权重历史回放",
        asOf: plan.period.end,
        licenseNote: replay.boundary,
      });
      blocks.push({
        type: "portfolio_replay",
        state: "ready",
        title: "当前权重历史回放",
        portfolioReturn: replay.portfolioReturn,
        benchmarkReturn: replay.benchmarkReturn,
        benchmark: replay.benchmark,
        period: replay.period,
        attribution: replay.attribution.map((a) => ({
          tsCode: a.tsCode,
          name: a.name,
          contribution: a.contribution,
        })),
        volatility: replay.volatility,
        maxDrawdown: replay.maxDrawdown,
        beta: replay.beta,
        sharpe: replay.sharpe,
        boundary: replay.boundary,
        formulas: `${replay.formulas} 样本窗口：${replay.sampleWindow}。`,
        factIds: facts.map((f) => f.id),
      });
      blocks.push({
        type: "source_drawer",
        state: "ready",
        title: "来源与口径",
        sourceIds: sources.map((s) => s.id),
      });
      const draft = {
        runId,
        asOf: plan.period.end,
        blocks,
        facts,
        sources,
        warnings,
      };
      const claims = composeTemplateClaims(draft);
      const verified = verifyClaims(claims, facts);
      return finish({ ...draft, claims: verified.ok ? verified.claims : [] });
    },
  };
}
