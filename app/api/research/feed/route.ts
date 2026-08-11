import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getResearchFeedCards } from "@/lib/research/disclosureFeed";
import { getUserTsCodes } from "@/lib/research/userTsCodes";

export const runtime = "nodejs";

export async function GET() {
  const session = await auth();
  const tsCodes = await getUserTsCodes(session?.user?.id);
  const cards = await getResearchFeedCards(tsCodes, 8);
  return NextResponse.json({ cards });
}
