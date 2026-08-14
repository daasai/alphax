import type { Filter, QueryPlan, Sort } from "@alpha/alphabase/domain/types";

const FIELD_LABELS: Record<string, string> = {
  industry: "行业",
  pe_ttm: "PE_TTM",
  pb: "PB",
  ps_ttm: "PS_TTM",
  total_mv: "总市值",
  pct_chg: "涨跌幅",
  turnover_rate: "换手率",
};

const OP_LABELS: Record<Filter["op"], string> = {
  eq: "等于",
  gte: "≥",
  lte: "≤",
  between: "介于",
  in: "属于",
  contains: "包含",
};

function formatFilter(f: Filter): string {
  const field = FIELD_LABELS[f.field] ?? f.field;
  const op = OP_LABELS[f.op];
  const val = Array.isArray(f.value) ? f.value.join(" ~ ") : String(f.value);
  if (f.op === "eq") return `${field} = ${val}`;
  if (f.op === "contains") return `${field} ${op}「${val}」`;
  return `${field} ${op} ${val}`;
}

function formatSort(sort?: Sort): string | null {
  if (!sort) return null;
  const field = FIELD_LABELS[sort.field] ?? sort.field;
  return `按 ${field} ${sort.direction === "desc" ? "降序" : "升序"}`;
}

export function formatCompiledCriteria(plan: QueryPlan): string[] {
  if (plan.kind === "screen") {
    const lines = ["范围：A 股"];
    if (plan.filters.length) {
      lines.push(...plan.filters.map(formatFilter));
    } else {
      lines.push("条件：未附加额外筛选（全市场快照）");
    }
    const sortLine = formatSort(plan.sort);
    if (sortLine) lines.push(sortLine);
    lines.push(`最多返回 ${plan.limit} 条`);
    return lines;
  }
  if (plan.kind === "metric") {
    return [
      `对象：${plan.security.name}（${plan.security.tsCode}）`,
      `指标：${FIELD_LABELS[plan.metric] ?? plan.metric}`,
      `区间：${plan.period.start} ~ ${plan.period.end}`,
    ];
  }
  if (plan.kind === "disclosure") {
    return [
      `对象：${plan.security.name}（${plan.security.tsCode}）`,
      `类别：${plan.categories.join("、")}`,
      `区间：${plan.period.start} ~ ${plan.period.end}`,
    ];
  }
  if (plan.kind === "portfolioReplay") {
    return [
      `组合：${plan.portfolioId}`,
      `基准：${plan.benchmark}`,
      `区间：${plan.period.start} ~ ${plan.period.end}`,
    ];
  }
  return [];
}
