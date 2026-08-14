/**
 * Investments 页共享数据模型与展示口径。
 * 转录依据：docs/research/magnifi-transcript/05-investments.md
 *
 * 本产品的组合是手工录入的研究组合，不存在券商账户余额；所有金额都是
 * 「名义规模 × 研究权重」推导出的模拟测算值，口径见 RESEARCH_SIMULATION_LABEL。
 */

import type { PortfolioHolding, ResearchPortfolio } from "@/lib/types";

/** 模拟名义规模（元）——研究组合按权重折算市值的分母 */
export const NOTIONAL_BASE = 1_000_000;

export const QUOTE_AS_OF = "2026-08-07 15:00";

export const MARKET_STATUS = {
  closed: true,
  label: "已收盘",
  asOf: QUOTE_AS_OF,
};

export interface SecurityMeta {
  tsCode: string;
  name: string;
  industry: string;
  board: string;
}

function boardOf(tsCode: string): string {
  const code = tsCode.split(".")[0] ?? "";
  if (code.startsWith("688")) return "科创板";
  if (code.startsWith("300") || code.startsWith("301")) return "创业板";
  if (code.startsWith("60")) return "沪市主板";
  if (code.startsWith("8") || code.startsWith("4") || code.startsWith("92"))
    return "北交所";
  return "深市主板";
}

const INDUSTRY: Record<string, string> = {
  "300502.SZ": "通信设备",
  "300308.SZ": "通信设备",
  "688256.SH": "半导体",
  "600519.SH": "食品饮料",
  "002415.SZ": "电子设备",
  "601318.SH": "保险",
  "000001.SZ": "银行",
  "600030.SH": "证券",
  "002594.SZ": "汽车",
  "688072.SH": "半导体",
  "830799.BJ": "软件服务",
};

/** 可加入组合/自选的标的目录（静态元数据，不含行情） */
const SECURITY_NAMES: Record<string, string> = {
  "300502.SZ": "新易盛",
  "300308.SZ": "中际旭创",
  "688256.SH": "寒武纪",
  "600519.SH": "贵州茅台",
  "002415.SZ": "海康威视",
  "601318.SH": "中国平安",
  "000001.SZ": "平安银行",
  "600030.SH": "中信证券",
  "002594.SZ": "比亚迪",
  "688072.SH": "拓荆科技",
  "830799.BJ": "艾融软件",
};

/** 目录里不在行情快照中的标的，名称只能从这里取 */
const CATALOG_ONLY_NAMES: Record<string, string> = {
  "688072.SH": "拓荆科技",
  "830799.BJ": "艾融软件",
};

/**
 * 可加入组合/自选的标的目录。后两条刻意没有行情快照，用于验证「暂无行情」降级形态
 * （转录 §12 状态矩阵：无报价标的价格列为 $0.00，市值仍显示）。
 */
export const SECURITY_CATALOG: SecurityMeta[] = [
  "300502.SZ",
  "300308.SZ",
  "688256.SH",
  "600519.SH",
  "002415.SZ",
  "601318.SH",
  "000001.SZ",
  "600030.SH",
  "002594.SZ",
  "688072.SH",
  "830799.BJ",
].map((tsCode) => ({
  tsCode,
  name: SECURITY_NAMES[tsCode] ?? CATALOG_ONLY_NAMES[tsCode] ?? tsCode,
  industry: INDUSTRY[tsCode] ?? "其他",
  board: boardOf(tsCode),
}));

export interface Quote {
  price: number;
  changePct: number;
}

const quoteByTsCode = new Map<string, Quote>();

/** Merge live quotes from /api/market/quote into the module cache. */
export function mergeQuotes(
  quotes: Array<{ tsCode: string; price?: number | null; changePct?: number | null }>,
) {
  for (const q of quotes) {
    if (q.price != null && q.price > 0) {
      quoteByTsCode.set(q.tsCode, {
        price: q.price,
        changePct: q.changePct ?? 0,
      });
    }
  }
}

export function clearQuoteCache() {
  quoteByTsCode.clear();
}

/**
 * 行情查询。查不到时返回 undefined —— 调用方必须显式渲染「暂无行情」，
 * 绝不能退化成「0 元」。行情由 mergeQuotes 从 API 注入，不读 mock 种子。
 */
export function getQuote(tsCode: string): Quote | undefined {
  return quoteByTsCode.get(tsCode);
}

export function securityMeta(tsCode: string): SecurityMeta {
  return (
    SECURITY_CATALOG.find((s) => s.tsCode === tsCode) ?? {
      tsCode,
      name: tsCode,
      industry: "其他",
      board: boardOf(tsCode),
    }
  );
}

/** 无行情占位文案——全站统一，禁止用「0 元」冒充 */
export const NO_QUOTE = "暂无行情";

export function formatCny(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1e8) return `${(value / 1e8).toFixed(2)} 亿元`;
  if (abs >= 1e4) return `${(value / 1e4).toFixed(2)} 万元`;
  return `${value.toFixed(2)} 元`;
}

export function formatSignedCny(value: number): string {
  return `${value >= 0 ? "+" : "-"}${formatCny(Math.abs(value))}`;
}

export function formatPrice(quote?: Quote): string {
  return quote ? `${quote.price.toFixed(2)} 元` : NO_QUOTE;
}

export function formatPct(value: number): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
}

export interface HoldingRow {
  tsCode: string;
  name: string;
  industry: string;
  board: string;
  weight: number;
  quote?: Quote;
  /** 名义规模 × 权重，无行情时依然成立 */
  value: number;
  quantity?: number;
  referenceCost?: number;
  costValue?: number;
  returnValue?: number;
  returnPct?: number;
  dayChangeValue?: number;
  portfolioId: string;
  portfolioName: string;
}

export function buildHoldingRow(
  holding: PortfolioHolding,
  portfolio: ResearchPortfolio,
): HoldingRow {
  const meta = securityMeta(holding.tsCode);
  const quote = getQuote(holding.tsCode);
  const weight = holding.weight ?? 0;
  const value = (NOTIONAL_BASE * weight) / 100;
  const quantity = quote ? value / quote.price : undefined;
  const costValue =
    quantity != null && holding.referenceCost != null
      ? quantity * holding.referenceCost
      : undefined;

  return {
    tsCode: holding.tsCode,
    name: holding.name || meta.name,
    industry: meta.industry,
    board: meta.board,
    weight,
    quote,
    value,
    quantity,
    referenceCost: holding.referenceCost,
    costValue,
    returnValue: costValue != null ? value - costValue : undefined,
    returnPct:
      quote && holding.referenceCost
        ? ((quote.price - holding.referenceCost) / holding.referenceCost) * 100
        : undefined,
    dayChangeValue: quote ? (value * quote.changePct) / 100 : undefined,
    portfolioId: portfolio.id,
    portfolioName: portfolio.name,
  };
}

export function buildRowsForPortfolios(
  portfolios: ResearchPortfolio[],
): HoldingRow[] {
  return portfolios.flatMap((p) => p.holdings.map((h) => buildHoldingRow(h, p)));
}

export interface PortfolioSummary {
  id: string;
  name: string;
  holdingCount: number;
  value: number;
  dayChangeValue: number;
  dayChangePct: number;
  returnValue: number;
  returnPct: number;
  /** 有多少标的取不到行情——决定行内是否提示降级 */
  missingQuotes: number;
  updatedAt: string;
}

export function summarizePortfolio(
  portfolio: ResearchPortfolio,
): PortfolioSummary {
  const rows = portfolio.holdings.map((h) => buildHoldingRow(h, portfolio));
  const value = rows.reduce((acc, r) => acc + r.value, 0);
  const dayChangeValue = rows.reduce((acc, r) => acc + (r.dayChangeValue ?? 0), 0);
  const returnValue = rows.reduce((acc, r) => acc + (r.returnValue ?? 0), 0);
  const costValue = rows.reduce((acc, r) => acc + (r.costValue ?? 0), 0);
  return {
    id: portfolio.id,
    name: portfolio.name,
    holdingCount: portfolio.holdings.length,
    value,
    dayChangeValue,
    dayChangePct: value ? (dayChangeValue / value) * 100 : 0,
    returnValue,
    returnPct: costValue ? (returnValue / costValue) * 100 : 0,
    missingQuotes: rows.filter((r) => !r.quote).length,
    updatedAt: portfolio.updatedAt,
  };
}

export function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "—";
  const diff = Date.now() - then;
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (diff < minute) return "刚刚";
  if (diff < hour) return `${Math.floor(diff / minute)} 分钟前`;
  if (diff < day) return `${Math.floor(diff / hour)} 小时前`;
  return `${Math.floor(diff / day)} 天前`;
}

/* ------------------------------------------------------------------ */
/* 自选表的行情侧字段                                                    */
/* ------------------------------------------------------------------ */

export const WATCH_RANGES = ["1M", "3M", "6M", "1Y", "3Y"] as const;
export type WatchRange = (typeof WATCH_RANGES)[number];

export const WATCH_RANGE_LABELS: Record<WatchRange, string> = {
  "1M": "1 个月",
  "3M": "3 个月",
  "6M": "6 个月",
  "1Y": "1 年",
  "3Y": "3 年",
};

export interface WatchMeta {
  /** 成交量（股） */
  volume: number;
  /** 相对 20 日均量的倍数 */
  volumeRatio: number;
  addedAt: string;
  returns: Record<WatchRange, number>;
}

/** 种子自选标的的行情侧字段。用户新加入的标的没有这份数据，需走「暂无数据」降级。 */
export const WATCH_META: Record<string, WatchMeta> = {
  "600519.SH": {
    volume: 3_120_000,
    volumeRatio: 0.92,
    addedAt: "2026-06-18",
    returns: { "1M": 2.1, "3M": 5.4, "6M": 8.9, "1Y": 12.6, "3Y": 31.2 },
  },
  "002594.SZ": {
    volume: 18_450_000,
    volumeRatio: 1.31,
    addedAt: "2026-07-02",
    returns: { "1M": -3.4, "3M": -6.8, "6M": 4.2, "1Y": 9.7, "3Y": 44.5 },
  },
  "000001.SZ": {
    volume: 96_200_000,
    volumeRatio: 1.04,
    addedAt: "2026-05-11",
    returns: { "1M": 0.8, "3M": 2.6, "6M": -1.9, "1Y": 6.3, "3Y": -4.8 },
  },
  "601318.SH": {
    volume: 42_800_000,
    volumeRatio: 0.88,
    addedAt: "2026-04-27",
    returns: { "1M": 1.5, "3M": 3.9, "6M": 7.1, "1Y": 11.4, "3Y": -12.3 },
  },
  "002415.SZ": {
    volume: 27_600_000,
    volumeRatio: 1.17,
    addedAt: "2026-07-21",
    returns: { "1M": -0.6, "3M": 1.8, "6M": 5.5, "1Y": 21.04, "3Y": 8.9 },
  },
};

export function formatVolume(volume: number): string {
  if (volume >= 1e8) return `${(volume / 1e8).toFixed(2)} 亿股`;
  if (volume >= 1e4) return `${(volume / 1e4).toFixed(2)} 万股`;
  return `${volume} 股`;
}

/* ------------------------------------------------------------------ */
/* 热力图布局：squarified treemap，纯计算，不引第三方图表库              */
/* ------------------------------------------------------------------ */

export interface TreemapRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function worstRatio(row: number[], sum: number, side: number): number {
  const max = Math.max(...row);
  const min = Math.min(...row);
  const s2 = sum * sum;
  const side2 = side * side;
  return Math.max((side2 * max) / s2, s2 / (side2 * min));
}

/**
 * 把一组权重铺满 width×height 的矩形，尽量让每块接近正方形。
 * 返回顺序与入参一致。
 */
export function squarify(
  values: number[],
  width: number,
  height: number,
  originX = 0,
  originY = 0,
): TreemapRect[] {
  const total = values.reduce((a, b) => a + b, 0);
  if (!total || width <= 0 || height <= 0)
    return values.map(() => ({ x: originX, y: originY, w: 0, h: 0 }));

  const scaled = values.map((v) => (Math.max(v, 0) / total) * width * height);
  const rects: TreemapRect[] = new Array(values.length);
  let x = originX;
  let y = originY;
  let w = width;
  let h = height;
  let i = 0;

  while (i < scaled.length) {
    const vertical = w >= h;
    const side = Math.max(Math.min(w, h), 1e-9);
    const row: number[] = [];
    let rowSum = 0;
    let best = Infinity;
    let j = i;

    while (j < scaled.length) {
      const nextSum = rowSum + scaled[j];
      const ratio = worstRatio([...row, scaled[j]], nextSum, side);
      if (row.length && ratio > best) break;
      row.push(scaled[j]);
      rowSum = nextSum;
      best = ratio;
      j += 1;
    }

    const thickness = rowSum / side;
    let offset = 0;
    for (const v of row) {
      const length = thickness > 0 ? v / thickness : 0;
      rects[i] = vertical
        ? { x, y: y + offset, w: thickness, h: length }
        : { x: x + offset, y, w: length, h: thickness };
      offset += length;
      i += 1;
    }

    if (vertical) {
      x += thickness;
      w -= thickness;
    } else {
      y += thickness;
      h -= thickness;
    }
  }

  return rects;
}