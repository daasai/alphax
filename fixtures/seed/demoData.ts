import type { Holding, WatchlistItem } from "@/lib/types";

/** Demo seed holdings — tests and fixture bootstrap only; not for production imports. */
export const HOLDINGS: Holding[] = [
  { ticker: "300502.SZ", name: "新易盛", weight: 22, changePct: 4.58, price: 181.58, value: 726320 },
  { ticker: "300308.SZ", name: "中际旭创", weight: 18, changePct: 3.49, price: 142.5, value: 498750 },
  { ticker: "688256.SH", name: "寒武纪", weight: 14, changePct: -0.52, price: 620.0, value: 434000 },
  { ticker: "600519.SH", name: "贵州茅台", weight: 12, changePct: 0.22, price: 1680.5, value: 403320 },
  { ticker: "002415.SZ", name: "海康威视", weight: 10, changePct: 0.18, price: 32.8, value: 328000 },
  { ticker: "601318.SH", name: "中国平安", weight: 10, changePct: 0.31, price: 48.6, value: 243000 },
  { ticker: "000001.SZ", name: "平安银行", weight: 8, changePct: -0.15, price: 12.4, value: 198400 },
  { ticker: "600030.SH", name: "中信证券", weight: 6, changePct: -0.92, price: 22.8, value: 136800 },
];

/** Demo seed watchlist — tests and fixture bootstrap only; not for production imports. */
export const WATCHLIST: WatchlistItem[] = [
  { ticker: "600519.SH", name: "贵州茅台", changePct: 0.22, price: 1680.5 },
  { ticker: "002594.SZ", name: "比亚迪", changePct: -1.12, price: 258.4 },
  { ticker: "000001.SZ", name: "平安银行", changePct: -0.15, price: 12.42 },
  { ticker: "601318.SH", name: "中国平安", changePct: 0.31, price: 48.6 },
  { ticker: "002415.SZ", name: "海康威视", changePct: 0.18, price: 32.8 },
];
