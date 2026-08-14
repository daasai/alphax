import { NextResponse } from "next/server";
import { getMarketData } from "@alpha/alphabase/market";
import { resolveMarketProvider } from "@alpha/alphabase/market/provider";
import { getLatestTradeDate } from "@alpha/alphabase/market/tushareHelpers";
import { TushareClient } from "@alpha/alphabase/market/tushareClient";
import { yyyymmdd } from "@alpha/alphabase/utils/dates";

const INDICES = [
  { id: "sh", label: "上证指数", tsCode: "000001.SH" },
  { id: "sz", label: "深证成指", tsCode: "399001.SZ" },
  { id: "cyb", label: "创业板指", tsCode: "399006.SZ" },
  { id: "hs300", label: "沪深300", tsCode: "000300.SH" },
] as const;

export async function GET() {
  try {
    const provider = resolveMarketProvider();
    const market = getMarketData();
    const end = yyyymmdd();
    const start = yyyymmdd(new Date(Date.now() - 10 * 86400000));

    let asOf = end;
    if (provider === "tushare" && process.env.TUSHARE_TOKEN) {
      asOf = await getLatestTradeDate(new TushareClient(process.env.TUSHARE_TOKEN));
    }

    const cards = await Promise.all(
      INDICES.map(async (idx) => {
        const rows = await market.getIndexDaily(idx.tsCode, { start, end: asOf });
        const latest = rows.at(-1);
        return {
          id: idx.id,
          label: idx.label,
          tsCode: idx.tsCode,
          value: latest?.close ?? null,
          changePct: latest?.pctChg ?? null,
          tradeDate: latest?.tradeDate ?? asOf,
        };
      }),
    );

    return NextResponse.json({
      provider,
      asOf,
      cards,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "indices unavailable";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
