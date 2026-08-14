import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: portfolioId } = await params;

  const portfolio = await prisma.portfolio.findFirst({
    where: { id: portfolioId, userId: session.user.id },
  });
  if (!portfolio) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await request.json();

  // Accept either a single holding or an array (batch import)
  const rows = Array.isArray(body) ? body : [body];

  const holdings = await prisma.$transaction(
    rows.map((row: {
      tsCode: string;
      name: string;
      weight?: number;
      quantity?: number;
      referenceCost?: number;
    }) =>
      prisma.holding.upsert({
        where: {
          portfolioId_tsCode: { portfolioId, tsCode: row.tsCode },
        },
        create: {
          portfolioId,
          tsCode: row.tsCode,
          name: row.name,
          weight: row.weight,
          quantity: row.quantity,
          referenceCost: row.referenceCost,
        },
        update: {
          name: row.name,
          weight: row.weight,
          quantity: row.quantity,
          referenceCost: row.referenceCost,
        },
      })
    )
  );

  return NextResponse.json(holdings, { status: 201 });
}

export async function DELETE(request: Request, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: portfolioId } = await params;
  const { tsCode } = await request.json() as { tsCode: string };

  const portfolio = await prisma.portfolio.findFirst({
    where: { id: portfolioId, userId: session.user.id },
  });
  if (!portfolio) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.holding.deleteMany({
    where: { portfolioId, tsCode },
  });

  return new Response(null, { status: 204 });
}
