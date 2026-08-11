import type { Alert, MonitorCondition, MonitorConditionDraft } from "@/lib/alerts/types";
import type { MarketSnapshotRow } from "@/lib/domain/types";

const TS_CODE_RE = /(\d{6}\.(?:SH|SZ|BJ))/i;

const METRIC_KEYS: Record<string, keyof MarketSnapshotRow> = {
  PE_TTM: "peTtm",
  PE: "peTtm",
  PB: "pb",
  PS_TTM: "psTtm",
  DV_TTM: "dvTtm",
  PCT_CHG: "pctChg",
  CLOSE: "close",
  TURNOVER: "turnoverRate",
};

function extractTsCode(object: string): string | null {
  const match = object.match(TS_CODE_RE);
  return match ? match[1].toUpperCase() : null;
}

function parseThreshold(threshold: string): number | null {
  const match = threshold.match(/-?[\d.]+/);
  if (!match) return null;
  const value = Number(match[0]);
  return Number.isFinite(value) ? value : null;
}

function parseOperator(operator: string): "gte" | "lte" | "gt" | "lt" | "eq" | null {
  const op = operator.trim();
  if (op.includes("≥") || op.includes(">=") || op.includes("大于等于")) return "gte";
  if (op.includes("≤") || op.includes("<=") || op.includes("小于等于")) return "lte";
  if (op.includes(">") || op.includes("大于")) return "gt";
  if (op.includes("<") || op.includes("小于")) return "lt";
  if (op.includes("=") || op.includes("等于")) return "eq";
  return null;
}

function compare(value: number, threshold: number, operator: ReturnType<typeof parseOperator>): boolean {
  if (!operator) return false;
  switch (operator) {
    case "gte":
      return value >= threshold;
    case "lte":
      return value <= threshold;
    case "gt":
      return value > threshold;
    case "lt":
      return value < threshold;
    case "eq":
      return value === threshold;
    default:
      return false;
  }
}

function metricValue(row: MarketSnapshotRow, metricOrSource: string): number | null {
  const key = METRIC_KEYS[metricOrSource.trim().toUpperCase().replace(/\s+/g, "_")];
  if (!key) return null;
  const value = row[key];
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function evaluateCondition(
  condition: MonitorCondition | MonitorConditionDraft,
  row: MarketSnapshotRow | undefined,
  asOf: string,
): Alert | null {
  if (!row) return null;

  const tsCode = extractTsCode(condition.object);
  const metric = metricValue(row, condition.metricOrSource);
  const threshold = parseThreshold(condition.threshold);
  const operator = parseOperator(condition.operator);

  if (metric == null || threshold == null || !operator) return null;
  if (!compare(metric, threshold, operator)) return null;

  const id = `alert-${tsCode ?? row.security.tsCode}-${condition.metricOrSource}-${Date.now()}`;
  const securityLabel = `${row.security.name} (${row.security.tsCode})`;

  return {
    id,
    kind: "monitor_match",
    category: "metric",
    title: `${condition.metricOrSource} 条件触发`,
    condition: `${condition.metricOrSource} ${condition.operator} ${condition.threshold}`,
    affectedObject: securityLabel,
    detectedFact: `当前 ${condition.metricOrSource} = ${metric}（阈值 ${condition.threshold}）`,
    source: `market snapshot · ${asOf}`,
    detectedAt: new Date().toISOString(),
    read: false,
    reviewStatus: "pending_review",
    objectLink: `/stock/${row.security.tsCode}`,
  };
}

export function evaluateConditions(
  conditions: Array<MonitorCondition | MonitorConditionDraft>,
  rows: MarketSnapshotRow[],
  asOf: string,
  knownAlertIds: string[],
): Alert[] {
  const known = new Set(knownAlertIds);
  const alerts: Alert[] = [];

  for (const condition of conditions) {
    if ("active" in condition && !condition.active) continue;

    const tsCode = extractTsCode(condition.object);
    const row = tsCode
      ? rows.find((r) => r.security.tsCode === tsCode)
      : rows.find((r) => condition.object.includes(r.security.name));

    const alert = evaluateCondition(condition, row, asOf);
    if (alert && !known.has(alert.id)) {
      alerts.push(alert);
      known.add(alert.id);
    }
  }

  return alerts;
}
