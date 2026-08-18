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

/** V3 P0 ETF 比较请求；不携带用户、工作台或产品状态。 */
export type EtfPeriod = "1Y" | "3Y" | "5Y";

export interface EtfRef {
  tsCode: string;
  symbol: string;
  name: string;
  indexName: string;
}

export interface EtfComparisonRequest {
  entities: [string, string];
  period: EtfPeriod;
  benchmark: string;
  asOf?: string;
}

export interface EtfMetric {
  id: "return" | "volatility" | "max_drawdown" | "tracking_difference";
  label: string;
  unit: "%";
  values: Record<string, number | null>;
  status: "ready" | "partial" | "stale" | "failed";
}

export interface EtfComparisonResult {
  runId: string;
  calculationId: string;
  methodVersion: string;
  asOf: string;
  period: EtfPeriod;
  benchmark: string;
  entities: EtfRef[];
  metrics: EtfMetric[];
  series: Record<string, Array<{ date: string; value: number }>>;
  exposures: Array<{
    name: string;
    values: Record<string, number>;
    unit: "%";
  }>;
  facts: Fact[];
  sources: SourceRef[];
  warnings: DataWarning[];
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

/* ------------------------------------------------------------------ */
/* Spec §8.2 domain objects — engineering schema starting point       */
/* ------------------------------------------------------------------ */

export type JudgmentStatus = "active" | "monitoring" | "paused" | "closed";

export interface Judgment {
  id: string;
  userId: string;
  subjectTicker: string;
  subjectName: string;
  status: JudgmentStatus;
  latestVersionId: string;
  createdAt: string;
  updatedAt: string;
}

export interface PremiseSnapshot {
  id: string;
  text: string;
  status: "active" | "invalidated" | "confirmed";
  evidenceIds: string[];
}

export interface JudgmentDiff {
  summary: string;
  premiseChanges: Array<{ premiseId: string; before: string; after: string }>;
}

export interface JudgmentVersion {
  id: string;
  judgmentId: string;
  version: number;
  thesisStatement: string;
  premises: PremiseSnapshot[];
  disposition: ReviewDisposition | null;
  agentModelVersion?: string;
  createdAt: string;
  diff: JudgmentDiff | null;
}

export type EvidenceMaterialRole = "supporting" | "contra" | "reference" | "neutral";
export type EvidenceImpact = "supports" | "weakens" | "conflicts" | "undetermined";
export type EvidenceVerification = "verified" | "pending" | "expired" | "conflict" | "unavailable";
export type EvidenceMateriality = "high" | "medium" | "low";

export interface EvidenceSource {
  type:
    | "filing"
    | "earnings_call"
    | "news"
    | "data"
    | "management_statement"
    | "research_report"
    | "user_note";
  url: string | null;
  title: string | null;
  publishedAt: string | null;
  author: string | null;
  dataProvider: string | null;
}

export interface PremiseEvidence {
  id: string;
  premiseId: string;
  judgmentId: string;
  text: string;
  source: EvidenceSource;
  materialRole: EvidenceMaterialRole;
  impactOnPremise: EvidenceImpact;
  verificationStatus: EvidenceVerification;
  materiality: EvidenceMateriality;
  addedByAI: boolean;
  reviewItemId: string | null;
  observedAt: string;
  createdAt: string;
  expiresAt: string | null;
}

export type MonitorConditionStatus = "active" | "paused" | "triggered" | "expired";

export interface MonitorCondition {
  id: string;
  judgmentId: string;
  naturalLanguage: string;
  status: MonitorConditionStatus;
  latestRuleVersionId: string;
  createdAt: string;
}

export interface RuleConditionNode {
  type: "leaf" | "and" | "or";
  metric?: string;
  operator?: ">" | "<" | ">=" | "<=" | "==" | "crosses_below" | "crosses_above";
  threshold?: number;
  children?: RuleConditionNode[];
}

export interface DataRequirement {
  provider: string;
  dataset: string;
  fields: string[];
}

export interface MonitorRuleVersion {
  id: string;
  conditionId: string;
  version: number;
  compiledAt: string;
  conditions: RuleConditionNode;
  dataRequirements: DataRequirement[];
  evaluationFrequency: "real_time" | "daily" | "weekly" | "earnings" | "calendar_driven";
  compiledByModel: string;
}

export type ReviewTriggerSource =
  | "monitor_condition"
  | "user_request"
  | "scheduled"
  | "earnings_event";

export type ReviewItemStatus = "pending" | "in_review" | "snoozed" | "completed" | "skipped";

export interface ReviewItem {
  id: string;
  judgmentId: string;
  triggeredBy: ReviewTriggerSource;
  triggerRuleVersionId?: string;
  triggerReason: string;
  status: ReviewItemStatus;
  priority: "urgent" | "normal" | "low";
  createdAt: string;
  snoozedUntil?: string;
  completedAt?: string;
  dispositionId?: string;
}

export interface PremiseUpdate {
  premiseId: string;
  text: string;
  status: PremiseSnapshot["status"];
}

export interface ReviewDisposition {
  id: string;
  reviewItemId: string;
  action: "keep" | "adjust" | "deep_research" | "wait" | "close";
  rationale: string;
  premiseUpdates: PremiseUpdate[];
  evidenceAssessment: {
    supportingEvidence: string[];
    contradictingEvidence: string[];
    overallVerdict: "confirmed" | "weakened" | "invalidated" | "unchanged";
    aiDebateTranscript?: string;
  };
  resultingJudgmentVersionId?: string;
  postmortem?: {
    outcomeVerdict: "thesis_confirmed" | "thesis_failed" | "incomplete" | "external_factor";
    lessonsLearned: string;
    premisesValidated: string[];
    premisesInvalidated: string[];
  };
  createdAt: string;
  aiAssisted: boolean;
  aiModelVersion?: string;
}

export interface InvestmentSubject {
  id: string;
  userId: string;
  ticker: string;
  name: string;
  currency: string;
  exchange?: string;
  country?: string;
  assetClass: "equity" | "etf" | "fixed_income" | "commodity" | "crypto" | "other";
  dataSource: "tushare" | "cninfo" | "akshare" | "manual";
  activeJudgmentId?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CalculationSnapshot {
  id: string;
  formula: string;
  inputFactIds: string[];
  benchmark?: string;
  serviceVersion: string;
  state: BlockState;
  computedAt: string;
}

export interface ComponentRecipe {
  id: string;
  questionType: string;
  blockTypes: ResultBlock["type"][];
  presentationState: BlockState;
}
