import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { mapSavedSearch, savedSearchToRow } from "@/lib/userData/serialize";
import type { SavedSearch } from "@/lib/types";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await prisma.savedSearch.findMany({
    where: { userId: session.user.id },
    orderBy: { savedAt: "desc" },
  });
  return NextResponse.json(rows.map(mapSavedSearch));
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json()) as Omit<SavedSearch, "id" | "savedAt">;
  if (!body.title?.trim() || !body.utterance?.trim()) {
    return NextResponse.json({ error: "title and utterance are required" }, { status: 400 });
  }

  const row = await prisma.savedSearch.create({
    data: {
      userId: session.user.id,
      ...savedSearchToRow(body),
    },
  });
  return NextResponse.json(mapSavedSearch(row), { status: 201 });
}
