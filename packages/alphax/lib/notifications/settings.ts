/**
 * 通知设置模型 — 频率类（Email/Push）+ 产品分类（Push/实时）二维结构。
 * 转录依据：docs/research/magnifi-transcript/04-notifications.md §5
 */

export type NotifyChannel = "email" | "push" | "realtime";

export const CHANNEL_LABELS: Record<NotifyChannel, string> = {
  email: "邮件",
  push: "推送",
  realtime: "实时",
};

export interface FrequencyToggle {
  id: "daily" | "weekly";
  label: string;
  description: string;
  channels: NotifyChannel[];
}

export const FREQUENCY_TOGGLES: FrequencyToggle[] = [
  {
    id: "daily",
    label: "每日提醒",
    description: "每个交易日收盘后汇总当天的组合变化与触发的监控条件。",
    channels: ["email", "push"],
  },
  {
    id: "weekly",
    label: "每周回顾",
    description: "每周一早汇总上周表现、归因与自选变化。",
    channels: ["email", "push"],
  },
];

export interface ProductCategory {
  id: string;
  label: string;
  description: string;
  channels: NotifyChannel[];
}

export const PRODUCT_SECTION = {
  label: "产品通知",
  description: "开启后，这些能力会在关键时点主动提示你，而不必每天手动检查。",
};

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    id: "marketEvents",
    label: "市场事件",
    description: "可能影响你研究组合的重要波动或趋势变化。",
    channels: ["push", "realtime"],
  },
  {
    id: "portfolioAnalysis",
    label: "组合分析",
    description: "看清哪类资产对你的组合影响最大。",
    channels: ["push", "realtime"],
  },
  {
    id: "portfolioHealth",
    label: "组合健康",
    description: "帮助组合保持均衡、分散，并与你的研究目标一致。",
    channels: ["push", "realtime"],
  },
  {
    id: "research",
    label: "研究更新",
    description: "了解你关注的研究有哪些最新进展，以及对你的影响。",
    channels: ["push", "realtime"],
  },
  {
    id: "conditions",
    label: "监控条件",
    description: "当你设定的价格或指标条件被满足时提醒你。",
    channels: ["push", "realtime"],
  },
  {
    id: "corporateEvents",
    label: "公司事件",
    description: "定期报告、分红派息与直接影响持仓的公告披露。",
    channels: ["push", "realtime"],
  },
];

export type NotifySettings = Record<string, Partial<Record<NotifyChannel, boolean>>>;

export const DEFAULT_NOTIFY_SETTINGS: NotifySettings = {
  daily: { email: true, push: true },
  weekly: { email: true, push: false },
  marketEvents: { push: true, realtime: false },
  portfolioAnalysis: { push: true, realtime: false },
  portfolioHealth: { push: false, realtime: false },
  research: { push: true, realtime: false },
  conditions: { push: true, realtime: true },
  corporateEvents: { push: true, realtime: false },
};
