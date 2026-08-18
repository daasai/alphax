import type { StreamEvent } from "@/lib/genui/contracts";
import { composeEtfAnswer } from "@/lib/agent/composeAnswer";

export interface AgentRuntime {
  run(input: { artifactId: string; query: string; context: Record<string, unknown> }): AsyncIterable<StreamEvent>;
}

/** C2 Fixture 运行时：保留未来 Managed DSH 的窄接口，不引入 DSH。 */
export class LocalDeterministicRuntime implements AgentRuntime {
  async *run(input: { artifactId: string; query: string; context: Record<string, unknown> }) {
    const now = new Date().toISOString();
    let sequence = 0;
    yield { schemaVersion: "v3" as const, artifactId: input.artifactId, sequence: sequence++, occurredAt: now, type: "answer.started" as const };
    yield { schemaVersion: "v3" as const, artifactId: input.artifactId, sequence: sequence++, occurredAt: now, type: "answer.text.delta" as const, delta: "正在使用 AlphaBase Fixture 计算 ETF 比较…" };
    const answer = composeEtfAnswer(input.context as unknown as Parameters<typeof composeEtfAnswer>[0], input.artifactId);
    for (const component of answer.components) yield { schemaVersion: "v3" as const, artifactId: input.artifactId, sequence: sequence++, occurredAt: now, type: "answer.component" as const, component };
    for (const evidence of answer.evidence) yield { schemaVersion: "v3" as const, artifactId: input.artifactId, sequence: sequence++, occurredAt: now, type: "answer.evidence" as const, evidence };
    yield { schemaVersion: "v3" as const, artifactId: input.artifactId, sequence: sequence++, occurredAt: now, type: "answer.completed" as const, answer };
  }
}
