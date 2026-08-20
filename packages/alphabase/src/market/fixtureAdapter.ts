import { existsSync, readFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import type { MarketData } from "../domain/contracts";
import type {
  Disclosure,
  DisclosureQuery,
  MarketSnapshot,
  MetricSeries,
  SecurityRef,
  SeriesQuery,
  SnapshotQuery,
} from "../domain/types";
import { matchFilters } from "../market/filters";

type Sec = {
  ts_code: string;
  symbol: string;
  name: string;
  area?: string;
  industry?: string;
  market?: string;
  list_status?: "L" | "D" | "P";
};

function loadJson<T>(name: string): T {
  const defaultFixtures = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../alphax/fixtures");
  const configured = process.env.ALPHABASE_FIXTURES_DIR ?? process.env.ALPHABASE_FIXTURE_DIR;
  const candidates = [
    configured ? path.join(configured, "market", name) : "",
    path.join(defaultFixtures, "market", name),
    path.join(process.cwd(), "fixtures", "market", name),
    path.join(process.cwd(), "..", "alphax", "fixtures", "market", name),
  ].filter(Boolean);
  const file = candidates.find((candidate) => existsSync(candidate));
  if (!file) throw new Error(`AlphaBase fixture not found: ${name}`);
  return JSON.parse(readFileSync(file, "utf8")) as T;
}

function toRef(s: Sec): SecurityRef {
  return {
    tsCode: s.ts_code,
    symbol: s.symbol,
    name: s.name,
    industry: s.industry,
    market: s.market,
  };
}

type IndexRow = { ts_code: string; trade_date: string; close: number; pct_chg: number };

export function createFixtureMarketData(): MarketData {
  const securities = loadJson<Sec[]>("securities.json");
  const daily = loadJson<
    Array<{
      ts_code: string;
      trade_date: string;
      close: number;
      pct_chg: number;
    }>
  >("daily.json");
  const basic = loadJson<
    Array<{
      ts_code: string;
      trade_date: string;
      pe_ttm: number;
      pb: number;
      ps_ttm: number;
      dv_ttm: number;
      total_mv: number;
      turnover_rate: number;
    }>
  >("daily_basic.json");
  const adj = loadJson<Array<{ ts_code: string; trade_date: string; adj_factor: number }>>(
    "adj_factor.json",
  );
  const fina = loadJson<
    Array<{
      ts_code: string;
      ann_date: string;
      end_date: string;
      roe: number | null;
      grossprofit_margin: number | null;
      netprofit_yoy: number;
      or_yoy: number;
    }>
  >("fina_indicator.json");
  const anns = loadJson<
    Array<{
      ts_code: string;
      ann_date: string;
      title: string;
      url?: string;
      category?: string;
    }>
  >("anns.json");
  const forecasts = loadJson<
    Array<{
      ts_code: string;
      ann_date: string;
      end_date?: string;
      type?: string;
      summary?: string;
    }>
  >("forecasts.json");
  const indexDaily = loadJson<IndexRow[]>("index_daily.json");

  const latestDate = daily.reduce((m, r) => (r.trade_date > m ? r.trade_date : m), "00000000");

  return {
    async getLatestTradeDate() {
      return latestDate;
    },

    async searchSecurities(query: string) {
      const q = query.trim().toLowerCase();
      if (!q) return securities.slice(0, 8).map(toRef);
      const digits = q.match(/\d{6}/)?.[0];
      return securities
        .filter((s) => {
          const ts = s.ts_code.toLowerCase();
          const name = s.name.toLowerCase();
          return (
            ts === q ||
            ts.includes(q) ||
            s.symbol === q ||
            s.symbol.includes(q) ||
            name.includes(q) ||
            (digits != null && (s.symbol === digits || ts.startsWith(`${digits}.`)))
          );
        })
        .map(toRef);
    },

    async getSnapshot(query: SnapshotQuery): Promise<MarketSnapshot> {
      const tradeDate = query.tradeDate ?? latestDate;
      const dailyBy = new Map(
        daily.filter((d) => d.trade_date === tradeDate).map((d) => [d.ts_code, d]),
      );
      const basicBy = new Map(
        basic.filter((d) => d.trade_date === tradeDate).map((d) => [d.ts_code, d]),
      );

      // Exclude suspended/delisted securities from screening snapshot
      const activeSecurities = securities.filter((s) => (s.list_status ?? "L") === "L");
      let rows = activeSecurities.map((s) => {
        const d = dailyBy.get(s.ts_code);
        const b = basicBy.get(s.ts_code);
        return {
          security: toRef(s),
          tradeDate,
          close: d?.close ?? null,
          pctChg: d?.pct_chg ?? null,
          peTtm: b?.pe_ttm ?? null,
          pb: b?.pb ?? null,
          psTtm: b?.ps_ttm ?? null,
          dvTtm: b?.dv_ttm ?? null,
          totalMv: b?.total_mv ?? null,
          turnoverRate: b?.turnover_rate ?? null,
          industry: s.industry,
        };
      });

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
        rows.sort((a, b) => {
          const map: Record<string, number | null | undefined> = {
            pe_ttm: a.peTtm,
            pb: a.pb,
            total_mv: a.totalMv,
            pct_chg: a.pctChg,
            dv_ttm: a.dvTtm,
          };
          const mapB: Record<string, number | null | undefined> = {
            pe_ttm: b.peTtm,
            pb: b.pb,
            total_mv: b.totalMv,
            pct_chg: b.pctChg,
            dv_ttm: b.dvTtm,
          };
          const av = map[field] ?? 0;
          const bv = mapB[field] ?? 0;
          return (Number(av) - Number(bv)) * dir;
        });
      }

      const limit = query.limit ?? 50;
      rows = rows.slice(0, limit);

      return {
        asOf: tradeDate,
        rows,
        warnings: rows.length === 0 ? [{ code: "empty", message: "筛选结果为空" }] : [],
        sources: [
          {
            id: "src-fixture-snapshot",
            provider: "fixture",
            dataset: "daily_basic+daily",
            title: "本地 fixture 截面",
            asOf: tradeDate,
            licenseNote: "fixture only — not live market data",
          },
        ],
      };
    },

    async getSeries(query: SeriesQuery): Promise<MetricSeries> {
      const sec = securities.find((s) => s.ts_code === query.tsCode);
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
        const points = fina
          .filter(
            (f) =>
              f.ts_code === query.tsCode &&
              f.end_date >= query.period.start &&
              f.end_date <= query.period.end,
          )
          .map((f) => ({
            date: f.end_date,
            value: Number((f as Record<string, unknown>)[query.metric] ?? NaN),
          }))
          .filter((p) => Number.isFinite(p.value));
        return {
          security: toRef(sec),
          metric: query.metric,
          unit: query.metric.includes("margin") || query.metric === "roe" ? "%" : "%",
          points,
          methodology: "fina_indicator by report end_date; update_flag=1 samples only in fixture",
          warnings: points.length ? [] : [{ code: "empty", message: "无财务序列" }],
          sources: [
            {
              id: `src-fina-${query.tsCode}`,
              provider: "fixture",
              dataset: "fina_indicator",
              title: "财务指标 fixture",
              asOf: points.at(-1)?.date,
            },
          ],
        };
      }

      const priceRows = daily
        .filter(
          (d) =>
            d.ts_code === query.tsCode &&
            d.trade_date >= query.period.start &&
            d.trade_date <= query.period.end,
        )
        .sort((a, b) => a.trade_date.localeCompare(b.trade_date));
      const factors = new Map(
        adj.filter((a) => a.ts_code === query.tsCode).map((a) => [a.trade_date, a.adj_factor]),
      );
      const basics = basic
        .filter(
          (d) =>
            d.ts_code === query.tsCode &&
            d.trade_date >= query.period.start &&
            d.trade_date <= query.period.end,
        )
        .sort((a, b) => a.trade_date.localeCompare(b.trade_date));

      let points: Array<{ date: string; value: number }> = [];
      let methodology = "";

      if (query.metric === "close") {
        const latestFactor = factors.get(priceRows.at(-1)?.trade_date ?? "") ?? 1;
        points = priceRows.map((r) => {
          const f = factors.get(r.trade_date) ?? 1;
          const value =
            query.adjust === "none" ? r.close : Number(((r.close * f) / latestFactor).toFixed(4));
          return { date: r.trade_date, value };
        });
        methodology =
          query.adjust === "none"
            ? "unadjusted close from daily"
            : "qfq close = close * adj_factor / latest_adj_factor (dividend-reinvestment style)";
      } else if (query.metric === "pct_chg") {
        points = priceRows.map((r) => ({ date: r.trade_date, value: r.pct_chg }));
        methodology = "daily.pct_chg unadjusted day return";
      } else {
        const keyMap: Record<string, keyof (typeof basics)[number]> = {
          pe_ttm: "pe_ttm",
          pb: "pb",
          ps_ttm: "ps_ttm",
          dv_ttm: "dv_ttm",
          total_mv: "total_mv",
          turnover_rate: "turnover_rate",
        };
        const key = keyMap[query.metric];
        points = basics
          .map((r) => ({ date: r.trade_date, value: Number(r[key]) }))
          .filter((p) => Number.isFinite(p.value));
        methodology = `daily_basic.${query.metric}`;
      }

      return {
        security: toRef(sec),
        metric: query.metric,
        unit: query.metric === "total_mv" ? "万元" : query.metric.includes("pe") || query.metric === "pb" ? "x" : query.metric === "close" ? "CNY" : "%",
        points,
        methodology,
        warnings: points.length ? [] : [{ code: "empty", message: "无序列数据" }],
        sources: [
          {
            id: `src-series-${query.tsCode}-${query.metric}`,
            provider: "fixture",
            dataset: financialMetrics.has(query.metric) ? "fina_indicator" : "daily/daily_basic/adj_factor",
            title: "序列 fixture",
            asOf: points.at(-1)?.date,
          },
        ],
      };
    },

    async getDisclosures(query: DisclosureQuery): Promise<Disclosure[]> {
      const out: Disclosure[] = [];
      if (query.categories.includes("announcement") || query.categories.includes("financial")) {
        for (const a of anns) {
          if (
            a.ts_code === query.tsCode &&
            a.ann_date >= query.period.start &&
            a.ann_date <= query.period.end
          ) {
            const category = a.category === "定期报告" ? "financial" : "announcement";
            if (query.categories.includes(category) || query.categories.includes("announcement")) {
              out.push({
                id: `ann-${a.ts_code}-${a.ann_date}-${a.title.slice(0, 8)}`,
                tsCode: a.ts_code,
                date: a.ann_date,
                title: a.title,
                category,
                url: a.url,
              });
            }
          }
        }
      }
      if (query.categories.includes("forecast")) {
        for (const f of forecasts) {
          if (
            f.ts_code === query.tsCode &&
            f.ann_date >= query.period.start &&
            f.ann_date <= query.period.end
          ) {
            out.push({
              id: `fc-${f.ts_code}-${f.ann_date}`,
              tsCode: f.ts_code,
              date: f.ann_date,
              title: f.summary ?? `${f.type ?? "业绩预告"}`,
              category: "forecast",
              summary: f.summary,
            });
          }
        }
      }
      return out.sort((a, b) => b.date.localeCompare(a.date));
    },

    async getIndexDaily(tsCode, period) {
      return indexDaily
        .filter(
          (r) =>
            r.ts_code === tsCode &&
            r.trade_date >= period.start &&
            r.trade_date <= period.end,
        )
        .map((r) => ({
          tradeDate: r.trade_date,
          close: r.close,
          pctChg: r.pct_chg,
        }))
        .sort((a, b) => a.tradeDate.localeCompare(b.tradeDate));
    },

  };
}
