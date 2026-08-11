import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

const CODE_RE = /\b\d{6}\.(SH|SZ|BJ)\b/gi;

function extractMentions(text: string): string[] {
  return [...text.matchAll(CODE_RE)].map((m) => m[0].toUpperCase());
}

function buildWatchlistSuggestions(
  holdings: Array<{ tsCode: string; name: string }>,
  watchlist: Array<{ tsCode: string; name: string }>,
): string[] {
  const seen = new Set<string>();
  const items: Array<{ tsCode: string; name: string }> = [];

  for (const h of holdings) {
    if (!seen.has(h.tsCode)) {
      seen.add(h.tsCode);
      items.push(h);
    }
  }
  for (const w of watchlist) {
    if (!seen.has(w.tsCode)) {
      seen.add(w.tsCode);
      items.push(w);
    }
  }

  const suggestions: string[] = [];
  for (const item of items.slice(0, 6)) {
    suggestions.push(`${item.name} 最新公告`);
    suggestions.push(`${item.name} 近期财务`);
  }
  return suggestions.slice(0, 8);
}

export const runtime = "nodejs";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.user.id;
  const [messages, portfolios, watchlist] = await Promise.all([
    prisma.message.findMany({
      where: {
        role: "user",
        conversation: { userId },
      },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: { content: true },
    }),
    prisma.portfolio.findMany({
      where: { userId },
      include: { holdings: true },
    }),
    prisma.watchlistItem.findMany({
      where: { userId },
      orderBy: { addedAt: "desc" },
    }),
  ]);

  const freq = new Map<string, number>();

  for (const msg of messages) {
    const text = msg.content.trim();
    if (!text) continue;

    for (const code of extractMentions(text)) {
      freq.set(code, (freq.get(code) ?? 0) + 1);
    }

    if (text.length >= 4 && text.length <= 80) {
      freq.set(text, (freq.get(text) ?? 0) + 1);
    }
  }

  let trending = [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([key]) => key)
    .slice(0, 8);

  if (trending.length < 5) {
    const holdings = portfolios.flatMap((p) =>
      p.holdings.map((h) => ({ tsCode: h.tsCode, name: h.name })),
    );
    const fallback = buildWatchlistSuggestions(holdings, watchlist);
    const seen = new Set(trending);
    for (const item of fallback) {
      if (trending.length >= 8) break;
      if (!seen.has(item)) {
        seen.add(item);
        trending.push(item);
      }
    }
  }

  return NextResponse.json({ trending });
}
