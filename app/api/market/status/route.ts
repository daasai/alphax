import { NextResponse } from "next/server";
import { getMarketData } from "@/lib/market";
import { getLatestTradeDate } from "@/lib/market/tushareHelpers";
import { TushareClient } from "@/lib/market/tushareClient";
import { yyyymmdd } from "@/lib/utils/dates";

/** Returns market status and quote timestamp for investments UI */
export async function GET() {
  const provider = process.env.MARKET_DATA_PROVIDER ?? "fixture";
  let asOf = yyyymmdd();
  let status: "open" | "closed" = "closed";

  if (provider === "tushare" && process.env.TUSHARE_TOKEN) {
    try {
      asOf = await getLatestTradeDate(new TushareClient(process.env.TUSHARE_TOKEN));
      // Simple heuristic: if latest trade date is today, market may be open during trading hours
      const today = yyyymmdd();
      const now = new Date();
      const hour = now.getHours();
      const isWeekday = now.getDay() >= 1 && now.getDay() <= 5;
      if (asOf === today && isWeekday && hour >= 9 && hour < 15) {
        status = "open";
      }
    } catch {
      /* use defaults */
    }
  }

  // Format asOf for display
  const formatted = `${asOf.slice(0, 4)}-${asOf.slice(4, 6)}-${asOf.slice(6, 8)} 15:00`;

  return NextResponse.json({
    provider,
    asOf: formatted,
    status,
    _source: provider,
  });
}
