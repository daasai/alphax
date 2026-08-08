import type {
  AskTemplate,
  HistoryItem,
  Holding,
  IntentCard,
  MarketCard,
  NewsItem,
  ResearchCard,
  ResearchQuestion,
  WatchlistItem,
} from "./types";

export const USER_NAME = "研究者";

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
  { ticker: "000001.SZ", name: "平安银行", weight: 8, changePct: -0.15, price: 12.4, value: 198400 },
  { ticker: "600030.SH", name: "中信证券", weight: 6, changePct: -0.92, price: 22.8, value: 136800 },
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
  { id: "a14", category: "Ideas", text: "白酒板块低估值机会" },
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
  Trade: "交易前研究",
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
  { id: "i7", title: "上证50ETF 对比", description: "低费率 ETF 选择指南", resultCount: 12, group: "motivation", scope: "funds" },
  { id: "i8", title: "宽基指数 ETF", description: "沪深300、中证500 跟踪工具", resultCount: 28, group: "motivation", scope: "funds" },
];

export const RESEARCH_CARDS: ResearchCard[] = [
  { id: "r1", title: "寒武纪：AI 芯片国产替代加速", provider: "Wind 资讯", locked: false, summary: "算力需求持续旺盛，国产 GPU 替代空间分析。", date: "2026-08-02" },
  { id: "r2", title: "A 股高股息策略适用性分析", provider: "国泰君安研究", locked: true, summary: "高股息率标的在利率下行周期的配置价值。", date: "2026-08-01" },
  { id: "r3", title: "平安银行：净息差趋势展望", provider: "中信证券研究", locked: false, summary: "负债成本趋稳；贷款规模温和增长。", date: "2026-07-30" },
  { id: "r4", title: "光模块供应链全景", provider: "招商证券研究", locked: true, summary: "800G 升级周期下新易盛、中际旭创竞争格局。", date: "2026-07-28" },
];

export const RESEARCH_PROVIDERS = [
  { id: "p1", name: "Wind 资讯", tier: "已含" },
  { id: "p2", name: "国泰君安研究", tier: "Premium" },
  { id: "p3", name: "中信证券研究", tier: "已含" },
  { id: "p4", name: "招商证券研究", tier: "Premium" },
];

export const RESEARCH_QUESTIONS: ResearchQuestion[] = [
  { id: "rq1", question: "通信设备板块当前估值分位如何？", locked: false },
  { id: "rq2", question: "哪些宽基 ETF 追踪误差最小？", locked: false },
  { id: "rq3", question: "我的组合相对沪深300表现如何？", locked: true },
  { id: "rq4", question: "我的 AI 暴露集中度有多高？", locked: true },
];

export const HISTORY_ITEMS: HistoryItem[] = [
  { id: "h1", title: "通信设备里市盈率低于40的股票", preview: "14 条结果 · 工业富联、中兴通讯…", createdAt: "2026-08-04T13:20:00Z", pinned: true, type: "search" },
  { id: "h2", title: "我的组合相对市场表现如何？", preview: "相对沪深300 +0.39% · 归因已就绪", createdAt: "2026-08-04T11:05:00Z", pinned: false, type: "analysis" },
  { id: "h3", title: "引导我 · 好股票", preview: "已澄清成长目标 · 后续问题", createdAt: "2026-08-03T16:40:00Z", pinned: false, type: "conversation" },
  { id: "h4", title: "每日快照", preview: "持仓上涨 1.78% · 2 个异动", createdAt: "2026-08-03T09:10:00Z", pinned: false, type: "conversation" },
];

export const RESEARCH_SIMULATION_LABEL =
  "模拟研究视图 · 非券商账户余额 · 权重与成本为手工录入";

export const SEARCH_STAGES = [
  "解析筛选条件",
  "加载 A 股快照",
  "应用行业与估值过滤",
  "生成可核查结果",
];

export const PORTFOLIO_VALUE = 2969590;
export const PORTFOLIO_DAY_CHANGE = 52900;
export const PORTFOLIO_DAY_PCT = 1.78;
export const PORTFOLIO_VS_MARKET = 0.39;
export const BENCHMARK_LABEL = "沪深300";
export const BENCHMARK_VALUE = 3856.42;
export const BENCHMARK_PCT = 0.65;
