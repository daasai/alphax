import type { Disclosure } from "@alpha/alphabase/domain/types";
import { getMarketData } from "@/lib/alphabase/client";
import { yearsAgoYmd, yyyymmdd } from "@alpha/alphabase/utils/dates";

export interface DisclosureFeedCard {
  id: string;
  tsCode: string;
  securityName: string;
  title: string;
  date: string;
  categoryLabel: string;
  url?: string;
  suggestedQuestion: string;
  locked?: boolean;
  lockReason?: string;
}

function categoryLabel(category: Disclosure["category"]): string {
  if (category === "financial") return "定期报告（财报）";
  if (category === "forecast") return "业绩预告";
  return "公告披露";
}

function exchangeProvider(tsCode: string): string {
  if (tsCode.endsWith(".SH")) return "上交所公告";
  if (tsCode.endsWith(".SZ")) return "深交所公告";
  return "交易所公告";
}

export async function getDisclosureFeedCards(
  tsCodes: string[],
  limit = 8,
): Promise<DisclosureFeedCard[]> {
  const market = getMarketData();
  const period = { start: yearsAgoYmd(1), end: yyyymmdd() };
  const nameByCode = new Map<string, string>();

  const batches = await Promise.all(
    tsCodes.map(async (tsCode) => {
      const [disclosures, securities] = await Promise.all([
        market.getDisclosures({
          tsCode,
          categories: ["announcement", "forecast", "financial"],
          period,
        }),
        market.searchSecurities(tsCode),
      ]);
      const sec = securities.find((s) => s.tsCode === tsCode) ?? securities[0];
      if (sec) nameByCode.set(tsCode, sec.name);
      return disclosures.map((d) => ({ ...d, tsCode }));
    }),
  );

  const rows = batches
    .flat()
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit);

  return rows.map((row) => {
    const securityName = nameByCode.get(row.tsCode) ?? row.tsCode;
    return {
      id: row.id,
      tsCode: row.tsCode,
      securityName,
      title: row.title,
      date: row.date,
      categoryLabel: categoryLabel(row.category),
      url: row.url,
      suggestedQuestion: `${securityName}最近还有哪些公告？`,
    };
  });
}

export interface ResearchFeedCard {
  id: string;
  title: string;
  provider: string;
  summary: string;
  date: string;
}

export async function getResearchFeedCards(tsCodes: string[], limit = 8): Promise<ResearchFeedCard[]> {
  const market = getMarketData();
  const period = { start: yearsAgoYmd(0.5), end: yyyymmdd() };

  const batches = await Promise.all(
    tsCodes.map(async (tsCode) => {
      const disclosures = await market.getDisclosures({
        tsCode,
        categories: ["announcement", "forecast", "financial"],
        period,
      });
      return disclosures.map((d) => ({ ...d, tsCode }));
    }),
  );

  const rows = batches
    .flat()
    .filter((d) => !/IGNORE|系统提示/.test(d.title))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit);

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    provider: exchangeProvider(row.tsCode),
    summary: row.summary?.slice(0, 100) ?? row.title.slice(0, 100),
    date: row.date.length === 8
      ? `${row.date.slice(0, 4)}-${row.date.slice(4, 6)}-${row.date.slice(6, 8)}`
      : row.date,
  }));
}
