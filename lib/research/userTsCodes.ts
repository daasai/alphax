import { prisma } from "@/lib/db";

const FEATURED_STOCKS = ["300502.SZ", "300308.SZ", "600519.SH", "000001.SZ", "601318.SH", "688256.SH"];

/** Portfolio holdings + watchlist tsCodes for the signed-in user. */
export async function getUserTsCodes(userId: string | undefined): Promise<string[]> {
  if (!userId) return [...FEATURED_STOCKS];

  const [portfolios, watchlist] = await Promise.all([
    prisma.portfolio.findMany({
      where: { userId },
      include: { holdings: true },
    }),
    prisma.watchlistItem.findMany({ where: { userId } }),
  ]);

  const codes = new Set<string>();
  for (const p of portfolios) {
    for (const h of p.holdings) codes.add(h.tsCode);
  }
  for (const w of watchlist) codes.add(w.tsCode);

  if (codes.size === 0) return [...FEATURED_STOCKS];
  return [...codes];
}

export { FEATURED_STOCKS };
