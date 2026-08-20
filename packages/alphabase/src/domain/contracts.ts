import type {
  DateRange,
  Disclosure,
  DisclosureQuery,
  Judgment,
  JudgmentVersion,
  MarketSnapshot,
  MetricSeries,
  MonitorCondition,
  MonitorRuleVersion,
  PremiseEvidence,
  QueryPlan,
  ResearchContext,
  ResearchResult,
  ReviewDisposition,
  ReviewItem,
  RunStatus,
  SecurityRef,
  SeriesQuery,
  SnapshotQuery,
} from "./types";

export interface MarketData {
  getLatestTradeDate(): Promise<string>;
  searchSecurities(query: string): Promise<SecurityRef[]>;
  getSnapshot(query: SnapshotQuery): Promise<MarketSnapshot>;
  getSeries(query: SeriesQuery): Promise<MetricSeries>;
  getDisclosures(query: DisclosureQuery): Promise<Disclosure[]>;
  getIndexDaily(
    tsCode: string,
    period: DateRange,
  ): Promise<Array<{ tradeDate: string; close: number; pctChg: number }>>;
  getLatestTradeDate(): Promise<string>;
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

/** Spec §8.2 — judgment versioning (bitemporal persistence TBD) */
export interface JudgmentStore {
  list(userId: string): Promise<Judgment[]>;
  get(judgmentId: string): Promise<Judgment | null>;
  create(input: {
    userId: string;
    subjectTicker: string;
    subjectName: string;
    thesisStatement: string;
    premises: JudgmentVersion["premises"];
  }): Promise<{ judgmentId: string; versionId: string }>;
  appendVersion(
    judgmentId: string,
    input: Pick<JudgmentVersion, "thesisStatement" | "premises" | "agentModelVersion">,
  ): Promise<{ versionId: string; version: number }>;
  getVersion(versionId: string): Promise<JudgmentVersion | null>;
}

/** Spec §8.2 — monitor conditions and compiled rule versions */
export interface MonitorStore {
  list(userId: string, judgmentId?: string): Promise<MonitorCondition[]>;
  create(input: {
    judgmentId: string;
    naturalLanguage: string;
    rule: Omit<MonitorRuleVersion, "id" | "conditionId" | "version" | "compiledAt">;
  }): Promise<{ conditionId: string; ruleVersionId: string }>;
  updateStatus(conditionId: string, status: MonitorCondition["status"]): Promise<void>;
  getLatestRule(conditionId: string): Promise<MonitorRuleVersion | null>;
}

/** Spec §8.2 — review workflow (triggers, dispositions) */
export interface ReviewStore {
  listPending(userId: string): Promise<ReviewItem[]>;
  create(input: Omit<ReviewItem, "id" | "createdAt" | "status">): Promise<{ reviewItemId: string }>;
  updateStatus(reviewItemId: string, status: ReviewItem["status"], snoozedUntil?: string): Promise<void>;
  saveDisposition(
    reviewItemId: string,
    disposition: Omit<ReviewDisposition, "id" | "reviewItemId" | "createdAt">,
  ): Promise<{ dispositionId: string }>;
}

/** Spec §8.2 — premise evidence assessments */
export interface EvidenceStore {
  listForPremise(premiseId: string): Promise<PremiseEvidence[]>;
  add(evidence: Omit<PremiseEvidence, "id" | "createdAt">): Promise<{ evidenceId: string }>;
  updateVerification(
    evidenceId: string,
    status: PremiseEvidence["verificationStatus"],
  ): Promise<void>;
}
