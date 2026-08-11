import { NextResponse } from "next/server";
import { evaluateConditions } from "@/lib/alerts/evaluateConditions";
import type { Alert, AlertsCheckResult, MonitorConditionDraft } from "@/lib/alerts/types";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { sendAlertDigest } from "@/lib/email";
import { getMarketData } from "@/lib/market";

export const runtime = "nodejs";

const TS_CODE_RE = /(\d{6}\.(?:SH|SZ|BJ))/gi;

function extractTsCodes(conditions: MonitorConditionDraft[]): string[] {
  const codes = new Set<string>();
  for (const condition of conditions) {
    const match = condition.object.match(TS_CODE_RE);
    if (match) codes.add(match[0].toUpperCase());
  }
  return [...codes];
}

/**
 * Checks monitor conditions against current market data.
 * Seed period: checks run only on startup or manual refresh — no background monitoring.
 */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    knownAlertIds?: string[];
    conditions?: MonitorConditionDraft[];
    sendEmail?: boolean;
  };

  const conditions = body.conditions ?? [];
  const knownAlertIds = body.knownAlertIds ?? [];
  const tsCodes = extractTsCodes(conditions);

  let newAlerts: Alert[] = [];
  let note = "暂无监控条件触发。条件仅在手动刷新或启动时检查，不提供后台监控。";

  const userId = session.user.id;

  if (conditions.length > 0 && tsCodes.length > 0) {
    const market = getMarketData();
    const snapshot = await market.getSnapshot({ tsCodes, limit: tsCodes.length });
    newAlerts = evaluateConditions(conditions, snapshot.rows, snapshot.asOf, knownAlertIds);

    if (newAlerts.length > 0) {
      await prisma.alert.createMany({
        data: newAlerts.map((a) => {
          const tsCode = a.objectLink?.replace("/stock/", "") ?? a.affectedObject;
          return {
            userId,
            tsCode,
            name: a.title,
            conditionId: a.condition,
            message: a.detectedFact,
            severity: "warning",
          };
        }),
      });

      note = `检测到 ${newAlerts.length} 条新触发。`;
    }
  }

  const shouldEmail =
    body.sendEmail !== false &&
    newAlerts.length > 0 &&
    session.user.email;

  if (shouldEmail && session.user.email) {
    await sendAlertDigest(
      { email: session.user.email, name: session.user.name },
      newAlerts,
    );
  }

  const result: AlertsCheckResult = {
    checkedAt: new Date().toISOString(),
    newAlerts,
    note,
  };

  return NextResponse.json(result);
}
