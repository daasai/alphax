/**
 * Legacy demo/fixture exports. Production code should prefer:
 * - UI copy → @/lib/uiConstants
 * - Seed holdings/watchlist → @/fixtures/seed/demoData (tests only)
 * - Live portfolio/watchlist → useAppStore / API
 */
import type {
  HistoryItem,
  IntentCard,
  MarketCard,
  NewsItem,
  ResearchCard,
  ResearchQuestion,
} from "./types";

export { HOLDINGS, WATCHLIST } from "../fixtures/seed/demoData";

export const MARKET_CARDS: MarketCard[] = [
  { id: "sh", label: "上证指数", value: 3245.67, changePct: 0.82 },
  { id: "sz", label: "深证成指", value: 10532.18, changePct: 1.05 },
  { id: "cyb", label: "创业板指", value: 2145.33, changePct: -0.31 },
  { id: "hs300", label: "沪深300", value: 3856.42, changePct: 0.65 },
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
  { id: "h1", title: "通信设备市盈率低于30筛选", preview: "8 条结果 · 工业富联、中兴通讯…", createdAt: "2026-08-04T13:20:00Z", pinned: true, type: "search" },
  { id: "h2", title: "我的组合相对市场表现如何？", preview: "相对沪深300 +0.39% · 归因已就绪", createdAt: "2026-08-04T11:05:00Z", pinned: false, type: "analysis" },
  { id: "h3", title: "引导我 · 好股票", preview: "已澄清成长目标 · 后续问题", createdAt: "2026-08-03T16:40:00Z", pinned: false, type: "conversation" },
  { id: "h4", title: "每日快照", preview: "持仓上涨 1.78% · 2 个异动", createdAt: "2026-08-03T09:10:00Z", pinned: false, type: "conversation" },
];

export const PORTFOLIO_VALUE = 2969590;
export const PORTFOLIO_DAY_CHANGE = 52900;
export const PORTFOLIO_DAY_PCT = 1.78;
export const PORTFOLIO_VS_MARKET = 0.39;
export const BENCHMARK_LABEL = "沪深300";
export const BENCHMARK_VALUE = 3856.42;
export const BENCHMARK_PCT = 0.65;
