import { NextResponse } from "next/server";
import { getMarketData } from "@/lib/market";
import { yearsAgoYmd, yyyymmdd } from "@/lib/utils/dates";

// Key stocks to show recent forecasts / financial reports as news feed
const FEATURED_STOCKS = ["300502.SZ", "300308.SZ", "600519.SH", "000001.SZ", "601318.SH", "688256.SH"];

export async function GET() {
  const market = getMarketData();
  const period = { start: yearsAgoYmd(0.5), end: yyyymmdd() };

  const items: Array<{
    id: string;
    title: string;
    source: string;
    time: string;
    sentiment: string;
    tsCode: string;
  }> = [];

  for (const tsCode of FEATURED_STOCKS) {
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
