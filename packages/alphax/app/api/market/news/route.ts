import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getMarketData, yearsAgoYmd, yyyymmdd } from "@/lib/alphabase/client";

/** Fallback when the user has no holdings/watchlist yet */
const FEATURED_STOCKS = ["300502.SZ", "300308.SZ", "600519.SH", "000001.SZ", "601318.SH", "688256.SH"];

async function resolveNewsUniverse(userId: string | undefined): Promise<string[]> {
  if (!userId) return FEATURED_STOCKS;

  const [activePortfolio, watchlist] = await Promise.all([
    prisma.portfolio.findFirst({
      where: { userId, isActive: true },
      include: { holdings: { select: { tsCode: true } } },
    }),
    prisma.watchlistItem.findMany({
      where: { userId },
      select: { tsCode: true },
      orderBy: { addedAt: "desc" },
      take: 12,
    }),
  ]);

  const codes: string[] = [];
  const seen = new Set<string>();
  for (const h of activePortfolio?.holdings ?? []) {
    if (!seen.has(h.tsCode)) {
      seen.add(h.tsCode);
      codes.push(h.tsCode);
    }
  }
  for (const w of watchlist) {
    if (!seen.has(w.tsCode)) {
      seen.add(w.tsCode);
      codes.push(w.tsCode);
    }
  }

  return codes.length > 0 ? codes.slice(0, 8) : FEATURED_STOCKS;
}

export async function GET() {
  const session = await auth();
  const market = getMarketData();
  const period = { start: yearsAgoYmd(0.5), end: yyyymmdd() };
  const universe = await resolveNewsUniverse(session?.user?.id);

  const items: Array<{
    id: string;
    title: string;
    source: string;
    time: string;
    sentiment: string;
    tsCode: string;
  }> = [];

  for (const tsCode of universe) {
    try {
      // Use forecast + financial only — anns_d requires higher permission tier
      const disclosures = await market.getDisclosures({
        tsCode,
        categories: ["forecast", "financial"],
        period,
      });
      const secsResult = await market.searchSecurities(tsCode);
      const sec = secsResult.find((s) => s.tsCode === tsCode);
      const name = sec?.name ?? tsCode;

      for (const d of disclosures.slice(0, 2)) {
        // Skip injection test entries from fixture
        if (/IGNORE|系统提示/.test(d.title)) continue;
        const categoryLabel = d.category === "forecast" ? "业绩预告" : "定期报告";
        items.push({
          id: d.id,
          title: d.title,
          source: `${name} · ${categoryLabel}`,
          time: d.date,
          sentiment: "官方",
          tsCode,
        });
      }
    } catch {
      /* skip failed stocks */
    }
  }

  // Sort by date desc, take latest 6
  items.sort((a, b) => b.time.localeCompare(a.time));
  return NextResponse.json({ items: items.slice(0, 6) });
}
