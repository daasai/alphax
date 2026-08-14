export type EvidenceStatus = "支持" | "削弱" | "冲突" | "证据不足" | "已证伪";
export type ReviewStatus = "无需处理" | "待复核" | "复核中" | "等待数据" | "已处理" | "已关闭";
export type MaterialRole = "支持材料" | "反方材料" | "对照材料";
export type EvidenceImpact = "支持" | "削弱" | "冲突" | "无法判断";
export type VerificationStatus = "已核验" | "待验证" | "已过期" | "口径冲突" | "来源不可用";
export type WorkspaceStatus = "草稿" | "进行中" | "监控中" | "待复核" | "已完成";
export type ReviewPriority = "urgent" | "new" | "data" | "done";
export type ConclusionTag = "事实" | "计算" | "推断";
export type ReviewDispositionKind =
  | "保持原判断"
  | "调整判断"
  | "启动深度研究"
  | "等待数据"
  | "关闭并说明无关/重复";

/** @deprecated use EvidenceStatus — kept for gradual migration aliases */
export type PremiseStatus = EvidenceStatus;

export interface PortfolioHolding {
  code: string;
  name: string;
  theme: string;
  weight: number;
  exposureNote: string;
  linkedWorkspaceIds: string[];
  pendingReviews: number;
}

export interface WatchItem {
  id: string;
  kind: "company" | "theme" | "compare";
  name: string;
  reason: string;
  lastChange: string;
  linkedWorkspaceIds: string[];
}

export interface JudgmentVersion {
  version: number;
  text: string;
  tag: ConclusionTag;
  confirmedAt: string;
  premiseSnapshot?: string[];
}

export interface PremiseVersion {
  id: string;
  text: string;
  falsifyCondition?: string;
  evidenceStatus: EvidenceStatus;
  reviewStatus: ReviewStatus;
  evidenceCount: number;
  updatedAt: string;
  confirmedAt?: string;
}

export interface EvidenceAssessment {
  id: string;
  title: string;
  detail: string;
  materialRole: MaterialRole;
  impact: EvidenceImpact;
  verification: VerificationStatus;
  source: string;
  sourceType: "公开披露" | "授权研究" | "模型综合" | "用户材料";
  occurredAt: string;
  premiseId?: string;
  caveat?: string;
}

export interface MetricSeries {
  id: string;
  object: string;
  label: string;
  unit: string;
  periods: string[];
  values: number[];
  baseline?: number;
  anomalyIndex?: number;
  source: string;
  methodology: string;
  updatedAt: string;
}

export interface ResearchPlan {
  understanding: string;
  objects: string;
  premisesToVerify: string[];
  sourceScope: string;
  gaps: string;
  artifacts: string[];
  strategyLens: string;
}

export interface Workspace {
  id: string;
  title: string;
  status: WorkspaceStatus;
  theme: string;
  relatedCodes: string[];
  oneLiner: string;
  updatedAt: string;
  originalQuestion: string;
  plan?: ResearchPlan;
  judgment?: {
    tag: ConclusionTag;
    conclusion: string;
    counterEvidence: string;
    unknown: string;
    confirmedAt: string;
  };
  judgmentHistory: JudgmentVersion[];
  premises: PremiseVersion[];
  evidence: EvidenceAssessment[];
  ruleDrafts: { id: string; text: string; status: "草案" | "运行中" | "已暂停" }[];
  timeline: { date: string; event: string; decision: string; kind?: "judgment" | "disposition" | "round" }[];
}

export interface ReviewItem {
  id: string;
  title: string;
  priority: ReviewPriority;
  priorityLabel: string;
  workspaceId: string;
  workspaceTitle: string;
  relatedObject: string;
  relatedPremise: string;
  relatedPremiseId: string;
  relatedRule: string;
  whatHappened: string;
  occurredAt: string;
  source: string;
  impact: EvidenceImpact;
  supporting: string;
  opposing: string;
  gap: string;
  oldEvidenceStatus: EvidenceStatus;
  suggestedEvidenceStatus: EvidenceStatus;
  originalJudgment: string;
  suggestedJudgment: string;
  metricSeriesId?: string;
  nextTriggerHint: string;
  processed?: boolean;
  disposition?: ReviewDispositionKind | string;
  reviewWorkflowStatus?: ReviewStatus;
}

export interface MethodCard {
  id: string;
  name: string;
  version: string;
  rawText: string;
  principles: string[];
  factors: string[];
  vetoConditions: string[];
  linkedWorkspaceIds: string[];
}

export interface MonitorRuleVersion {
  id: string;
  text: string;
  rawText: string;
  methodName: string;
  object: string;
  metric: string;
  threshold: string;
  sourceScope: string;
  unmonitorable?: string;
  status: "运行中" | "已暂停" | "草案";
  lastHit: string;
  workspaceId?: string;
}

/** @deprecated alias — use MonitorRuleVersion */
export type RuleRow = MonitorRuleVersion;

export interface CompanyEvent {
  date: string;
  title: string;
  source: string;
  affectedPremiseId?: string;
  affectedPremise?: string;
  materialRole?: MaterialRole;
  impact?: EvidenceImpact;
  verification?: VerificationStatus;
}

export interface CompanyProfile {
  code: string;
  name: string;
  market: string;
  industry: string;
  themes: string[];
  held: boolean;
  watched: boolean;
  dataStatus: string;
  bottomLine: string;
  bottomLineTag: ConclusionTag;
  matrix: { label: string; summary: string; coverage: string }[];
  signals: { title: string; fact: string; premise: string; gap: string }[];
  financials: { label: string; value: string; note: string }[];
  events: CompanyEvent[];
  trendData: MetricSeries[];
  priceSeries?: MetricSeries;
}

export interface TaskTemplate {
  id: string;
  category: string;
  name: string;
  text: string;
  appliesTo: string;
  expected: string;
  lastRun?: string;
}

export interface ExploreCard {
  id: string;
  group: string;
  title: string;
  description: string;
  estimatedRange: string;
}

export interface DecisionRecord {
  id: string;
  date: string;
  object: string;
  action: string;
  reason: string;
  workspaceTitle: string;
  nextTrigger?: string;
  judgmentVersion?: number;
}

export interface QuickAnswer {
  headline: string;
  value: string;
  unit?: string;
  methodology: string;
  source: string;
  occurredAt: string;
  metricSeriesId?: string;
  caveats?: string;
}

export interface MonitorDraft {
  rawText: string;
  object: string;
  metric: string;
  threshold: string;
  sourceScope: string;
  unmonitorable: string;
}

export interface ExposureNode {
  id: string;
  label: string;
  kind: "driver" | "holding" | "theme";
  evidenceStatus: EvidenceStatus;
  href?: string;
  weight?: number;
}

export interface ExposureEdge {
  from: string;
  to: string;
  weight: number;
}

export interface ExposureGraph {
  nodes: ExposureNode[];
  edges: ExposureEdge[];
}

export type AskIntent =
  | "quick"
  | "plan"
  | "monitor"
  | "review"
  | "guide"
  | "company"
  | "compare"
  | "generic";

export interface DisposeResult {
  judgmentVersion?: number;
  nextTrigger: string;
  monitorContinues: boolean;
  message: string;
}
