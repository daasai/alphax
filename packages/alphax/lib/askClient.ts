import type { QueryPlan, ResearchContext } from "@alpha/alphabase/domain/types";
import type { AiResearchPayload } from "@/lib/types";

export type AskApiResponse = {
  runId: string;
  result: AiResearchPayload["result"];
  stages: string[];
  compiledCriteria?: string[];
  providerMode?: string;
  plan?: QueryPlan;
};

type StreamEvent =
  | { type: "stage"; stage: string }
  | { type: "result"; data: AskApiResponse }
  | { type: "error"; message: string };

function processLine(
  line: string,
  onStage?: (stage: string) => void,
): AskApiResponse | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  const event = JSON.parse(trimmed) as StreamEvent;
  if (event.type === "stage") {
    onStage?.(event.stage);
    return null;
  }
  if (event.type === "result") {
    return event.data;
  }
  if (event.type === "error") {
    throw new Error(event.message);
  }
  return null;
}

async function readNdjsonStream(
  body: ReadableStream<Uint8Array>,
  onStage?: (stage: string) => void,
): Promise<AskApiResponse> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      const result = processLine(line, onStage);
      if (result) return result;
    }
  }

  buffer += decoder.decode();
  if (buffer.trim()) {
    const result = processLine(buffer, onStage);
    if (result) return result;
  }

  throw new Error("stream ended without result");
}

export async function submitAsk(
  query: string,
  context?: ResearchContext,
  onStage?: (stage: string) => void,
): Promise<AskApiResponse> {
  const res = await fetch("/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, context }),
  });
  if (!res.ok) throw new Error(`ask failed ${res.status}`);
  if (!res.body) throw new Error("ask response has no body");
  return readNdjsonStream(res.body, onStage);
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
  onStage?: (stage: string) => void,
): Promise<AiResearchPayload> {
  const data = await submitAsk(query, context, onStage);
  return toResearchPayload(data, query);
}
