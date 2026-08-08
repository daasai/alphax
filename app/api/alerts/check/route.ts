import { NextResponse } from "next/server";
import { SEED_ALERTS } from "@/lib/alerts/fixtures";
import type { Alert, AlertsCheckResult, MonitorConditionDraft } from "@/lib/alerts/types";

export const runtime = "nodejs";

/** Founder Alpha: checks run only on startup or manual refresh — no background monitoring. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    knownAlertIds?: string[];
    conditions?: MonitorConditionDraft[];
  };
  const known = new Set(body.knownAlertIds ?? []);

  const newAlerts: Alert[] = SEED_ALERTS.filter((a) => !known.has(a.id)).map((a) => ({
    ...a,
    read: false,
  }));

  const result: AlertsCheckResult = {
    checkedAt: new Date().toISOString(),
    newAlerts,
    note:
      newAlerts.length > 0
        ? `发现 ${newAlerts.length} 条新事实变化/条件匹配。`
        : "未发现新事实变化。条件仅在手动刷新或启动时检查，不提供后台监控。",
  };

  return NextResponse.json(result);
}
