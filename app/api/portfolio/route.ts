import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const portfolios = await prisma.portfolio.findMany({
    where: { userId: session.user.id },
    include: { holdings: true },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(portfolios);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { name, description } = body as { name: string; description?: string };

  if (!name?.trim()) {
    return NextResponse.json({ error: "名称不能为空" }, { status: 400 });
  }

  // If this is the first portfolio, make it active
  const existingCount = await prisma.portfolio.count({
    where: { userId: session.user.id },
  });

  const portfolio = await prisma.portfolio.create({
    data: {
      userId: session.user.id,
      name: name.trim(),
      description,
      isActive: existingCount === 0,
    },
    include: { holdings: true },
  });

  return NextResponse.json(portfolio, { status: 201 });
}
