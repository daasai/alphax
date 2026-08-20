import { composeEtfAnswer } from "@/lib/agent/composeAnswer";
import type { ControlReceipt, RunEnvelope, RuntimeEvent, RuntimeHandle, RuntimeInput } from "@/lib/runtime/contracts";

export interface AgentRuntime {
  submit(envelope: RunEnvelope, input: RuntimeInput): Promise<RuntimeHandle>;
  events(handle: RuntimeHandle, afterSequence?: number): AsyncIterable<RuntimeEvent>;
  cancel(handle: RuntimeHandle, reason: string): Promise<ControlReceipt>;
  recover(runId: string): Promise<RuntimeHandle>;
}

/** C2 Fixture 运行时：保留 Managed Pi 的窄接口，不在 Web 进程内启动 Agent loop。 */
export class LocalDeterministicRuntime {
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
