import type { SecurityRef } from "../domain/types";
import type { TushareQueryClient } from "../tushare/types";
import { yyyymmdd } from "../utils/dates";

type StockBasic = {
  ts_code: string;
  symbol: string;
  name: string;
  industry: string | null;
  market: string | null;
};

let stockBasicCache: { at: number; rows: StockBasic[] } | null = null;
const CACHE_MS = 60 * 60 * 1000;

export async function getStockBasicRows(client: TushareQueryClient): Promise<StockBasic[]> {
  const now = Date.now();
  if (stockBasicCache && now - stockBasicCache.at < CACHE_MS) {
    return stockBasicCache.rows;
  }
  const rows = await client.query(
    "stock_basic",
    { list_status: "L", exchange: "" },
    "ts_code,symbol,name,industry,market,list_status",
  );
  const mapped = rows.map((r) => ({
    ts_code: String(r.ts_code),
    symbol: String(r.symbol),
    name: String(r.name),
    industry: r.industry == null ? null : String(r.industry),
    market: r.market == null ? null : String(r.market),
  }));
  stockBasicCache = { at: now, rows: mapped };
  return mapped;
}

export async function getLatestTradeDate(client: TushareQueryClient): Promise<string> {
  const end = yyyymmdd();
  const start = yyyymmdd(new Date(Date.now() - 14 * 86400000));
  const rows = await client.query(
    "trade_cal",
    { exchange: "SSE", start_date: start, end_date: end, is_open: "1" },
    "cal_date,is_open",
  );
  const dates = rows
    .map((r) => String(r.cal_date))
    .filter(Boolean)
    .sort((a, b) => b.localeCompare(a));
  return dates[0] ?? end;
}

export function toSecurityRef(row: StockBasic): SecurityRef {
  return {
    tsCode: row.ts_code,
    symbol: row.symbol,
    name: row.name,
    industry: row.industry,
    market: row.market,
  };
}

export async function fetchIndexDaily(
  client: TushareQueryClient,
  tsCode: string,
  period: { start: string; end: string },
): Promise<Array<{ tradeDate: string; close: number; pctChg: number }>> {
  const rows = await client.query(
    "index_daily",
    { ts_code: tsCode, start_date: period.start, end_date: period.end },
    "ts_code,trade_date,close,pct_chg",
  );
  return rows
    .map((r) => ({
      tradeDate: String(r.trade_date),
      close: Number(r.close),
      pctChg: Number(r.pct_chg),
    }))
    .filter((r) => Number.isFinite(r.close))
    .sort((a, b) => a.tradeDate.localeCompare(b.tradeDate));
}
