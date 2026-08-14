import type { ResearchContext } from "@alpha/alphabase/domain/types";
import type { InvestmentContextChip } from "./types";

export function serializeContextForQuery(
  chips: InvestmentContextChip[],
  researchContext: ResearchContext,
): string {
  if (chips.length === 0) return "";
  const labels = chips.map((c) => c.label).join("、");
  const parts = [`[研究上下文：${labels}]`];
  if (researchContext.portfolioId) {
    parts.push(`[组合：${researchContext.portfolioId}]`);
  }
  if (researchContext.watchlistIds?.length) {
    parts.push(`[自选：${researchContext.watchlistIds.join(",")}]`);
  }
  return `\n\n${parts.join(" ")}`;
}

export function chipKindLabel(kind: InvestmentContextChip["kind"]): string {
  if (kind === "portfolio") return "研究组合";
  if (kind === "holding") return "模拟持仓";
  return "自选";
}
