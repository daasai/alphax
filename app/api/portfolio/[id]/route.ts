import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const portfolio = await prisma.portfolio.findFirst({
    where: { id, userId: session.user.id },
    include: { holdings: true },
  });

  if (!portfolio) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(portfolio);
}

export async function PATCH(request: Request, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await request.json();
  const { name, description, isActive, isConfirmed } = body as {
    name?: string;
    description?: string;
    isActive?: boolean;
    isConfirmed?: boolean;
  };

  const existing = await prisma.portfolio.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // If setting this portfolio active, deactivate others
  if (isActive === true) {
    await prisma.portfolio.updateMany({
      where: { userId: session.user.id, id: { not: id } },
      data: { isActive: false },
    });
  }

  const updated = await prisma.portfolio.update({
    where: { id },
    data: {
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description }),
      ...(isActive !== undefined && { isActive }),
      ...(isConfirmed !== undefined && { isConfirmed }),
    },
    include: { holdings: true },
  });

  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const existing = await prisma.portfolio.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.portfolio.delete({ where: { id } });
  return new Response(null, { status: 204 });
}
