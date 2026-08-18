import type { EtfComparisonRequest, EtfRef } from "../domain/types";
import type { EtfSeriesInput } from "../analytics/etfComparison";

const FIXTURE_ETFS: Record<string, EtfSeriesInput> = {
  "510300.SH": {
    ref: { tsCode: "510300.SH", symbol: "510300", name: "沪深300ETF", indexName: "沪深300" },
    points: [
      { date: "2023-01-03", value: 1 }, { date: "2023-07-03", value: 1.08 },
      { date: "2024-01-02", value: 1.02 }, { date: "2024-07-01", value: 1.16 },
      { date: "2025-01-02", value: 1.21 }, { date: "2025-07-01", value: 1.28 },
      { date: "2026-01-05", value: 1.34 }, { date: "2026-08-07", value: 1.39 },
    ],
    exposures: { 大盘: 72, 成长: 18, 价值: 10, 金融: 27 },
  },
  "510880.SH": {
    ref: { tsCode: "510880.SH", symbol: "510880", name: "红利ETF", indexName: "上证红利" },
    points: [
      { date: "2023-01-03", value: 1 }, { date: "2023-07-03", value: 1.12 },
      { date: "2024-01-02", value: 1.19 }, { date: "2024-07-01", value: 1.25 },
      { date: "2025-01-02", value: 1.31 }, { date: "2025-07-01", value: 1.38 },
      { date: "2026-01-05", value: 1.44 }, { date: "2026-08-07", value: 1.49 },
    ],
    exposures: { 大盘: 41, 成长: 8, 价值: 51, 金融: 39 },
  },
};

const BENCHMARK = [
  { date: "2023-01-03", value: 1 }, { date: "2023-07-03", value: 1.06 },
  { date: "2024-01-02", value: 1.01 }, { date: "2024-07-01", value: 1.12 },
  { date: "2025-01-02", value: 1.18 }, { date: "2025-07-01", value: 1.23 },
  { date: "2026-01-05", value: 1.29 }, { date: "2026-08-07", value: 1.34 },
];

export function listFixtureEtfs(): EtfRef[] {
  return Object.values(FIXTURE_ETFS).map(({ ref }) => ref);
}

export function getFixtureEtfInput(tsCode: string, request?: EtfComparisonRequest): EtfSeriesInput | null {
  const input = FIXTURE_ETFS[tsCode];
  if (!input || !request) return input ?? null;
  const count = request.period === "1Y" ? 3 : request.period === "3Y" ? 7 : input.points.length;
  return { ...input, points: input.points.slice(-count) };
}

export function getFixtureBenchmark(_tsCode: string, _request?: EtfComparisonRequest) {
  const request = _request;
  if (!request) return BENCHMARK;
  const count = request.period === "1Y" ? 3 : request.period === "3Y" ? 7 : BENCHMARK.length;
  return BENCHMARK.slice(-count);
}
