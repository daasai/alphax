export type NavId =
  | "conversations"
  | "dashboard"
  | "notifications"
  | "investments"
  | "research"
  | "search"
  | "trade"
  | "history";

export type AskIntent = "search" | "portfolio" | "guide" | "generic";

export type MyAsksCategory =
  | "Popular"
  | "Portfolio"
  | "Research"
  | "Ideas"
  | "Fast Actions"
  | "Trade"
  | "Education";

export interface Holding {
  ticker: string;
  name: string;
  weight: number;
  changePct: number;
  price: number;
  value: number;
}

export type PortfolioHoldingMode = "weight" | "quantity";

export interface PortfolioHolding {
  tsCode: string;
  name: string;
  weight?: number;
  quantity?: number;
  referenceCost?: number;
  mode: PortfolioHoldingMode;
}

export interface ResearchPortfolio {
  id: string;
  name: string;
  holdings: PortfolioHolding[];
  isActive?: boolean;
  isConfirmed?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type InvestmentContextKind = "portfolio" | "holding" | "watchlist";

export interface InvestmentContextChip {
  id: string;
  kind: InvestmentContextKind;
  label: string;
  tsCode?: string;
  portfolioId?: string;
}

export interface WatchlistItem {
  /** tsCode format e.g. "300502.SZ" — canonical identifier (from DB) */
  tsCode?: string;
  /** legacy ticker alias — same value as tsCode, kept for backward compat */
  ticker: string;
  name: string;
  changePct?: number;
  price?: number;
}

export interface MarketCard {
  id: string;
  label: string;
  value: number;
  changePct: number;
}

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  time: string;
  sentiment: string;
}

export interface GoldEtfRow {
  ticker: string;
  name: string;
  expenseRatio: number;
  aum: string;
  ytd: number;
  category: string;
  source: string;
}

export interface SourceRef {
  id: number;
  domain: string;
  url: string;
}

export interface ResearchCard {
  id: string;
  title: string;
  provider: string;
  locked: boolean;
  summary: string;
  date: string;
}

export interface ResearchQuestion {
  id: string;
  question: string;
  locked: boolean;
}

export interface AskTemplate {
  id: string;
  category: MyAsksCategory;
  text: string;
  /** lucide 图标名，用于 My Asks 卡片 */
  icon?: string;
  /** 需要 Premium 订阅，卡片显示皇冠标记 */
  premium?: boolean;
}

export interface HistoryItem {
  id: string;
  title: string;
  preview: string;
  createdAt: string;
  pinned: boolean;
  type: "conversation" | "search" | "analysis";
  conversationId?: string;
  savedSearchId?: string;
}

export interface SavedSearch {
  id: string;
  title: string;
  utterance: string;
  compiledCriteria: string[];
  scope: string;
  sortRule?: string;
  visibleColumns: string[];
  snapshotAt: string;
  providerMode: string;
  runId: string;
  result: import("@alpha/alphabase/domain/types").ResearchResult;
  savedAt: string;
  pinned?: boolean;
}

export interface TradeOrder {
  id: string;
  side: "buy" | "sell";
  ticker: string;
  qty: number;
  status: "open" | "pending" | "filled";
  submittedAt: string;
}

export interface Transaction {
  id: string;
  type: string;
  amount: number;
  date: string;
  note: string;
}

export type MessageRole = "user" | "ai" | "system";

export interface AiSearchPayload {
  kind: "search";
  text: string;
  tickers: string[];
  citations: number[];
  disclaimer: string;
  sources: SourceRef[];
  rows: GoldEtfRow[];
  stages?: string[];
}

export interface AiPortfolioPayload {
  kind: "portfolio";
  summary: string;
  period: string;
  portfolioReturn: number;
  benchmarkReturn: number;
  benchmark: string;
  attribution: { ticker: string; contribution: number }[];
  beta: number;
  sharpe: number;
  volatility?: number;
  maxDrawdown?: number;
  sampleWindow?: string;
  formulas?: string;
  riskNote: string;
  boundary: string;
}

export interface AiGuidePayload {
  kind: "guide";
  clarification: string;
  followUps: string[];
}

export interface AiGenericPayload {
  kind: "generic";
  text: string;
}

/** 个股叙述五段 —— 行情条/持仓行进入的叙述式回答 */
export interface AiStockNarrativePayload {
  kind: "stockNarrative";
  narrative: import("./stockNarrative").StockNarrative;
}

export interface AiResearchPayload {
  kind: "research";
  result: import("@alpha/alphabase/domain/types").ResearchResult;
  plan?: import("@alpha/alphabase/domain/types").QueryPlan;
  stages?: string[];
  utterance?: string;
  compiledCriteria?: string[];
  providerMode?: string;
  isSnapshot?: boolean;
  savedSearchId?: string;
}

export type AiPayload =
  | AiSearchPayload
  | AiPortfolioPayload
  | AiGuidePayload
  | AiGenericPayload
  | AiStockNarrativePayload
  | AiResearchPayload;

export interface ChatMessage {
  id: string;
  role: MessageRole;
  text?: string;
  payload?: AiPayload;
  createdAt: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: string;
  context?: InvestmentContextChip[];
  pinned?: boolean;
  archived?: boolean;
}

export interface IntentCard {
  id: string;
  title: string;
  description: string;
  resultCount: number;
  group: "motivation" | "event";
  scope: "forYou" | "stocks" | "funds";
}
