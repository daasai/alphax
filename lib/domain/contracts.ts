import type {
  DateRange,
  Disclosure,
  DisclosureQuery,
  MarketSnapshot,
  MetricSeries,
  QueryPlan,
  ResearchContext,
  ResearchResult,
  RunStatus,
  SecurityRef,
  SeriesQuery,
  SnapshotQuery,
} from "./types";

export interface MarketData {
  searchSecurities(query: string): Promise<SecurityRef[]>;
  getSnapshot(query: SnapshotQuery): Promise<MarketSnapshot>;
  getSeries(query: SeriesQuery): Promise<MetricSeries>;
  getDisclosures(query: DisclosureQuery): Promise<Disclosure[]>;
  getIndexDaily(
    tsCode: string,
    period: DateRange,
  ): Promise<Array<{ tradeDate: string; close: number; pctChg: number }>>;
}

export interface QueryPlanner {
  plan(input: string, context?: ResearchContext): Promise<QueryPlan>;
}

export interface ResearchEngine {
  execute(plan: QueryPlan, context?: ResearchContext): Promise<ResearchResult>;
}

export interface RunStore {
  create(input: {
    userInput: string;
    userInputHash: string;
    promptVersion: string;
    model?: string;
  }): Promise<{ runId: string }>;
  update(
    runId: string,
    patch: {
      status?: RunStatus;
      planJson?: unknown;
      resultHash?: string;
      tokensIn?: number;
      tokensOut?: number;
      latencyMs?: number;
      stageLatencies?: Record<string, number>;
      errorClass?: string;
      errorMessage?: string;
      timelineEvent?: { at: string; status: RunStatus; note?: string };
    },
  ): Promise<void>;
  get(runId: string): Promise<{
    id: string;
    status: RunStatus;
    userInput: string;
    planJson: unknown;
    timelineJson: unknown;
  } | null>;
}
