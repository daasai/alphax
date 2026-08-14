import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { mapMonitorCondition } from "@/lib/userData/serialize";
import type { MonitorConditionDraft } from "@alpha/alphabase/alerts/types";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await prisma.monitorCondition.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(rows.map(mapMonitorCondition));
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const draft = (await request.json()) as MonitorConditionDraft;
  if (!draft.object?.trim() || !draft.metricOrSource?.trim()) {
    return NextResponse.json({ error: "object and metricOrSource are required" }, { status: 400 });
  }

  const row = await prisma.monitorCondition.create({
    data: {
      userId: session.user.id,
      object: draft.object,
      metricOrSource: draft.metricOrSource,
      operator: draft.operator,
      threshold: draft.threshold,
      frequency: draft.frequency,
      limitations: draft.limitations,
      active: true,
    },
  });
  return NextResponse.json(mapMonitorCondition(row), { status: 201 });
}
