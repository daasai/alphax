import type { Alert, MonitorCondition } from "@alpha/alphabase/alerts/types";

/** Seed alerts shown after first manual / startup check. */
export const SEED_ALERTS: Omit<Alert, "read">[] = [
  {
    id: "alert-pe-spike",
    kind: "fact_change",
    category: "price",
    title: "市盈率变动超过阈值",
    condition: "PE_TTM 日变动 ≥ 15%",
    affectedObject: "新易盛 (300502.SZ)",
    detectedFact: "PE_TTM 由 42.1x 变为 48.6x（+15.4%）",
    source: "fixture · daily_basic",
    detectedAt: "2026-08-04T09:35:00+08:00",
    reviewStatus: "pending_review",
    objectLink: "/stock/300502.SZ",
  },
  {
    id: "alert-disclosure",
    kind: "monitor_match",
    category: "disclosure",
    title: "公告披露匹配关注条件",
    condition: "对象=中际旭创 · 来源=业绩预告",
    affectedObject: "中际旭创 (300308.SZ)",
    detectedFact: "发布 2026H1 业绩预告摘要",
    source: "fixture · disclosure",
    detectedAt: "2026-08-03T18:10:00+08:00",
    reviewStatus: "pending_review",
    objectLink: "/stock/300308.SZ",
  },
];

export const DEFAULT_MONITOR_DRAFT = {
  object: "新易盛 (300502.SZ)",
  metricOrSource: "PE_TTM",
  operator: "日变动 ≥",
  threshold: "10%",
  frequency: "手动刷新时检查（非后台监控）",
  limitations: "仅 fixture 演示数据；不保证实时性；不构成投资建议",
};

export const EXAMPLE_ACTIVE_CONDITIONS: MonitorCondition[] = [
  {
    id: "cond-pe",
    ...DEFAULT_MONITOR_DRAFT,
    active: true,
    createdAt: "2026-08-01T10:00:00+08:00",
  },
];
