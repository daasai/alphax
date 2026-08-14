export type AlertReviewStatus = "pending_review" | "waiting_for_data" | "handled";

export type AlertKind = "fact_change" | "monitor_match" | "pending_review";

export type AlertCategory = "price" | "disclosure" | "metric" | "system";

export interface Alert {
  id: string;
  kind: AlertKind;
  category?: AlertCategory;
  title: string;
  condition: string;
  affectedObject: string;
  detectedFact: string;
  source: string;
  detectedAt: string;
  read: boolean;
  reviewStatus: AlertReviewStatus;
  objectLink?: string;
}

export interface MonitorConditionDraft {
  object: string;
  metricOrSource: string;
  operator: string;
  threshold: string;
  frequency: string;
  limitations: string;
}

export interface MonitorCondition extends MonitorConditionDraft {
  id: string;
  active: boolean;
  createdAt: string;
}

export interface AlertsCheckResult {
  checkedAt: string;
  newAlerts: Alert[];
  note: string;
}
