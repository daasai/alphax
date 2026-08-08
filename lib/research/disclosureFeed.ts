import anns from "@/fixtures/market/anns.json";
import securities from "@/fixtures/market/securities.json";

export interface DisclosureFeedCard {
  id: string;
  tsCode: string;
  securityName: string;
  title: string;
  date: string;
  categoryLabel: string;
  url?: string;
  locked: boolean;
  lockReason?: string;
  suggestedQuestion: string;
}

const nameByCode = new Map(
  (securities as Array<{ ts_code: string; name: string }>).map((s) => [s.ts_code, s.name]),
);

function categoryLabel(raw?: string): string {
  if (raw === "定期报告") return "定期报告（财报）";
  if (raw === "重大事项") return "重大事项公告";
  return "公告披露";
}

export function getDisclosureFeedCards(limit = 8): DisclosureFeedCard[] {
  const rows = [...(anns as Array<{
    ts_code: string;
    ann_date: string;
    title: string;
    url?: string;
    category?: string;
  }>)].sort((a, b) => b.ann_date.localeCompare(a.ann_date));

  return rows.slice(0, limit).map((row, idx) => {
    const securityName = nameByCode.get(row.ts_code) ?? row.ts_code;
    const locked = idx >= 6;
    return {
      id: `disc-${row.ts_code}-${row.ann_date}`,
      tsCode: row.ts_code,
      securityName,
      title: row.title,
      date: row.ann_date,
      categoryLabel: categoryLabel(row.category),
      url: row.url,
      locked,
      lockReason: locked ? "Premium 授权来源；当前 fixture 仅展示标题与链接元数据。" : undefined,
      suggestedQuestion: `${securityName}最近还有哪些公告？`,
    };
  });
}
