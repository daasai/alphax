import { NextResponse } from "next/server";
import { getMarketData } from "@/lib/market";
import { getLatestTradeDate } from "@/lib/market/tushareHelpers";
import { TushareClient } from "@/lib/market/tushareClient";
import { yyyymmdd } from "@/lib/utils/dates";

const INDICES = [
  { id: "sh", label: "上证指数", tsCode: "000001.SH" },
  { id: "sz", label: "深证成指", tsCode: "399001.SZ" },
  { id: "cyb", label: "创业板指", tsCode: "399006.SZ" },
  { id: "hs300", label: "沪深300", tsCode: "000300.SH" },
] as const;

export async function GET() {
  const provider = process.env.MARKET_DATA_PROVIDER ?? "fixture";
  const market = getMarketData();
  const end = yyyymmdd();
  const start = yyyymmdd(new Date(Date.now() - 10 * 86400000));

  let asOf = end;
  if (provider === "tushare" && process.env.TUSHARE_TOKEN) {
    try {
      asOf = await getLatestTradeDate(new TushareClient(process.env.TUSHARE_TOKEN));
    } catch {
      /* use today */
    }
  }

  const cards = await Promise.all(
    INDICES.map(async (idx) => {
      const rows = await market.getIndexDaily(idx.tsCode, { start, end: asOf });
      const latest = rows.at(-1);
      return {
        id: idx.id,
        label: idx.label,
        tsCode: idx.tsCode,
        value: latest?.close ?? 0,
        changePct: latest?.pctChg ?? 0,
        tradeDate: latest?.tradeDate ?? asOf,
      };
    }),
  );

  return NextResponse.json({
    provider,
    asOf,
    cards,
  });
}
