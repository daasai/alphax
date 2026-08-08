import type { QueryPlan, ResearchContext } from "@/lib/domain/types";
import type { AiResearchPayload } from "@/lib/types";

export type AskApiResponse = {
  runId: string;
  result: AiResearchPayload["result"];
  stages: string[];
  compiledCriteria?: string[];
  providerMode?: string;
  plan?: QueryPlan;
};

export async function submitAsk(
  query: string,
  context?: ResearchContext,
): Promise<AskApiResponse> {
  const res = await fetch("/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, context }),
  });
  if (!res.ok) throw new Error(`ask failed ${res.status}`);
  return (await res.json()) as AskApiResponse;
}

export function toResearchPayload(data: AskApiResponse, utterance: string): AiResearchPayload {
  return {
    kind: "research",
    result: { ...data.result, runId: data.runId },
    stages: data.stages,
    utterance: utterance.replace(/\n\n\[上下文：[\s\S]*\]$/, "").trim(),
    compiledCriteria: data.compiledCriteria,
    providerMode: data.providerMode,
  };
}

export async function fetchAskResult(
  query: string,
  context?: ResearchContext,
): Promise<AiResearchPayload> {
  const data = await submitAsk(query, context);
  return toResearchPayload(data, query);
}
