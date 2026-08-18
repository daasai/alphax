import type {
  EtfComparisonRequest,
  EtfComparisonResult,
  EtfMetric,
  EtfRef,
  Fact,
  SourceRef,
} from "../domain/types";

export interface EtfSeriesInput {
  ref: EtfRef;
  points: Array<{ date: string; value: number }>;
  exposures: Record<string, number>;
}

function round(value: number, digits = 4) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function returns(points: EtfSeriesInput["points"]) {
  return points.slice(1).map((point, index) => {
    const previous = points[index]?.value ?? point.value;
    return previous === 0 ? 0 : point.value / previous - 1;
  });
}

function annualizedVolatility(values: number[]) {
  if (values.length < 2) return null;
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance) * Math.sqrt(252) * 100;
}

function maxDrawdown(points: EtfSeriesInput["points"]) {
  let peak = Number.NEGATIVE_INFINITY;
  let drawdown = 0;
  for (const point of points) {
    peak = Math.max(peak, point.value);
    if (peak > 0) drawdown = Math.min(drawdown, point.value / peak - 1);
  }
  return Math.abs(drawdown) * 100;
}

function totalReturn(points: EtfSeriesInput["points"]) {
  if (points.length < 2 || points[0]?.value === 0) return null;
  return (points.at(-1)!.value / points[0]!.value - 1) * 100;
}

/** 纯计算：正式数字只由此处产生，UI 不重复计算。 */
export function compareEtfSeries(
  request: EtfComparisonRequest,
  inputs: EtfSeriesInput[],
  benchmark: Array<{ date: string; value: number }>,
  facts: Fact[] = [],
  sources: SourceRef[] = [],
): EtfComparisonResult {
  const metricValues = (compute: (input: EtfSeriesInput) => number | null): Record<string, number | null> =>
    Object.fromEntries(inputs.map((input) => [input.ref.tsCode, compute(input)]));

  const metrics: EtfMetric[] = [
    {
      id: "return",
      label: "区间收益",
      unit: "%",
      values: metricValues((input) => totalReturn(input.points)),
      status: inputs.every((input) => input.points.length >= 2) ? "ready" : "partial",
    },
    {
      id: "volatility",
      label: "年化波动",
      unit: "%",
      values: metricValues((input) => annualizedVolatility(returns(input.points))),
      status: inputs.every((input) => returns(input.points).length >= 2) ? "ready" : "partial",
    },
    {
      id: "max_drawdown",
      label: "最大回撤",
      unit: "%",
      values: metricValues((input) => input.points.length >= 2 ? maxDrawdown(input.points) : null),
      status: inputs.every((input) => input.points.length >= 2) ? "ready" : "partial",
    },
    {
      id: "tracking_difference",
      label: "相对基准收益差",
      unit: "%",
      values: metricValues((input) => {
        const own = totalReturn(input.points);
        const benchmarkReturn = totalReturn(benchmark);
        return own == null || benchmarkReturn == null ? null : own - benchmarkReturn;
      }),
      status: benchmark.length >= 2 ? "ready" : "partial",
    },
  ];

  const calculationId = `calc-etf-${request.entities.join("-")}-${request.period}-${request.benchmark}`;
  const sourceId = sources[0]?.id ?? "src-fixture-etf";
  const generatedFacts: Fact[] = [];
  for (const metric of metrics) {
    for (const [entity, value] of Object.entries(metric.values)) generatedFacts.push({ id: `fact-${calculationId}-${metric.id}-${entity}`, label: `${metric.label}-${entity}`, value, unit: metric.unit, asOf: request.asOf ?? benchmark.at(-1)?.date, methodology: "etf-comparison-v1", sourceIds: [sourceId] });
  }
  const allFacts = [...facts, ...generatedFacts];
  for (const exposure of ["大盘", "成长", "价值", "金融"]) {
    for (const input of inputs) allFacts.push({ id: `fact-${calculationId}-exposure-${exposure}-${input.ref.tsCode}`, label: `${exposure}暴露-${input.ref.name}`, value: input.exposures[exposure] ?? 0, unit: "%", asOf: request.asOf ?? benchmark.at(-1)?.date, methodology: "etf-exposure-fixture-v1", sourceIds: [sourceId] });
  }
  return {
    runId: `run-${calculationId}`,
    calculationId,
    methodVersion: "etf-comparison-v1",
    asOf: request.asOf ?? benchmark.at(-1)?.date ?? "fixture",
    period: request.period,
    benchmark: request.benchmark,
    entities: inputs.map((input) => input.ref),
    metrics: metrics.map((metric) => ({
      ...metric,
      values: Object.fromEntries(Object.entries(metric.values).map(([key, value]) => [key, value == null ? null : round(value)])),
    })),
    series: Object.fromEntries(inputs.map((input) => [input.ref.tsCode, input.points])),
    exposures: ["大盘", "成长", "价值", "金融"].map((name) => ({
      name,
      unit: "%" as const,
      values: Object.fromEntries(inputs.map((input) => [input.ref.tsCode, input.exposures[name] ?? 0])),
    })),
    facts: allFacts,
    sources,
    warnings: inputs.some((input) => input.points.length < 2)
      ? [{ code: "RESULT_PARTIAL", message: "至少一只 ETF 的序列不足，结果为 partial" }]
      : [],
  };
}
