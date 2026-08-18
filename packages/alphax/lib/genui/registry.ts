import { z } from "zod";
import { componentNodeSchema } from "./contracts";
import type { ComponentNode } from "./contracts";
import type { ComponentDefinition } from "./types";

const propsSchemas = {
  metric_comparison: z.object({ title: z.string(), metrics: z.array(z.unknown()) }).strict(),
  series_comparison: z.object({ title: z.string(), entities: z.array(z.string()), series: z.record(z.string(), z.array(z.unknown())) }).strict(),
  exposure_table: z.object({ title: z.string(), rows: z.array(z.unknown()) }).strict(),
  evidence_list: z.object({ title: z.string(), sources: z.array(z.unknown()) }).strict(),
  parameter_controls: z.object({ period: z.enum(["1Y", "3Y", "5Y"]), benchmark: z.string(), entities: z.tuple([z.string(), z.string()]) }).strict(),
  narrative: z.object({ title: z.string(), text: z.string() }).strict(),
};

const definitions: ComponentDefinition[] = (Object.keys(propsSchemas) as Array<keyof typeof propsSchemas>).map((type) => ({
  type,
  version: "1.0.0",
  persistable: type !== "parameter_controls" && type !== "narrative",
  actions: type === "parameter_controls" ? ["recompute"] : type === "evidence_list" ? ["inspect_evidence"] : ["select_component", "propose_workbench"],
  requiredResultRefs: type === "narrative" ? [] : ["calculationId"],
  validateProps: (props: unknown) => propsSchemas[type].safeParse(props).success,
  fallback: (node) => ({ title: node.id, text: "组件暂时无法渲染，已保留文字与证据引用。", evidenceIds: node.fallback.evidenceIds }),
}));

export const componentRegistry = new Map(definitions.map((definition) => [`${definition.type}@${definition.version}`, definition]));

export function getComponentDefinition(type: ComponentNode["type"], version: string) {
  return componentRegistry.get(`${type}@${version}`);
}

export function validateRegisteredComponent(node: unknown) {
  const parsed = componentNodeSchema.safeParse(node);
  if (!parsed.success) return { ok: false as const, reason: "schema" as const, issues: parsed.error.issues };
  const definition = getComponentDefinition(parsed.data.type, parsed.data.version);
  if (!definition) return { ok: false as const, reason: "unknown_component" as const };
  if (!definition.validateProps(parsed.data.props)) return { ok: false as const, reason: "props" as const };
  if (parsed.data.actions.some((action) => !definition.actions.includes(action))) return { ok: false as const, reason: "action" as const };
  return { ok: true as const, node: parsed.data, definition };
}

export function persistableComponents() {
  return definitions.filter((definition) => definition.persistable).map((definition) => `${definition.type}@${definition.version}`);
}
