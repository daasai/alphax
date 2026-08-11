import type { LucideIcon } from "lucide-react";
import { Bell, FileSearch, LineChart, MessagesSquare } from "lucide-react";
import type { AskTemplate } from "./types";

export type SearchIntentAction =
  | { type: "ask"; prompt: string }
  | { type: "navigate"; href: string }
  | { type: "ask_watchlist_disclosures" };

export interface SearchIntentCard {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  action: SearchIntentAction;
}

/** Search 页意图卡片 — 对齐 Alpha 三条核心路径 */
export const SEARCH_INTENT_CARDS: SearchIntentCard[] = [
  {
    id: "find-stocks",
    title: "找值得研究的标的",
    description: "按财务、估值、行业筛选 A 股",
    icon: LineChart,
    action: {
      type: "ask",
      prompt: "帮我筛选值得进一步研究的 A 股：先澄清我的研究目标，再给出可核查的筛选条件",
    },
  },
  {
    id: "track-premises",
    title: "追踪我的判断前提",
    description: "查看最近的复核触发与待处理提醒",
    icon: Bell,
    action: { type: "navigate", href: "/notifications" },
  },
  {
    id: "analyze-disclosures",
    title: "分析最新公告",
    description: "研究你关注公司的近期披露",
    icon: FileSearch,
    action: { type: "ask_watchlist_disclosures" },
  },
  {
    id: "start-workspace",
    title: "建立研究工作区",
    description: "围绕一家公司或主题开始深度研究",
    icon: MessagesSquare,
    action: { type: "navigate", href: "/conversations" },
  },
];

export const TRENDING_EMPTY_HINT = "开始研究后，这里会出现你的常用搜索";

export const SUGGESTION_CHIPS = [
  "通信设备里市盈率低于40的股票",
  "新易盛过去两年市盈率走势",
  "我的组合当前权重历史回放",
  "中际旭创最近公告",
  "引导我 · 好股票",
];

/**
 * My Asks 七分类模板。条目数按转录实测排布（9/9/9/6/6/3/9），不强制 3×3 网格。
 * Popular 为静态兜底：账户有历史后由「最近使用」动态填充（见 lib/recentAsks.ts）。
 */
export const ASK_TEMPLATES: AskTemplate[] = [
  { id: "p1", category: "Popular", icon: "Zap", text: "回顾本周研究组合" },
  { id: "p2", category: "Popular", icon: "Newspaper", text: "提示重要新闻" },
  { id: "p3", category: "Popular", icon: "HeartPulse", text: "做一次组合健康检查" },
  { id: "p4", category: "Popular", icon: "Search", text: "发现新的研究标的" },
  { id: "p5", category: "Popular", icon: "TrendingUp", text: "今天组合里发生了什么" },
  { id: "p6", category: "Popular", icon: "Megaphone", text: "分析我的自选列表" },
  { id: "p7", category: "Popular", icon: "Activity", text: "评估我的风险画像" },
  { id: "p8", category: "Popular", icon: "ArrowLeftRight", text: "把我和沪深300 做对比" },
  { id: "p9", category: "Popular", icon: "Plug", text: "录入我的持仓数据" },

  { id: "pf1", category: "Portfolio", icon: "LineChart", text: "回顾组合表现" },
  { id: "pf2", category: "Portfolio", icon: "HeartPulse", text: "检查组合健康" },
  { id: "pf3", category: "Portfolio", icon: "ArrowUpDown", text: "显示涨跌前列" },
  { id: "pf4", category: "Portfolio", icon: "ShieldAlert", text: "解释我的风险来源" },
  { id: "pf5", category: "Portfolio", icon: "Layers", text: "检查穿透后的总暴露" },
  { id: "pf6", category: "Portfolio", icon: "Globe", text: "模拟宏观冲击影响" },
  { id: "pf7", category: "Portfolio", icon: "MapPin", text: "按地区拆分盈亏" },
  { id: "pf8", category: "Portfolio", icon: "PieChart", text: "按行业拆分盈亏" },
  { id: "pf9", category: "Portfolio", icon: "FileText", text: "汇总我的研究组合" },

  { id: "rs1", category: "Research", icon: "Sparkles", premium: true, text: "查看本周精选研究" },
  { id: "rs2", category: "Research", icon: "Building2", text: "提示最新研究" },
  { id: "rs3", category: "Research", icon: "Users", text: "获取卖方观点汇总" },
  { id: "rs4", category: "Research", icon: "Cpu", text: "对比算力产业链三家龙头" },
  { id: "rs5", category: "Research", icon: "TrendingUp", text: "最新市场新闻" },
  { id: "rs6", category: "Research", icon: "CalendarDays", text: "查看经济数据日历" },
  { id: "rs7", category: "Research", icon: "FlaskConical", text: "帮我分析新易盛" },
  { id: "rs8", category: "Research", icon: "FlaskConical", text: "检查贵州茅台的财务体检" },
  { id: "rs9", category: "Research", icon: "Landmark", text: "查看陆股通资金动向" },

  { id: "id1", category: "Ideas", icon: "Sprout", text: "面向成长" },
  { id: "id2", category: "Ideas", icon: "Coins", text: "面向股息" },
  { id: "id3", category: "Ideas", icon: "Hourglass", text: "面向长期复利" },
  { id: "id4", category: "Ideas", icon: "Anchor", text: "面向稳健" },
  { id: "id5", category: "Ideas", icon: "Target", text: "面向机会" },
  { id: "id6", category: "Ideas", icon: "Compass", text: "引导我做筛选" },

  { id: "fa1", category: "Fast Actions", icon: "Flag", text: "设定一个研究目标" },
  { id: "fa2", category: "Fast Actions", icon: "FolderPlus", text: "创建虚拟组合" },
  { id: "fa3", category: "Fast Actions", icon: "FolderOpen", text: "显示我的虚拟组合" },
  { id: "fa4", category: "Fast Actions", icon: "Wallet", text: "查看全部研究组合" },
  { id: "fa5", category: "Fast Actions", icon: "PenLine", text: "手工录入组合" },
  { id: "fa6", category: "Fast Actions", icon: "Plug", text: "录入持仓数据" },

  { id: "td1", category: "Trade", icon: "Calculator", text: "分析调仓影响" },
  { id: "td2", category: "Trade", icon: "ListChecks", text: "生成示例调仓清单" },
  { id: "td3", category: "Trade", icon: "Link2", text: "了解券商对接边界" },

  { id: "ed1", category: "Education", icon: "BookOpen", text: "讲讲投资基础" },
  { id: "ed2", category: "Education", icon: "Boxes", text: "讲讲 ETF 是什么" },
  { id: "ed3", category: "Education", icon: "Divide", text: "解释常用估值比率" },
  { id: "ed4", category: "Education", icon: "Landmark", text: "解释价值投资的逻辑" },
  { id: "ed5", category: "Education", icon: "CalendarClock", text: "解释定期定额投入" },
  { id: "ed6", category: "Education", icon: "RefreshCcw", text: "解释可转债怎么运作" },
  { id: "ed7", category: "Education", icon: "ShieldAlert", text: "拆解风险画像的构成" },
  { id: "ed8", category: "Education", icon: "Tag", text: "解释什么算「便宜」的股票" },
  { id: "ed9", category: "Education", icon: "Coins", text: "解释「股息投资」" },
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

export const RESEARCH_SIMULATION_LABEL =
  "模拟研究视图 · 非券商账户余额 · 权重与成本为手工录入";

/**
 * 生成过程的分阶段语义（对齐转录：理解问题 → 检索来源 → 解析条件 → 过滤 → 落地结果）。
 * 其中「解析意图与对象」「执行确定性查询」「生成可核查结果」与 /api/ask 的流式 stage 文案一致，
 * SearchProgress 收到单个 stage 事件时才能定位到对应的阶段行。
 */
export const SEARCH_STAGES = [
  "理解你的问题",
  "解析意图与对象",
  "查找相关来源",
  "执行确定性查询",
  "按行业与估值口径过滤",
  "生成可核查结果",
];
