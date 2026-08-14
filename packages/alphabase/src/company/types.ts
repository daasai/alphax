/**
 * 个股页（overlay）数据模型 — 10 tab 全字段。
 * 转录依据：docs/research/magnifi-transcript/10-company-page.md
 *
 * 本地化口径：基准 SPY → 沪深300；13F → 基金季报持仓；
 * Insider → 董监高增减持；Congress → 陆股通（北向资金）。
 */

export type DisclaimerKind =
  | "aiNarrative"
  | "modelScore"
  | "positionEstimate"
  | "companyProfile"
  | "analystAggregate"
  | "forwardLooking"
  | "regulatory";

export type CompanyRelation = "owned" | "following";

export type CompanyTabId =
  | "bottomLine"
  | "position"
  | "performance"
  | "basics"
  | "news"
  | "financials"
  | "ratings"
  | "estimates"
  | "ownership"
  | "health";

export interface CompanyTabMeta {
  id: CompanyTabId;
  /** tab 导航短标签 */
  label: string;
  /** tab 内大写区块标签 */
  sectionLabel: string;
  /** 仅 Owned 关系可见 */
  ownedOnly?: boolean;
  disclaimers: DisclaimerKind[];
}

export type MarketStatus = "open" | "closed" | "pre" | "halt";

export interface CompanyIdentity {
  tsCode: string;
  name: string;
  sector: string;
  industry: string;
  exchangeLabel: string;
  website: string;
  marketStatus: MarketStatus;
  /** 行情最后更新时刻文案 */
  updatedAt: string;
  /** 数据快照日 */
  asOf: string;
  marketCap: string;
  price: number;
  changeAbs: number;
  changePct: number;
  /** 无行情（停牌/未开盘）时价格降级展示 */
  priceUnavailable?: boolean;
}

/* ── Tab 1 The Bottom Line ─────────────────────────────── */

export interface SignalCard {
  id: "analyst" | "news" | "health" | "smartMoney";
  label: string;
  /** 数据未就绪时为 null，渲染 `—` */
  verdict: string | null;
  anchor: string | null;
}

export interface BottomLineTab {
  headline: string;
  quickRead: string;
  take: string;
  signals: SignalCard[];
}

/* ── Tab 2 Position（仅 Owned） ──────────────────────────── */

export interface PositionTab {
  headline: string;
  quickRead: string;
  marketValue: string;
  shares: string;
  avgCost: string;
  unrealizedAbs: string;
  unrealizedPct: string;
  portfolioWeight: string;
  costCompare: string;
  directExposure: string;
  /** 本地化：持有位置 → 研究组合归属 */
  heldIn: { name: string; value: string }[];
}

/* ── Tab 3 Performance ─────────────────────────────────── */

export type PeriodKey = "1WK" | "1M" | "3M" | "YTD" | "1Y" | "3YR" | "ALL";

export const PERIOD_KEYS: PeriodKey[] = ["1WK", "1M", "3M", "YTD", "1Y", "3YR", "ALL"];

export const PERIOD_LABELS: Record<PeriodKey, string> = {
  "1WK": "1周",
  "1M": "1月",
  "3M": "3月",
  YTD: "年初至今",
  "1Y": "1年",
  "3YR": "3年",
  ALL: "全部",
};

export interface ReturnRow {
  period: PeriodKey;
  self: number;
  benchmark: number;
  relative: number;
}

export interface PerformanceTab {
  headline: string;
  subtitle: string;
  benchmarkLabel: string;
  defaultPeriod: PeriodKey;
  priceChangePct: number;
  relativePct: number;
  returns: ReturnRow[];
  range52w: { low: number; high: number; positionPct: number };
  risk: {
    beta: string;
    vol3m: string;
    sharpe3m: string;
    maxDrawdown: string;
    volume: string;
    avgVolume: string;
  };
  riskNote: string;
}

/* ── Tab 4 Basics ──────────────────────────────────────── */

export interface Executive {
  name: string;
  title: string;
  /** 未披露薪酬时为 null，渲染「薪酬未披露」 */
  pay: string | null;
}

export interface BasicsTab {
  headline: string;
  subtitle: string;
  context: string[];
  description: string;
  leadership: Executive[];
  glance: { label: string; value: string }[];
  tags: string[];
}

/* ── Tab 5 News ────────────────────────────────────────── */

export type NewsSentiment = "upbeat" | "cautious" | "neutral";

export const NEWS_SENTIMENT_LABELS: Record<NewsSentiment, string> = {
  upbeat: "偏正面",
  cautious: "偏谨慎",
  neutral: "中性",
};

export interface CompanyNewsItem {
  id: string;
  source: string;
  date: string;
  sentiment: NewsSentiment;
  /** 官方披露优先于媒体二次解读 */
  official: boolean;
  title: string;
  summary: string;
  url: string;
}

export interface NewsTab {
  headline: string;
  sentimentSummary: string;
  counts: { upbeat: number; cautious: number; neutral: number; total: number };
  items: CompanyNewsItem[];
}

/* ── Tab 6 Financials ──────────────────────────────────── */

export type StatementKind = "income" | "balance" | "cashflow";
export type StatementFreq = "quarterly" | "annual";

export const STATEMENT_KIND_LABELS: Record<StatementKind, string> = {
  income: "利润表",
  balance: "资产负债表",
  cashflow: "现金流量表",
};

export const STATEMENT_FREQ_LABELS: Record<StatementFreq, string> = {
  quarterly: "单季",
  annual: "年度",
};

export interface StatementRow {
  metric: string;
  values: (string | null)[];
  yoy: string | null;
  /** 利润行的收入占比注释，如「16.83% 营收」 */
  note?: string;
}

export interface MixSlice {
  label: string;
  sharePct: number;
  value: string;
}

export interface NextEarnings {
  period: string;
  date: string;
  timing: string;
  daysUntil: number;
  epsEstimate: string;
}

export interface TrackRecordRow {
  period: string;
  actual: string;
  estimate: string;
  surprise: string;
}

export interface RatioGroup {
  id: string;
  label: string;
  /** 每组的引导问句，点击进入 Ask */
  prompt: string;
  items: { label: string; value: string }[];
}

export interface FinancialsTab {
  headline: string;
  nextEarnings: NextEarnings;
  periods: Record<StatementFreq, string[]>;
  statements: Record<StatementFreq, Record<StatementKind, StatementRow[]>>;
  revenueTrend: { label: string; value: number }[];
  revenueMix: { byProduct: MixSlice[]; byGeography: MixSlice[]; window: string };
  trackRecord: TrackRecordRow[];
  ratioGroups: RatioGroup[];
  scoreFootnote: string;
}

/* ── Tab 7 Ratings ─────────────────────────────────────── */

export type CampId = "bulls" | "holds" | "bears";

export interface TargetDot {
  firm: string;
  rating: string;
  target: number;
  date: string;
}

export interface RatingsTab {
  headline: string;
  verdict: {
    rating: string;
    analystCount: number;
    sourceCount: number;
    updatedAt: string;
    avgTarget: string;
    impliedPct: string;
    rangeLow: string;
    rangeHigh: string;
    rangeLowPct: string;
    rangeHighPct: string;
  };
  distribution: {
    now: number;
    avg: number;
    axisMin: number;
    axisMax: number;
    buy: number;
    hold: number;
    sell: number;
    rangeLow: number;
    rangeHigh: number;
    note: string;
    clusterNote: string;
    dots: TargetDot[];
  };
  camps: {
    id: CampId;
    label: string;
    sharePct: number;
    analysts: number;
    avgTarget: string | null;
    thesis: string;
  }[];
  streetMoves: {
    id: string;
    kind: "raised" | "lowered" | "initiated";
    firm: string;
    from: string | null;
    to: string;
    deltaPct: string | null;
    date: string;
  }[];
}

/* ── Tab 8 Estimates ───────────────────────────────────── */

export interface EstimatesTab {
  headline: string;
  nextEarnings: NextEarnings;
  periodChips: Record<StatementFreq, string[]>;
  consensus: {
    period: string;
    eps: string;
    bandNote: string;
    analystCount: number;
    low: string;
    mid: string;
    high: string;
  };
  comparison: {
    metric: string;
    reported: string | null;
    consensus: string;
    impliedGrowth: string;
    uncertainty: string;
    analysts: number;
  }[];
  trackRecord: TrackRecordRow[];
}

/* ── Tab 9 Ownership ───────────────────────────────────── */

export interface OwnershipTab {
  headline: string;
  subtitle: string;
  quickRead: string;
  sections: { id: string; part: string; label: string }[];
  institutional: {
    stakeChange: string;
    ownershipPct: string;
    fundsReporting: string;
    totalStake: string;
    newCount: number;
    increasedCount: number;
    reducedCount: number;
    closedCount: number;
    netNote: string;
    holders: { name: string; shares: string; value: string; change: string }[];
  };
  insider: {
    buys: number;
    sells: number;
    netShares: string;
    keyInsiders: {
      initials: string;
      name: string;
      titles: string;
      net: string;
      filings: { type: string; value: string; date: string }[];
    }[];
  };
  /** 本地化替换 Congress/STOCK Act：陆股通持股 */
  northbound: {
    label: string;
    holdingPct: string;
    changeNote: string;
    note: string;
    rows: { date: string; sharesPct: string; delta: string }[];
  };
}

/* ── Tab 10 Health ─────────────────────────────────────── */

export interface HealthScale {
  label: string;
  display: string;
  value: number;
  min: number;
  max: number;
  bands: string[];
  verdict: string;
  note: string;
  explain: string;
}

export interface HealthTab {
  headline: string;
  composite: HealthScale;
  piotroski: HealthScale;
  altman: HealthScale;
  subScores: { label: string; score: number; max: number; grade: string; note: string }[];
  methodology: string[];
  caveat: string;
}

/* ── 聚合 ──────────────────────────────────────────────── */

export interface CompanyProfile {
  identity: CompanyIdentity;
  relations: CompanyRelation[];
  providers: string[];
  bottomLine: BottomLineTab;
  position?: PositionTab;
  performance: PerformanceTab;
  basics: BasicsTab;
  news: NewsTab;
  financials: FinancialsTab;
  ratings: RatingsTab;
  estimates: EstimatesTab;
  ownership: OwnershipTab;
  health: HealthTab;
}

export const COMPANY_TABS: CompanyTabMeta[] = [
  {
    id: "bottomLine",
    label: "结论速览",
    sectionLabel: "结论速览",
    disclaimers: ["aiNarrative", "modelScore"],
  },
  {
    id: "position",
    label: "我的持仓",
    sectionLabel: "我的持仓",
    ownedOnly: true,
    disclaimers: ["positionEstimate"],
  },
  {
    id: "performance",
    label: "表现",
    sectionLabel: "近期表现",
    disclaimers: ["modelScore"],
  },
  {
    id: "basics",
    label: "公司概况",
    sectionLabel: "公司概况",
    disclaimers: ["companyProfile"],
  },
  {
    id: "news",
    label: "消息面",
    sectionLabel: "消息面",
    disclaimers: ["aiNarrative", "companyProfile"],
  },
  {
    id: "financials",
    label: "财务",
    sectionLabel: "已披露财务",
    disclaimers: ["companyProfile", "modelScore"],
  },
  {
    id: "ratings",
    label: "一致预期",
    sectionLabel: "卖方一致预期",
    disclaimers: ["analystAggregate", "forwardLooking"],
  },
  {
    id: "estimates",
    label: "预期",
    sectionLabel: "盈利预期",
    disclaimers: ["forwardLooking", "analystAggregate"],
  },
  {
    id: "ownership",
    label: "股东结构",
    sectionLabel: "谁在买卖",
    disclaimers: ["companyProfile", "positionEstimate"],
  },
  {
    id: "health",
    label: "财务体检",
    sectionLabel: "财务体检",
    disclaimers: ["modelScore"],
  },
];

/** 按关系过滤可见 tab：Owned → 10 个，仅 Following → 9 个 */
export function visibleTabs(relations: CompanyRelation[]): CompanyTabMeta[] {
  const owned = relations.includes("owned");
  return COMPANY_TABS.filter((t) => (t.ownedOnly ? owned : true));
}

export const RELATION_LABELS: Record<CompanyRelation, string> = {
  owned: "持有",
  following: "自选",
};

export const MARKET_STATUS_LABELS: Record<MarketStatus, string> = {
  open: "交易中",
  closed: "已收盘",
  pre: "集合竞价",
  halt: "停牌",
};
