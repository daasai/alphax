import { NextResponse } from "next/server";
import { getMarketData, resolveMarketProvider } from "@/lib/alphabase/client";
import { yyyymmdd } from "@alpha/alphabase/utils/dates";

/** Returns market status and quote timestamp for investments UI */
export async function GET() {
  const provider = await resolveMarketProvider();
  let asOf = yyyymmdd();
  let status: "open" | "closed" = "closed";

  try {
    const market = getMarketData();
    asOf = await market.getLatestTradeDate();
    const today = yyyymmdd();
    const now = new Date();
    const hour = now.getHours();
    const isWeekday = now.getDay() >= 1 && now.getDay() <= 5;
    if (asOf === today && isWeekday && hour >= 9 && hour < 15) {
      status = "open";
    }
  } catch {
    /* AlphaBase unavailable: keep explicit stale/closed result, never run a local provider. */
  }

  const formatted = `${asOf.slice(0, 4)}-${asOf.slice(4, 6)}-${asOf.slice(6, 8)} 15:00`;

  return NextResponse.json({
    provider,
    asOf: formatted,
    status,
    _source: provider,
  });
}
