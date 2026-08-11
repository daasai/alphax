import type { Disclosure, MarketSnapshotRow, SecurityRef } from "@/lib/domain/types";
import type { MarketData } from "@/lib/domain/contracts";
import { getMarketData } from "@/lib/market";
import type {
  CompanyProfile,
  NewsSentiment,
  PeriodKey,
  ReturnRow,
} from "./types";
import { PERIOD_KEYS } from "./types";
import { formatYmdDisplay, yearsAgoYmd, yyyymmdd } from "@/lib/utils/dates";

function exchangeLabel(tsCode: string): string {
  if (tsCode.endsWith(".SH")) return "上海证券交易所";
  if (tsCode.endsWith(".SZ")) return "深圳证券交易所";
  return "A 股";
}

function formatMarketCap(totalMv: number | null | undefined): string {
  if (totalMv == null || !Number.isFinite(totalMv)) return "—";
  const yuan = totalMv * 10_000;
  if (yuan >= 1e12) return `${(yuan / 1e12).toFixed(2)} 万亿`;
  if (yuan >= 1e8) return `${(yuan / 1e8).toFixed(1)} 亿`;
  return `${(yuan / 1e4).toFixed(0)} 万`;
}

function pct(v: number): string {
  return `${v >= 0 ? "+" : ""}${v.toFixed(2)}%`;
}

function returnBetween(
  points: Array<{ date: string; value: number }>,
  endDate: string,
  lookbackDays: number,
): number | null {
  if (points.length < 2) return null;
  const endIdx = points.findIndex((p) => p.date >= endDate);
  const end = endIdx >= 0 ? points[endIdx] : points.at(-1);
  if (!end) return null;
  const endTime = Date.parse(
    `${end.date.slice(0, 4)}-${end.date.slice(4, 6)}-${end.date.slice(6, 8)}`,
  );
  const startCutoff = endTime - lookbackDays * 86_400_000;
  let start = points[0];
  for (const p of points) {
    const t = Date.parse(`${p.date.slice(0, 4)}-${p.date.slice(4, 6)}-${p.date.slice(6, 8)}`);
    if (t <= startCutoff) start = p;
    if (t > endTime) break;
  }
  if (!start?.value) return null;
  return ((end.value - start.value) / start.value) * 100;
}

function buildReturns(
  selfPoints: Array<{ date: string; value: number }>,
  benchPoints: Array<{ tradeDate: string; close: number }>,
): ReturnRow[] {
  const end = selfPoints.at(-1)?.date ?? yyyymmdd();
  const benchSorted = [...benchPoints].sort((a, b) => a.tradeDate.localeCompare(b.tradeDate));

  const periodDays: Record<PeriodKey, number> = {
    "1WK": 7,
    "1M": 30,
    "3M": 90,
    YTD: 365,
    "1Y": 365,
    "3YR": 365 * 3,
    ALL: 365 * 5,
  };

  return PERIOD_KEYS.map((period) => {
    const self = returnBetween(selfPoints, end, periodDays[period]) ?? 0;
    const benchStart = benchSorted[0]?.close ?? 1;
    const benchEnd = benchSorted.at(-1)?.close ?? benchStart;
    const benchmark =
      period === "ALL" && benchSorted.length > 1
        ? ((benchEnd - benchStart) / benchStart) * 100
        : returnBetween(
            benchSorted.map((p) => ({ date: p.tradeDate, value: p.close })),
            end,
            periodDays[period],
          ) ?? 0;
    return { period, self, benchmark, relative: self - benchmark };
  });
}

function disclosureSentiment(title: string): NewsSentiment {
  if (/增长|盈利|超预期|中标|获批|回购/.test(title)) return "upbeat";
  if (/下降|亏损|减持|处罚|风险|下调/.test(title)) return "cautious";
  return "neutral";
}

function emptyHealthScale(label: string) {
  return {
    label,
    display: "—",
    value: 0,
    min: 0,
    max: 10,
    bands: [],
    verdict: "数据待接入",
    note: "第三方模型分尚未接入实时计算。",
    explain: "当前仅展示可核查的行情与披露数据。",
  };
}

function buildStubTabs(name: string, price: number) {
  const nextEarnings = {
    period: "下一报告期",
    date: "—",
    timing: "待披露",
    daysUntil: 0,
    epsEstimate: "—",
  };

  return {
    financials: {
      headline: `${name} 的已披露财务数据将随定期报告更新。`,
      nextEarnings,
      periods: { quarterly: [] as string[], annual: [] as string[] },
      statements: {
        quarterly: { income: [], balance: [], cashflow: [] },
        annual: { income: [], balance: [], cashflow: [] },
      },
      revenueTrend: [] as { label: string; value: number }[],
      revenueMix: { byProduct: [], byGeography: [], window: "—" },
      trackRecord: [],
      ratioGroups: [],
      scoreFootnote: "财务比率来自 Tushare 已披露报表，完整拆解待接入。",
    },
    ratings: {
      headline: "卖方一致预期数据待接入。",
      verdict: {
        rating: "—",
        analystCount: 0,
        sourceCount: 0,
        updatedAt: "—",
        avgTarget: "—",
        impliedPct: "—",
        rangeLow: "—",
        rangeHigh: "—",
        rangeLowPct: "—",
        rangeHighPct: "—",
      },
      distribution: {
        now: price,
        avg: price,
        axisMin: price * 0.8,
        axisMax: price * 1.2,
        buy: 0,
        hold: 0,
        sell: 0,
        rangeLow: price * 0.8,
        rangeHigh: price * 1.2,
        note: "一致预期聚合尚未接入。",
        clusterNote: "—",
        dots: [],
      },
      camps: [],
      streetMoves: [],
    },
    estimates: {
      headline: "盈利预期数据待接入。",
      nextEarnings,
      periodChips: { quarterly: [], annual: [] },
      consensus: {
        period: "—",
        eps: "—",
        bandNote: "—",
        analystCount: 0,
        low: "—",
        mid: "—",
        high: "—",
      },
      comparison: [],
      trackRecord: [],
    },
    ownership: {
      headline: "股东结构数据待接入。",
      subtitle: "谁在买卖这只股票？",
      quickRead: "基金季报、董监高增减持与陆股通数据将在后续版本接入。",
      sections: [
        { id: "part1", part: "第 1 部分", label: "基金与机构持仓" },
        { id: "part2", part: "第 2 部分", label: "董监高增减持" },
        { id: "part3", part: "第 3 部分", label: "陆股通持股" },
      ],
      institutional: {
        stakeChange: "—",
        ownershipPct: "—",
        fundsReporting: "—",
        totalStake: "—",
        newCount: 0,
        increasedCount: 0,
        reducedCount: 0,
        closedCount: 0,
        netNote: "—",
        holders: [],
      },
      insider: { buys: 0, sells: 0, netShares: "0", keyInsiders: [] },
      northbound: {
        label: "陆股通持股",
        holdingPct: "—",
        changeNote: "—",
        note: "北向资金持股数据待接入。",
        rows: [],
      },
    },
    health: {
      headline: "财务体检模型分待接入。",
      composite: emptyHealthScale("综合分"),
      piotroski: emptyHealthScale("Piotroski F-Score"),
      altman: emptyHealthScale("Altman Z-Score"),
      subScores: [],
      methodology: ["当前展示行情与官方披露；模型分需单独授权数据源。"],
      caveat: "不构成投资建议或信用评级。",
    },
  };
}

function newsFromDisclosures(disclosures: Disclosure[], name: string) {
  const items = disclosures.slice(0, 8).map((d) => ({
    id: d.id,
    source: d.category === "forecast" ? "业绩预告" : "巨潮资讯",
    date: formatYmdDisplay(d.date),
    sentiment: disclosureSentiment(d.title),
    official: true,
    title: d.title,
    summary: d.summary ?? d.title,
    url: d.url ?? "",
  }));
  const counts = {
    upbeat: items.filter((i) => i.sentiment === "upbeat").length,
    cautious: items.filter((i) => i.sentiment === "cautious").length,
    neutral: items.filter((i) => i.sentiment === "neutral").length,
    total: items.length,
  };
  return {
    headline: items.length
      ? `近期 ${items.length} 条官方披露与预告`
      : `${name} 近期暂无新披露`,
    sentimentSummary: items.length
      ? `官方披露 ${counts.total} 条 · ${counts.upbeat} 正面 / ${counts.cautious} 谨慎 / ${counts.neutral} 中性`
      : "以交易所与巨潮资讯为准",
    counts,
    items,
  };
}

export async function buildCompanyProfileFromMarket(
  rawCode: string,
  market: MarketData = getMarketData(),
): Promise<CompanyProfile | undefined> {
  const code = decodeURIComponent(rawCode);
  const symbol = code.match(/\d{6}/)?.[0] ?? code.replace(/\.(SH|SZ|BJ)$/i, "");
  const matches = await market.searchSecurities(symbol);
  const security: SecurityRef | undefined =
    matches.find(
      (m) =>
        m.tsCode === code ||
        m.tsCode.toUpperCase() === code.toUpperCase() ||
        m.symbol === symbol ||
        m.tsCode.startsWith(`${symbol}.`),
    ) ?? matches[0];
  if (!security) return undefined;

  const tsCode = security.tsCode;
  const period = { start: yearsAgoYmd(2), end: yyyymmdd() };

  const [snapshot, closeSeries, disclosures, indexDaily] = await Promise.all([
    market.getSnapshot({ tsCodes: [tsCode], limit: 1 }),
    market.getSeries({ tsCode, metric: "close", period, adjust: "qfq" }),
    market.getDisclosures({
      tsCode,
      categories: ["announcement", "forecast", "financial"],
      period: { start: yearsAgoYmd(1), end: yyyymmdd() },
    }),
    market.getIndexDaily("000300.SH", period),
  ]);

  const row: MarketSnapshotRow | undefined = snapshot.rows.find((r) => r.security.tsCode === tsCode);
  const price = row?.close ?? closeSeries.points.at(-1)?.value ?? 0;
  const changePct = row?.pctChg ?? 0;
  const changeAbs = price && changePct ? (price * changePct) / 100 : 0;
  const points = closeSeries.points;
  const lows = points.map((p) => p.value);
  const low = lows.length ? Math.min(...lows) : price;
  const high = lows.length ? Math.max(...lows) : price;
  const positionPct = high > low ? ((price - low) / (high - low)) * 100 : 50;
  const priceChange3m = returnBetween(points, period.end, 90) ?? 0;
  const bench3m =
    returnBetween(
      indexDaily.map((p) => ({ date: p.tradeDate, value: p.close })),
      period.end,
      90,
    ) ?? 0;
  const stubs = buildStubTabs(security.name, price);
  const asOf = formatYmdDisplay(snapshot.asOf || period.end);

  return {
    relations: [],
    providers: ["Tushare Pro", "巨潮资讯", exchangeLabel(tsCode)],
    identity: {
      tsCode,
      name: security.name,
      sector: security.industry ?? "—",
      industry: security.industry ?? "—",
      exchangeLabel: exchangeLabel(tsCode),
      website: "",
      marketStatus: "closed",
      updatedAt: asOf,
      asOf,
      marketCap: formatMarketCap(row?.totalMv),
      price,
      changeAbs,
      changePct,
      priceUnavailable: price <= 0,
    },
    bottomLine: {
      headline: `${security.name} 行情与披露快照（${asOf}）`,
      quickRead:
        disclosures[0]?.summary ??
        disclosures[0]?.title ??
        `最新价 ${price > 0 ? price.toFixed(2) : "—"} 元，近三个月 ${pct(priceChange3m)}。`,
      take: "以下数据来自可核查的行情与官方披露，不含卖方主观判断。",
      signals: [
        { id: "analyst", label: "一致预期", verdict: null, anchor: null },
        {
          id: "news",
          label: "消息面",
          verdict: disclosures.length ? "以官方披露为主" : null,
          anchor: disclosures.length ? `近期 ${disclosures.length} 条披露` : null,
        },
        { id: "health", label: "财务体检", verdict: null, anchor: null },
        { id: "smartMoney", label: "主要股东", verdict: null, anchor: null },
      ],
    },
    performance: {
      headline: `近三个月 ${pct(priceChange3m)}，相对沪深300 ${pct(priceChange3m - bench3m)}`,
      subtitle: "价格、区间回报与风险一屏看完",
      benchmarkLabel: "沪深300",
      defaultPeriod: "3M",
      priceChangePct: priceChange3m,
      relativePct: priceChange3m - bench3m,
      returns: buildReturns(points, indexDaily),
      range52w: { low, high, positionPct },
      risk: {
        beta: "—",
        vol3m: "—",
        sharpe3m: "—",
        maxDrawdown: "—",
        volume: "—",
        avgVolume: "—",
      },
      riskNote: "风险指标待接入完整序列计算。",
    },
    basics: {
      headline: `${security.name}（${tsCode}）`,
      subtitle: "主营与上市信息",
      context: [
        security.industry ? `申万行业：${security.industry}` : "行业分类待补充",
        `上市交易所：${exchangeLabel(tsCode)}`,
      ],
      description: `${security.name} 的基本面详情将随定期报告与官方披露更新。`,
      leadership: [],
      glance: [
        { label: "总市值", value: formatMarketCap(row?.totalMv) },
        { label: "市盈率 TTM", value: row?.peTtm != null ? `${row.peTtm.toFixed(1)}×` : "—" },
        { label: "市净率", value: row?.pb != null ? `${row.pb.toFixed(2)}×` : "—" },
        { label: "代码", value: tsCode },
      ],
      tags: [security.industry ?? "A 股", tsCode],
    },
    news: newsFromDisclosures(disclosures, security.name),
    ...stubs,
  };
}
