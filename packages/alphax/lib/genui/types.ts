import type { EtfComparisonResult } from "@/lib/alphabase/client";
import type { ComponentNode, SemanticAction } from "./contracts";

export interface ComponentDefinition {
  type: ComponentNode["type"];
  version: string;
  persistable: boolean;
  actions: SemanticAction[];
  requiredResultRefs: string[];
  fallback: (node: ComponentNode) => { title: string; text: string; evidenceIds: string[] };
  validateProps: (props: unknown) => boolean;
}

export interface GenerativeAnswerContext {
  entities: [string, string];
  period: "1Y" | "3Y" | "5Y";
  benchmark: string;
  asOf: string;
}

export type ComparisonResult = EtfComparisonResult;
