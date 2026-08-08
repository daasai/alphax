import type {
  AskTemplate,
  GoldEtfRow,
  HistoryItem,
  Holding,
  IntentCard,
  MarketCard,
  NewsItem,
  ResearchCard,
  ResearchQuestion,
  SourceRef,
  TradeOrder,
  Transaction,
  WatchlistItem,
} from "./types";

export const USER_NAME = "Xarles Ma";

export const MARKET_CARDS: MarketCard[] = [
  { id: "sh", label: "上证指数", value: 3245.67, changePct: 0.82 },
  { id: "sz", label: "深证成指", value: 10532.18, changePct: 1.05 },
  { id: "cyb", label: "创业板指", value: 2145.33, changePct: -0.31 },
  { id: "hs300", label: "沪深300", value: 3856.42, changePct: 0.65 },
];

export const HOLDINGS: Holding[] = [
  { ticker: "300502.SZ", name: "新易盛", weight: 22, changePct: 4.58, price: 181.58, value: 726320 },
  { ticker: "300308.SZ", name: "中际旭创", weight: 18, changePct: 3.49, price: 142.5, value: 498750 },
  { ticker: "688256.SH", name: "寒武纪", weight: 14, changePct: -0.52, price: 620.0, value: 434000 },
  { ticker: "600519.SH", name: "贵州茅台", weight: 12, changePct: 0.22, price: 1680.5, value: 403320 },
  { ticker: "002415.SZ", name: "海康威视", weight: 10, changePct: 0.18, price: 32.8, value: 328000 },
  { ticker: "601318.SH", name: "中国平安", weight: 10, changePct: 0.31, price: 48.6, value: 243000 },
  { ticker: "600036.SH", name: "招商银行", weight: 8, changePct: -0.15, price: 36.2, value: 289600 },
  { ticker: "300750.SZ", name: "宁德时代", weight: 6, changePct: -0.92, price: 198.7, value: 119220 },
];

export const WATCHLIST: WatchlistItem[] = [
  { ticker: "600519.SH", name: "贵州茅台", changePct: 0.22, price: 1680.5 },
  { ticker: "000001.SZ", name: "平安银行", changePct: -0.15, price: 12.42 },
  { ticker: "601318.SH", name: "中国平安", changePct: 0.31, price: 48.6 },
  { ticker: "002415.SZ", name: "海康威视", changePct: 0.18, price: 32.8 },
];

export const NEWS: NewsItem[] = [
  {
    id: "n1",
    title: "新易盛：2026 半年度业绩预告摘要",
    source: "巨潮资讯 · 官方披露",
    time: "今天",
    sentiment: "官方",
  },
  {
    id: "n2",
    title: "通信设备板块：机构观点汇总（二次解读）",
    source: "财经媒体 · 评论",
    time: "2 小时前",
    sentiment: "评论",
  },
];

export const SUGGESTION_CHIPS = [
  "通信设备里市盈率低于40的股票",
  "新易盛过去两年市盈率走势",
  "我的组合当前权重历史回放",
  "中际旭创最近公告",
  "引导我 · 好股票",
];

export const GOLD_ETF_ROWS: GoldEtfRow[] = [
  { ticker: "GLDM", name: "SPDR Gold MiniShares", expenseRatio: 0.1, aum: "$8.2B", ytd: 12.4, category: "实物黄金", source: "ssga.com" },
  { ticker: "IAUM", name: "iShares Gold Trust Micro", expenseRatio: 0.09, aum: "$2.1B", ytd: 12.1, category: "实物黄金", source: "ishares.com" },
  { ticker: "SGOL", name: "abrdn Physical Gold", expenseRatio: 0.17, aum: "$3.4B", ytd: 11.9, category: "实物黄金", source: "abrdn.com" },
  { ticker: "GLD", name: "SPDR Gold Shares", expenseRatio: 0.4, aum: "$62.1B", ytd: 12.0, category: "实物黄金", source: "ssga.com" },
  { ticker: "IAU", name: "iShares Gold Trust", expenseRatio: 0.25, aum: "$28.4B", ytd: 12.0, category: "实物黄金", source: "ishares.com" },
  { ticker: "GDX", name: "VanEck Gold Miners", expenseRatio: 0.51, aum: "$14.2B", ytd: 18.6, category: "矿业", source: "vaneck.com" },
  { ticker: "GDXJ", name: "VanEck Junior Gold Miners", expenseRatio: 0.52, aum: "$5.1B", ytd: 22.1, category: "矿业", source: "vaneck.com" },
  { ticker: "BAR", name: "GraniteShares Gold", expenseRatio: 0.17, aum: "$1.1B", ytd: 12.0, category: "实物黄金", source: "graniteshares.com" },
  { ticker: "OUNZ", name: "VanEck Merk Gold", expenseRatio: 0.25, aum: "$1.0B", ytd: 11.8, category: "实物黄金", source: "vaneck.com" },
  { ticker: "AAAU", name: "Goldman Sachs Physical Gold", expenseRatio: 0.18, aum: "$1.3B", ytd: 12.0, category: "实物黄金", source: "gsam.com" },
  { ticker: "GLTR", name: "abrdn Physical Precious Metals", expenseRatio: 0.6, aum: "$1.0B", ytd: 14.2, category: "一篮子", source: "abrdn.com" },
  { ticker: "RING", name: "iShares MSCI Global Gold Miners", expenseRatio: 0.39, aum: "$0.7B", ytd: 17.4, category: "矿业", source: "ishares.com" },
  { ticker: "GOAU", name: "US Global GO GOLD", expenseRatio: 0.6, aum: "$0.2B", ytd: 19.8, category: "矿业", source: "usfunds.com" },
  { ticker: "SLV", name: "iShares Silver Trust", expenseRatio: 0.5, aum: "$12.8B", ytd: 16.5, category: "白银", source: "ishares.com" },
  { ticker: "SIVR", name: "abrdn Physical Silver", expenseRatio: 0.3, aum: "$1.4B", ytd: 16.3, category: "白银", source: "abrdn.com" },
  { ticker: "PPLT", name: "abrdn Physical Platinum", expenseRatio: 0.6, aum: "$1.0B", ytd: 8.2, category: "铂金", source: "abrdn.com" },
  { ticker: "PHYS", name: "Sprott Physical Gold", expenseRatio: 0.41, aum: "$7.8B", ytd: 11.7, category: "实物黄金", source: "sprott.com" },
  { ticker: "CEF", name: "Sprott Physical Gold & Silver", expenseRatio: 0.45, aum: "$4.2B", ytd: 13.9, category: "一篮子", source: "sprott.com" },
  { ticker: "NUGT", name: "Direxion Daily Gold Miners Bull 2X", expenseRatio: 1.18, aum: "$0.6B", ytd: 34.2, category: "杠杆", source: "direxion.com" },
];

export const GOLD_SOURCES: SourceRef[] = [
  { id: 1, domain: "ssga.com", url: "https://www.ssga.com" },
  { id: 2, domain: "ishares.com", url: "https://www.ishares.com" },
  { id: 3, domain: "vaneck.com", url: "https://www.vaneck.com" },
  { id: 4, domain: "abrdn.com", url: "https://www.abrdn.com" },
];

export const ASK_TEMPLATES: AskTemplate[] = [
  { id: "a1", category: "Popular", text: "这周我的研究组合表现如何？" },
  { id: "a2", category: "Popular", text: "对我组合最重要的新闻有哪些？" },
  { id: "a3", category: "Popular", text: "给我做一次组合健康检查" },
  { id: "a4", category: "Popular", text: "帮我发现新的 A 股投资想法" },
  { id: "a5", category: "Popular", text: "今天研究组合里发生了什么？" },
  { id: "a6", category: "Popular", text: "分析我的观察列表" },
  { id: "a7", category: "Popular", text: "我的风险画像是什么？" },
  { id: "a8", category: "Popular", text: "我的组合相对沪深300表现如何？" },
  { id: "a9", category: "Portfolio", text: "加息会如何影响我的组合？" },
  { id: "a10", category: "Portfolio", text: "今天哪些持仓贡献最大？" },
  { id: "a11", category: "Research", text: "通信设备里市盈率低于40的股票" },
  { id: "a12", category: "Research", text: "总结关于新易盛的最新研究" },
  { id: "a13", category: "Ideas", text: "找半导体行业里 ROE 较高的股票" },
  { id: "a14", category: "Ideas", text: "通信设备里市盈率低于40的股票" },
  { id: "a15", category: "Fast Actions", text: "每日快照" },
  { id: "a16", category: "Fast Actions", text: "显示持仓中的主要涨跌" },
  { id: "a17", category: "Trade", text: "新易盛最近公告与业绩预告" },
  { id: "a18", category: "Education", text: "什么是研究权重，为什么需要归一化？" },
];

export const MY_ASKS_CATEGORY_LABELS: Record<AskTemplate["category"], string> = {
  Popular: "热门",
  Portfolio: "组合",
  Research: "研究",
  Ideas: "想法",
  "Fast Actions": "快捷操作",
  Trade: "交易（仅研究）",
  Education: "教育",
};

export const TRENDING_SEARCHES = [
  "通信设备里市盈率低于40的股票",
  "半导体市净率小于3",
  "新易盛过去两年市盈率走势",
  "白酒行业筛选",
];

export const INTENT_CARDS: IntentCard[] = [
  { id: "i1", title: "通信设备筛选", description: "按估值与市值发现候选", resultCount: 42, group: "motivation", scope: "stocks" },
  { id: "i2", title: "半导体研究", description: "指标趋势与公告披露", resultCount: 86, group: "motivation", scope: "stocks" },
  { id: "i3", title: "白酒板块", description: "行业筛选与估值对比", resultCount: 54, group: "motivation", scope: "stocks" },
  { id: "i4", title: "业绩预告跟踪", description: "官方披露优先", resultCount: 37, group: "event", scope: "stocks" },
  { id: "i5", title: "AI 基础设施", description: "芯片、光模块、设备", resultCount: 98, group: "event", scope: "stocks" },
  { id: "i6", title: "组合回放", description: "相对沪深300表现", resultCount: 61, group: "event", scope: "forYou" },
];

export const RESEARCH_CARDS: ResearchCard[] = [
  { id: "r1", title: "NVDA：资本开支周期延续至 2027", provider: "Morningstar", locked: false, summary: "数据中心需求仍是核心驱动。", date: "2026-08-02" },
  { id: "r2", title: "黄金作为组合对冲工具", provider: "CFRA", locked: true, summary: "实物黄金 ETF 与矿业股的取舍。", date: "2026-08-01" },
  { id: "r3", title: "美国银行：净息差展望", provider: "Zacks", locked: false, summary: "存款成本趋稳；贷款增长偏软。", date: "2026-07-30" },
  { id: "r4", title: "半导体供应链地图", provider: "Benzinga Pro", locked: true, summary: "代工、封装与设备暴露。", date: "2026-07-28" },
];

export const RESEARCH_PROVIDERS = [
  { id: "p1", name: "Morningstar", tier: "Premium" },
  { id: "p2", name: "CFRA", tier: "Premium" },
  { id: "p3", name: "Zacks", tier: "已含" },
  { id: "p4", name: "Benzinga Pro", tier: "Premium" },
];

export const RESEARCH_QUESTIONS: ResearchQuestion[] = [
  { id: "rq1", question: "在最新一轮上涨后，NVDA 估值是否仍然合理？", locked: false },
  { id: "rq2", question: "哪些黄金 ETF 费率最低？", locked: false },
  { id: "rq3", question: "我的组合相对沪深300表现如何？", locked: true },
  { id: "rq4", question: "我的 AI 暴露有多集中？", locked: true },
];

export const HISTORY_ITEMS: HistoryItem[] = [
  { id: "h1", title: "带费率与来源的黄金 ETF", preview: "19 条结果 · GLDM、IAUM、SGOL…", createdAt: "2026-08-04T13:20:00Z", pinned: true, type: "search" },
  { id: "h2", title: "我的组合相对市场表现如何？", preview: "相对 SPY +0.39% · 归因已就绪", createdAt: "2026-08-04T11:05:00Z", pinned: false, type: "analysis" },
  { id: "h3", title: "引导我 · 好股票", preview: "已澄清成长目标 · 后续问题", createdAt: "2026-08-03T16:40:00Z", pinned: false, type: "conversation" },
  { id: "h4", title: "每日快照", preview: "持仓上涨 1.78% · 2 个异动", createdAt: "2026-08-03T09:10:00Z", pinned: false, type: "conversation" },
];

export const TRADE_ORDERS: TradeOrder[] = [
  { id: "t1", side: "buy", ticker: "NVDA", qty: 5, status: "open", submittedAt: "2026-08-04T14:00:00Z" },
  { id: "t2", side: "sell", ticker: "AAPL", qty: 8, status: "pending", submittedAt: "2026-08-04T13:45:00Z" },
  { id: "t3", side: "buy", ticker: "GLDM", qty: 20, status: "filled", submittedAt: "2026-08-01T15:20:00Z" },
];

export const TRANSACTIONS: Transaction[] = [
  { id: "x1", type: "入金", amount: 1000, date: "2026-07-28", note: "来自 Chase ****4210 的 ACH" },
  { id: "x2", type: "股息", amount: 12.4, date: "2026-07-22", note: "AAPL 季度股息" },
  { id: "x3", type: "交易", amount: -842.5, date: "2026-07-15", note: "买入 20 股 GLDM" },
];

export const ACCOUNTS = [
  { id: "rp-ai-optics", name: "AI 光模块研究组合", balance: 0 },
  { id: "rp-defensive", name: "防御型研究组合", balance: 0 },
];

export const PORTFOLIO_VALUE = 3042210;
export const PORTFOLIO_DAY_CHANGE = 54120;
export const PORTFOLIO_DAY_PCT = 1.78;
export const PORTFOLIO_VS_MARKET = 0.39;
export const BENCHMARK_LABEL = "沪深300";
export const BENCHMARK_VALUE = 3856.42;
export const BENCHMARK_PCT = 0.65;
export const SPY_VALUE = BENCHMARK_VALUE;
export const SPY_PCT = BENCHMARK_PCT;
export const PORTFOLIO_SCORE = 62;

export const RESEARCH_SIMULATION_LABEL =
  "模拟研究视图 · 非券商账户余额 · 权重与成本为手工录入";

export const SEARCH_STAGES = [
  "解析筛选条件",
  "加载 A 股快照",
  "应用行业与估值过滤",
  "生成可核查结果",
];
