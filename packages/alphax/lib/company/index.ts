import type { WatchlistItem, PortfolioHolding } from "../types";
import { PROFILE_002594 } from "@alpha/alphabase/company/data/002594";
import { PROFILE_300502 } from "@alpha/alphabase/company/data/300502";
import { PROFILE_600519 } from "@alpha/alphabase/company/data/600519";
import type { CompanyProfile, CompanyRelation, CompanyTabMeta } from "@alpha/alphabase/company/types";

export type { CompanyProfile, CompanyRelation, CompanyTabMeta } from "@alpha/alphabase/company/types";
export { COMPANY_TABS, visibleTabs } from "@alpha/alphabase/company/types";

const FIXTURE_REGISTRY: Record<string, CompanyProfile> = {
  "600519.SH": PROFILE_600519,
  "300502.SZ": PROFILE_300502,
  "002594.SZ": PROFILE_002594,
};

/** Fixture profiles for unit tests only — not used in production paths. */
export function getFixtureCompanyProfile(tsCode: string): CompanyProfile | undefined {
  return FIXTURE_REGISTRY[tsCode];
}

export async function getCompanyProfile(tsCode: string): Promise<CompanyProfile | undefined> {
  if (typeof window !== "undefined") {
    const res = await fetch(`/api/company/${encodeURIComponent(tsCode)}`, {
      credentials: "same-origin",
      cache: "no-store",
    });
    if (!res.ok) return undefined;
    return (await res.json()) as CompanyProfile;
  }
  const { buildCompanyProfileFromMarket } = await import("@alpha/alphabase/company/buildFromMarket");
  return buildCompanyProfileFromMarket(tsCode);
}

export function hasCompanyProfile(tsCode: string): boolean {
  return /^\d{6}\.(SH|SZ|BJ)$/i.test(tsCode);
}

export function companyName(tsCode: string): string | undefined {
  return FIXTURE_REGISTRY[tsCode]?.identity.name;
}

/** 从自由文本里解析出有结构化研究数据的标的（代码或公司名） */
export function findCompanyInText(text: string): string | undefined {
  const codeMatch = text.match(/\d{6}\.(SH|SZ|BJ)/i);
  if (codeMatch) return codeMatch[0].toUpperCase();
  for (const [tsCode, profile] of Object.entries(FIXTURE_REGISTRY)) {
    if (text.includes(tsCode)) return tsCode;
    if (text.includes(profile.identity.name)) return tsCode;
  }
  return undefined;
}

/**
 * 关系由实时状态决定，而非 fixture 写死 —— 加入自选后 tab 数应立刻从 9 变 10 之外的
 * 徽章变化也要能看到（转录 §15 状态矩阵）。
 */
export function resolveRelations(
  tsCode: string,
  watchlist: WatchlistItem[],
  portfolioHoldings: Pick<PortfolioHolding, "tsCode">[] = [],
): CompanyRelation[] {
  const relations: CompanyRelation[] = [];
  if (portfolioHoldings.some((h) => h.tsCode === tsCode)) relations.push("owned");
  if (watchlist.some((w) => w.ticker === tsCode || w.tsCode === tsCode)) relations.push("following");
  return relations;
}

/** 分页器文案：`3 / 10` + 下一个 tab 名 */
export function pagerState(tabs: CompanyTabMeta[], activeId: string) {
  const index = Math.max(
    0,
    tabs.findIndex((t) => t.id === activeId),
  );
  const next = tabs[index + 1];
  const prev = tabs[index - 1];
  return {
    index,
    position: `${index + 1} / ${tabs.length}`,
    next: next ? { id: next.id, label: next.label } : null,
    prev: prev ? { id: prev.id, label: prev.label } : null,
  };
}
