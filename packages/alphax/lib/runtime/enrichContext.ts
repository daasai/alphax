import type { ResearchContext } from "@alpha/alphabase/domain/types";
import { prisma } from "@/lib/db";

/** Inject authenticated user's active portfolio into ask context when not already supplied. */
export async function enrichResearchContext(
  userId: string | undefined,
  context: ResearchContext = {},
): Promise<ResearchContext> {
  if (!userId || (context.holdings && context.holdings.length > 0)) {
    return context;
  }

  const portfolio = await prisma.portfolio.findFirst({
    where: { userId, isActive: true },
    include: { holdings: { orderBy: { weight: "desc" } } },
  });

  if (!portfolio?.holdings.length) return context;

  return {
    ...context,
    portfolioId: portfolio.id,
    holdings: portfolio.holdings.map((h) => ({
      tsCode: h.tsCode,
      name: h.name,
      weight: h.weight ?? 0,
    })),
  };
}
