import { compareEtfSeries, getFixtureBenchmark, getFixtureEtfInput } from "@/lib/alphabase/client";
import type { EtfComparisonRequest, EtfComparisonResult } from "@/lib/alphabase/client";
import { validateGenerativeAnswer } from "@/lib/genui/validate";
import type { GenerativeAnswer } from "@/lib/genui/contracts";

const SUPPORTED = new Set(["510300.SH", "510880.SH"]);

function createResult(request: EtfComparisonRequest): EtfComparisonResult {
  const inputs = request.entities.map((code) => getFixtureEtfInput(code, request));
  if (inputs.some((input) => !input)) throw new Error("ENTITY_UNSUPPORTED");
  const benchmark = getFixtureBenchmark(request.benchmark, request);
  return compareEtfSeries(request, inputs.filter((input): input is NonNullable<typeof input> => Boolean(input)), benchmark, [], [
    { id: "src-fixture-etf", provider: "fixture", dataset: "etf-comparison", title: "ETF 比较 Fixture", asOf: benchmark.at(-1)?.date, licenseNote: "仅用于本地验收，无外网" },
  ]);
}

export function composeEtfAnswer(request: EtfComparisonRequest, artifactId = `artifact-${crypto.randomUUID()}`): GenerativeAnswer {
  if (request.entities[0] === request.entities[1]) throw new Error("ENTITY_AMBIGUOUS");
  if (!request.entities.every((entity) => SUPPORTED.has(entity))) throw new Error("ENTITY_UNSUPPORTED");
  const result = createResult(request);
  const financialRef = {
    calculationId: result.calculationId,
    factIds: result.facts.map((fact) => fact.id),
    sourceIds: result.sources.map((source) => source.id),
    methodVersion: result.methodVersion,
    asOf: result.asOf,
  };
  const answer = {
    schemaVersion: "v3" as const,
    artifactId,
    status: result.warnings.length ? "partial" as const : "ready" as const,
    context: { entities: request.entities, period: request.period, benchmark: request.benchmark, asOf: result.asOf },
    text: ["我已按统一口径比较两只 ETF。正式收益、波动和回撤由 AlphaBase 计算；以下适用差异仅描述数据暴露与分析约束，不构成买卖建议。"],
    components: [
      { id: "narrative-1", type: "narrative" as const, version: "1.0.0", props: { title: "比较摘要", text: "红利ETF的价值暴露更高；沪深300ETF的大盘暴露更高。请结合自身目标与约束继续核验。" }, actions: ["select_component" as const], persistable: false, fallback: { title: "比较摘要", text: "比较摘要暂时无法渲染。", evidenceIds: [] } },
      { id: "metric-comparison-1", type: "metric_comparison" as const, version: "1.0.0", props: { title: "收益与风险", metrics: result.metrics }, financialRef, actions: ["select_component" as const, "propose_workbench" as const], persistable: true, fallback: { title: "收益与风险", text: "收益与风险表暂时无法渲染。", evidenceIds: [] } },
      { id: "series-comparison-1", type: "series_comparison" as const, version: "1.0.0", props: { title: "净值序列", entities: result.entities.map((entity) => entity.name), series: result.series }, financialRef, actions: ["select_component" as const, "propose_workbench" as const], persistable: true, fallback: { title: "净值序列", text: "净值序列暂时无法渲染。", evidenceIds: [] } },
      { id: "exposure-table-1", type: "exposure_table" as const, version: "1.0.0", props: { title: "暴露对照", rows: result.exposures }, financialRef, actions: ["select_component" as const, "propose_workbench" as const], persistable: true, fallback: { title: "暴露对照", text: "暴露表暂时无法渲染。", evidenceIds: [] } },
      { id: "parameter-controls-1", type: "parameter_controls" as const, version: "1.0.0", props: { period: request.period, benchmark: request.benchmark, entities: request.entities }, actions: ["recompute" as const], persistable: false, fallback: { title: "参数", text: "参数控件暂时无法渲染。", evidenceIds: [] } },
      { id: "evidence-list-1", type: "evidence_list" as const, version: "1.0.0", props: { title: "数据与证据", sources: result.sources.map((source) => ({ id: source.id, title: source.title, provider: source.provider, asOf: source.asOf, note: source.licenseNote })) }, financialRef, actions: ["inspect_evidence" as const], persistable: true, fallback: { title: "数据与证据", text: "证据列表暂时无法渲染。", evidenceIds: result.sources.map((source) => source.id) } },
    ],
    evidence: [financialRef],
  } satisfies GenerativeAnswer;
  const checked = validateGenerativeAnswer(answer);
  if (!checked.answer) throw new Error("COMPONENT_REJECTED");
  return checked.answer;
}

export function parseEtfRequest(input: unknown): EtfComparisonRequest {
  if (!input || typeof input !== "object") throw new Error("ENTITY_UNSUPPORTED");
  const value = input as { entities?: unknown; period?: unknown; benchmark?: unknown };
  const entities = value.entities;
  const period = value.period;
  const benchmark = value.benchmark;
  if (!Array.isArray(entities) || entities.length !== 2 || entities.some((item) => typeof item !== "string") || typeof benchmark !== "string" || !["1Y", "3Y", "5Y"].includes(String(period))) throw new Error("ENTITY_UNSUPPORTED");
  return { entities: [entities[0] as string, entities[1] as string], period: period as EtfComparisonRequest["period"], benchmark };
}
