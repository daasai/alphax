import { z } from "zod";

export type AccessStatus = "available" | "stale" | "waiting" | "denied" | "failed";

export interface SecurityRef {
  tsCode: string;
  symbol: string;
  name: string;
  industry?: string | null;
  market?: string | null;
}

export interface DateRange {
  start: string; // YYYYMMDD
  end: string; // YYYYMMDD
}

export type MetricId =
  | "close"
  | "pct_chg"
  | "pe_ttm"
  | "pb"
  | "ps_ttm"
  | "dv_ttm"
  | "total_mv"
  | "turnover_rate"
  | "roe"
  | "grossprofit_margin"
  | "netprofit_yoy"
  | "or_yoy";

export type DisclosureCategory = "announcement" | "forecast" | "express" | "financial";

export type FilterOp = "eq" | "gte" | "lte" | "between" | "in" | "contains";

export interface Filter {
  field: string;
  op: FilterOp;
  value: string | number | Array<string | number>;
}

export interface Sort {
  field: string;
  direction: "asc" | "desc";
}

export type QueryPlan =
  | {
      kind: "screen";
      universe: "A_SHARE";
      filters: Filter[];
      sort?: Sort;
      limit: number;
    }
  | {
      kind: "metric";
      security: SecurityRef;
      metric: MetricId;
      period: DateRange;
    }
  | {
      kind: "disclosure";
      security: SecurityRef;
      categories: DisclosureCategory[];
      period: DateRange;
    }
  | {
      kind: "portfolioReplay";
      portfolioId: string;
      benchmark: "000300.SH";
      period: DateRange;
    }
  | {
      kind: "clarify";
      question: string;
      missing: string[];
      followUps?: string[];
    };

export const filterSchema = z.object({
  field: z.string(),
  op: z.enum(["eq", "gte", "lte", "between", "in", "contains"]),
  value: z.union([z.string(), z.number(), z.array(z.union([z.string(), z.number()]))]),
});

export const queryPlanSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("screen"),
    universe: z.literal("A_SHARE"),
    filters: z.array(filterSchema),
    sort: z
      .object({
        field: z.string(),
        direction: z.enum(["asc", "desc"]),
      })
      .optional(),
    limit: z.number().int().min(1).max(100),
  }),
  z.object({
    kind: z.literal("metric"),
    security: z.object({
      tsCode: z.string(),
      symbol: z.string(),
      name: z.string(),
      industry: z.string().nullable().optional(),
      market: z.string().nullable().optional(),
    }),
    metric: z.enum([
      "close",
      "pct_chg",
      "pe_ttm",
      "pb",
      "ps_ttm",
      "dv_ttm",
      "total_mv",
      "turnover_rate",
      "roe",
      "grossprofit_margin",
      "netprofit_yoy",
      "or_yoy",
    ]),
    period: z.object({ start: z.string(), end: z.string() }),
  }),
  z.object({
    kind: z.literal("disclosure"),
    security: z.object({
      tsCode: z.string(),
      symbol: z.string(),
      name: z.string(),
      industry: z.string().nullable().optional(),
      market: z.string().nullable().optional(),
    }),
    categories: z.array(z.enum(["announcement", "forecast", "express", "financial"])),
    period: z.object({ start: z.string(), end: z.string() }),
  }),
  z.object({
    kind: z.literal("portfolioReplay"),
    portfolioId: z.string(),
    benchmark: z.literal("000300.SH"),
    period: z.object({ start: z.string(), end: z.string() }),
  }),
  z.object({
    kind: z.literal("clarify"),
    question: z.string(),
    missing: z.array(z.string()),
    followUps: z.array(z.string()).optional(),
  }),
]);

export interface Fact {
  id: string;
  label: string;
  value: number | string | null;
  unit?: string;
  asOf?: string;
  methodology?: string;
  sourceIds: string[];
}

export interface SourceRef {
  id: string;
  provider: string;
  dataset: string;
  title: string;
  url?: string;
  asOf?: string;
  licenseNote?: string;
}

export type BlockState = "ready" | "loading" | "empty" | "partial" | "stale" | "failed";

export type ResultBlock =
  | {
      type: "metric_card";
      state: BlockState;
      title: string;
      factIds: string[];
      description?: string;
    }
  | {
      type: "trend_chart";
      state: BlockState;
      title: string;
      metric: MetricId;
      points: Array<{ date: string; value: number }>;
      factIds: string[];
      baseline?: number;
    }
  | {
      type: "result_table";
      state: BlockState;
      title: string;
      columns: Array<{ key: string; label: string; unit?: string }>;
      rows: Array<Record<string, string | number | null>>;
      factIds: string[];
      sortReason?: string;
    }
  | {
      type: "announcement_list";
      state: BlockState;
      title: string;
      items: Array<{
        id: string;
        date: string;
        title: string;
        url?: string;
        category?: string;
      }>;
      factIds: string[];
    }
  | {
      type: "source_drawer";
      state: BlockState;
      title: string;
      sourceIds: string[];
    }
  | {
      type: "clarify";
      state: BlockState;
      question: string;
      missing: string[];
      followUps?: string[];
    }
  | {
      type: "portfolio_replay";
      state: BlockState;
      title: string;
      portfolioReturn: number;
      benchmarkReturn: number;
      benchmark: string;
      period: DateRange;
      attribution: Array<{ tsCode: string; name: string; contribution: number }>;
      volatility: number;
      maxDrawdown: number;
      beta: number;
      sharpe: number;
      boundary: string;
      formulas: string;
      factIds: string[];
    };

export interface DataWarning {
  code: string;
  message: string;
}

export interface ResearchResult {
  runId: string;
  asOf: string;
  blocks: ResultBlock[];
  facts: Fact[];
  sources: SourceRef[];
  warnings: DataWarning[];
  claims: Array<{ text: string; factIds: string[] }>;
}

export interface PortfolioHoldingSnapshot {
  tsCode: string;
  name: string;
  weight: number;
}

export interface ResearchContext {
  watchlistIds?: string[];
  portfolioId?: string;
  holdings?: PortfolioHoldingSnapshot[];
  asOf?: string;
  /** Mutable accumulator for per-stage latency (ms) inside engine execution */
  stageTimings?: { fetching: number; calculating: number };
}

export interface SnapshotQuery {
  tradeDate?: string;
  filters?: Filter[];
  sort?: Sort;
  limit?: number;
  tsCodes?: string[];
}

export interface SeriesQuery {
  tsCode: string;
  metric: MetricId;
  period: DateRange;
  adjust?: "none" | "qfq";
}

export interface DisclosureQuery {
  tsCode: string;
  categories: DisclosureCategory[];
  period: DateRange;
}

export interface MarketSnapshotRow {
  security: SecurityRef;
  tradeDate: string;
  close?: number | null;
  pctChg?: number | null;
  peTtm?: number | null;
  pb?: number | null;
  psTtm?: number | null;
  dvTtm?: number | null;
  totalMv?: number | null;
  turnoverRate?: number | null;
  industry?: string | null;
}

export interface MarketSnapshot {
  asOf: string;
  rows: MarketSnapshotRow[];
  warnings: DataWarning[];
  sources: SourceRef[];
}

export interface MetricSeries {
  security: SecurityRef;
  metric: MetricId;
  unit?: string;
  points: Array<{ date: string; value: number }>;
  methodology: string;
  warnings: DataWarning[];
  sources: SourceRef[];
}

export interface Disclosure {
  id: string;
  tsCode: string;
  date: string;
  title: string;
  category: DisclosureCategory;
  url?: string;
  summary?: string;
}

export type RunStatus =
  | "created"
  | "planning"
  | "needs_clarification"
  | "executing"
  | "composing"
  | "completed"
  | "failed";

export const PROMPT_VERSION = "planner.v1";
