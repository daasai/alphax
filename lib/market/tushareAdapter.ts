import type { MarketData } from "@/lib/domain/contracts";
import type {
  DateRange,
  Disclosure,
  DisclosureQuery,
  MarketSnapshot,
  MetricSeries,
  SeriesQuery,
  SnapshotQuery,
} from "@/lib/domain/types";
import { createFixtureMarketData } from "@/lib/market/fixtureAdapter";
import { matchFilters } from "@/lib/market/filters";
import {
  fetchIndexDaily,
  getLatestTradeDate,
  getStockBasicRows,
  toSecurityRef,
} from "@/lib/market/tushareHelpers";
import { TushareClient } from "@/lib/market/tushareClient";

const TUSHARE_SOURCE = {
  id: "src-tushare",
  provider: "tushare",
  dataset: "pro-api",
  title: "Tushare Pro 实时数据",
  licenseNote: "服务端 token；积分权限范围内使用",
} as const;

export function createTushareMarketData(token: string): MarketData {
  const client = new TushareClient(token);
  const fallback = createFixtureMarketData();

  async function withFallback<T>(fn: () => Promise<T>, fb: () => Promise<T>): Promise<T> {
    try {
      return await fn();
    } catch (e) {
      console.warn("[tushare] falling back to fixture:", e instanceof Error ? e.message : e);
      return fb();
    }
  }

  return {
    searchSecurities(query) {
      return withFallback(
        async () => {
          const rows = await getStockBasicRows(client);
          const q = query.trim().toLowerCase();
          const digits = q.match(/\d{6}/)?.[0];
          return rows
            .filter((s) => {
              if (!q) return true;
              const ts = s.ts_code.toLowerCase();
              const name = s.name.toLowerCase();
              return (
                ts.includes(q) ||
                s.symbol.includes(q) ||
                name.includes(q) ||
                (digits != null && (s.symbol === digits || ts.startsWith(`${digits}.`)))
              );
            })
            .slice(0, 20)
            .map(toSecurityRef);
        },
        () => fallback.searchSecurities(query),
      );
    },

    getSnapshot(query: SnapshotQuery) {
      return withFallback(
        () => loadSnapshot(client, query),
        () => fallback.getSnapshot(query),
      );
    },

    getSeries(query: SeriesQuery) {
      return withFallback(
        () => loadSeries(client, query),
        () => fallback.getSeries(query),
      );
    },

    getDisclosures(query: DisclosureQuery) {
      return withFallback(
        () => loadDisclosures(client, query),
        () => fallback.getDisclosures(query),
      );
    },

    getIndexDaily(tsCode: string, period: DateRange) {
      return withFallback(
        () => fetchIndexDaily(client, tsCode, period),
        () => fallback.getIndexDaily(tsCode, period),
      );
    },
  };
}

async function loadSnapshot(client: TushareClient, query: SnapshotQuery): Promise<MarketSnapshot> {
  const tradeDate = query.tradeDate ?? (await getLatestTradeDate(client));
  const [stockRows, basicRows, dailyRows] = await Promise.all([
    getStockBasicRows(client),
    client.query(
      "daily_basic",
      { trade_date: tradeDate },
      "ts_code,trade_date,pe_ttm,pb,ps_ttm,dv_ttm,total_mv,turnover_rate",
    ),
    client.query("daily", { trade_date: tradeDate }, "ts_code,close,pct_chg"),
  ]);

  const stockByCode = new Map(stockRows.map((s) => [s.ts_code, s]));
  const dailyBy = new Map(dailyRows.map((d) => [String(d.ts_code), d]));

  let rows = basicRows
    .map((b) => {
      const code = String(b.ts_code);
      const stock = stockByCode.get(code);
      if (!stock) return null;
      const d = dailyBy.get(code);
      return {
        security: toSecurityRef(stock),
        tradeDate,
        close: d?.close == null ? null : Number(d.close),
        pctChg: d?.pct_chg == null ? null : Number(d.pct_chg),
        peTtm: b.pe_ttm == null ? null : Number(b.pe_ttm),
        pb: b.pb == null ? null : Number(b.pb),
        psTtm: b.ps_ttm == null ? null : Number(b.ps_ttm),
        dvTtm: b.dv_ttm == null ? null : Number(b.dv_ttm),
        totalMv: b.total_mv == null ? null : Number(b.total_mv),
        turnoverRate: b.turnover_rate == null ? null : Number(b.turnover_rate),
        industry: stock.industry,
      };
    })
    .filter((r): r is NonNullable<typeof r> => r != null);

  if (query.tsCodes?.length) {
    const set = new Set(query.tsCodes);
    rows = rows.filter((r) => set.has(r.security.tsCode));
  }

  rows = rows.filter((r) =>
    matchFilters(
      {
        industry: r.industry ?? null,
        pe_ttm: r.peTtm,
        pb: r.pb,
        ps_ttm: r.psTtm,
        dv_ttm: r.dvTtm,
        total_mv: r.totalMv,
        turnover_rate: r.turnoverRate,
        pct_chg: r.pctChg,
        name: r.security.name,
      },
      query.filters,
    ),
  );

  if (query.sort) {
    const { field, direction } = query.sort;
    const dir = direction === "asc" ? 1 : -1;
    const keyMap: Record<string, keyof (typeof rows)[number]> = {
      pe_ttm: "peTtm",
      pb: "pb",
      total_mv: "totalMv",
      pct_chg: "pctChg",
      dv_ttm: "dvTtm",
    };
    const key = keyMap[field] ?? "totalMv";
    rows.sort((a, b) => {
      const av = Number(a[key] ?? 0);
      const bv = Number(b[key] ?? 0);
      return (av - bv) * dir;
    });
  } else {
    rows.sort((a, b) => Number(b.totalMv ?? 0) - Number(a.totalMv ?? 0));
  }

  const limit = query.limit ?? 50;
  rows = rows.slice(0, limit);

  return {
    asOf: tradeDate,
    rows,
    warnings: rows.length === 0 ? [{ code: "empty", message: "筛选结果为空" }] : [],
    sources: [{ ...TUSHARE_SOURCE, id: "src-tushare-snapshot", asOf: tradeDate, dataset: "daily+daily_basic" }],
  };
}

async function loadSeries(client: TushareClient, query: SeriesQuery): Promise<MetricSeries> {
  const stocks = await getStockBasicRows(client);
  const sec = stocks.find((s) => s.ts_code === query.tsCode);
  if (!sec) {
    return {
      security: { tsCode: query.tsCode, symbol: query.tsCode, name: query.tsCode },
      metric: query.metric,
      points: [],
      methodology: "missing security",
      warnings: [{ code: "not_found", message: "证券不存在" }],
      sources: [],
    };
  }

  const financialMetrics = new Set(["roe", "grossprofit_margin", "netprofit_yoy", "or_yoy"]);
  if (financialMetrics.has(query.metric)) {
    const rows = await client.query(
      "fina_indicator",
      { ts_code: query.tsCode, start_date: query.period.start, end_date: query.period.end },
      "ts_code,end_date,ann_date,roe,grossprofit_margin,netprofit_yoy,or_yoy",
    );
    const points = rows
      .map((r) => ({
        date: String(r.end_date ?? r.ann_date),
        value: Number((r as Record<string, unknown>)[query.metric] ?? NaN),
      }))
      .filter((p) => p.date && Number.isFinite(p.value))
      .sort((a, b) => a.date.localeCompare(b.date));
    return {
      security: toSecurityRef(sec),
      metric: query.metric,
      unit: "%",
      points,
      methodology: "fina_indicator by report end_date",
      warnings: points.length ? [] : [{ code: "empty", message: "无财务序列" }],
      sources: [{ ...TUSHARE_SOURCE, id: `src-tushare-fina-${query.tsCode}`, dataset: "fina_indicator" }],
    };
  }

  if (query.metric === "close" || query.metric === "pct_chg") {
    const [priceRows, adjRows] = await Promise.all([
      client.query(
        "daily",
        { ts_code: query.tsCode, start_date: query.period.start, end_date: query.period.end },
        "ts_code,trade_date,close,pct_chg",
      ),
      query.adjust === "none"
        ? Promise.resolve([])
        : client.query(
            "adj_factor",
            { ts_code: query.tsCode, start_date: query.period.start, end_date: query.period.end },
            "ts_code,trade_date,adj_factor",
          ),
    ]);
    const sorted = priceRows.sort((a, b) =>
      String(a.trade_date).localeCompare(String(b.trade_date)),
    );
    const factors = new Map(adjRows.map((a) => [String(a.trade_date), Number(a.adj_factor)]));

    let points: Array<{ date: string; value: number }> = [];
    let methodology = "";

    if (query.metric === "pct_chg") {
      points = sorted.map((r) => ({
        date: String(r.trade_date),
        value: Number(r.pct_chg),
      }));
      methodology = "daily.pct_chg";
    } else {
      const latestFactor = factors.get(String(sorted.at(-1)?.trade_date)) ?? 1;
      points = sorted.map((r) => {
        const td = String(r.trade_date);
        const close = Number(r.close);
        const f = factors.get(td) ?? 1;
        const value =
          query.adjust === "none" ? close : Number(((close * f) / latestFactor).toFixed(4));
        return { date: td, value };
      });
      methodology =
        query.adjust === "none"
          ? "unadjusted close from daily"
          : "qfq close = close * adj_factor / latest_adj_factor";
    }

    return {
      security: toSecurityRef(sec),
      metric: query.metric,
      unit: query.metric === "close" ? "CNY" : "%",
      points: points.filter((p) => Number.isFinite(p.value)),
      methodology,
      warnings: points.length ? [] : [{ code: "empty", message: "无序列数据" }],
      sources: [{ ...TUSHARE_SOURCE, id: `src-tushare-series-${query.tsCode}`, dataset: "daily+adj_factor" }],
    };
  }

  const basicRows = await client.query(
    "daily_basic",
    { ts_code: query.tsCode, start_date: query.period.start, end_date: query.period.end },
    "ts_code,trade_date,pe_ttm,pb,ps_ttm,dv_ttm,total_mv,turnover_rate",
  );
  const keyMap: Record<string, string> = {
    pe_ttm: "pe_ttm",
    pb: "pb",
    ps_ttm: "ps_ttm",
    dv_ttm: "dv_ttm",
    total_mv: "total_mv",
    turnover_rate: "turnover_rate",
  };
  const field = keyMap[query.metric] ?? query.metric;
  const points = basicRows
    .map((r) => ({ date: String(r.trade_date), value: Number(r[field]) }))
    .filter((p) => Number.isFinite(p.value))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    security: toSecurityRef(sec),
    metric: query.metric,
    unit: query.metric === "total_mv" ? "万元" : query.metric === "pb" || query.metric.includes("pe") ? "x" : "%",
    points,
    methodology: `daily_basic.${query.metric}`,
    warnings: points.length ? [] : [{ code: "empty", message: "无序列数据" }],
    sources: [{ ...TUSHARE_SOURCE, id: `src-tushare-basic-${query.tsCode}`, dataset: "daily_basic" }],
  };
}

async function loadDisclosures(client: TushareClient, query: DisclosureQuery): Promise<Disclosure[]> {
  const out: Disclosure[] = [];

  if (
    query.categories.includes("announcement") ||
    query.categories.includes("financial")
  ) {
    // anns_d requires higher permission tier; skip silently if denied (code 40203/2002)
    try {
      const rows = await client.query(
        "anns_d",
        { ts_code: query.tsCode, start_date: query.period.start, end_date: query.period.end },
        "ann_date,ts_code,name,title,url",
      );
      for (const r of rows) {
        const title = String(r.title ?? "");
        const isFinancial = /报告|年报|半年报|季报|财报/.test(title);
        const category = isFinancial ? "financial" : "announcement";
        if (!query.categories.includes(category) && !query.categories.includes("announcement")) continue;
        out.push({
          id: `ann-${r.ts_code}-${r.ann_date}-${title.slice(0, 8)}`,
          tsCode: String(r.ts_code),
          date: String(r.ann_date),
          title,
          category,
          url: r.url == null ? undefined : String(r.url),
        });
      }
    } catch (e: unknown) {
      const code = (e as { code?: number }).code;
      // Permission denied → skip announcements section, continue to forecast
      if (code !== 40203 && code !== 2002) throw e;
    }
  }

  if (query.categories.includes("forecast")) {
    const rows = await client.query(
      "forecast",
      { ts_code: query.tsCode, start_date: query.period.start, end_date: query.period.end },
      "ts_code,ann_date,end_date,type,p_change_min,p_change_max",
    );
    for (const r of rows) {
      const summary =
        r.p_change_min != null && r.p_change_max != null
          ? `净利润变动 ${r.p_change_min}% ~ ${r.p_change_max}%`
          : String(r.type ?? "业绩预告");
      out.push({
        id: `fc-${r.ts_code}-${r.ann_date}`,
        tsCode: String(r.ts_code),
        date: String(r.ann_date),
        title: summary,
        category: "forecast",
        summary,
      });
    }
  }

  return out.sort((a, b) => b.date.localeCompare(a.date));
}

export async function probeTushareApis(token: string) {
  const client = new TushareClient(token);
  const tradeDate = await getLatestTradeDate(client).catch(() => "20260807");
  const apis: Array<{ api: string; params: Record<string, string> }> = [
    { api: "stock_basic", params: { list_status: "L" } },
    { api: "trade_cal", params: { exchange: "SSE", start_date: "20260101", end_date: "20260131" } },
    { api: "daily", params: { trade_date: tradeDate } },
    { api: "daily_basic", params: { trade_date: tradeDate } },
    { api: "adj_factor", params: { trade_date: tradeDate } },
    { api: "fina_indicator", params: { ts_code: "600519.SH", start_date: "20240101", end_date: "20251231" } },
    { api: "forecast", params: { ts_code: "600519.SH", start_date: "20250101", end_date: "20251231" } },
    { api: "anns_d", params: { ts_code: "600519.SH", start_date: "20250101", end_date: "20251231" } },
    { api: "index_daily", params: { ts_code: "000300.SH", start_date: "20260801", end_date: tradeDate } },
  ];

  const report = [];
  for (const item of apis) {
    try {
      const rows = await client.query(item.api, item.params);
      report.push({
        api: item.api,
        ok: true,
        rowCount: rows.length,
        sampleFields: rows[0] ? Object.keys(rows[0]).slice(0, 12) : [],
      });
    } catch (e) {
      report.push({
        api: item.api,
        ok: false,
        error: e instanceof Error ? e.message : String(e),
        code: e instanceof Error && "code" in e ? (e as { code?: number }).code : undefined,
      });
    }
  }
  return report;
}
