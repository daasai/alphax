import { describe, expect, it } from "vitest";
import { createRunEnvelope } from "@/lib/runtime/executeRuntimeAnswer";
import { ManagedPiAdapter, type PiWorkerSubmitRequest, type PiWorkerTransport } from "@/lib/runtime/managedPiAdapter";
import { runtimeEvent, type ControlReceipt, type RuntimeEvent } from "@/lib/runtime/contracts";

const input = { artifactId: "artifact-pi", query: "研究 510300", context: { entities: ["510300"] } };

class FakeTransport implements PiWorkerTransport {
  submitted?: PiWorkerSubmitRequest;
  stream: RuntimeEvent[] = [];
  async submit(request: PiWorkerSubmitRequest) { this.submitted = request; return { sessionId: `pi-${request.envelope.runId}` }; }
  async *events(runId: string, afterSequence: number) { for (const event of this.stream) if (event.runId === runId && event.sequence > afterSequence) yield event; }
  async cancel(runId: string): Promise<ControlReceipt> { return { runId, status: "cancelled", acceptedAt: "2026-08-19T00:00:00.000Z" }; }
  async recover(runId: string) { return { sessionId: `pi-recovered-${runId}`, profileRef: "alpha-readonly@1" }; }
}

function adapter(transport: FakeTransport) {
  return new ManagedPiAdapter({ transport, attestationSecret: "fixture-secret-at-least-16", now: () => new Date("2026-08-19T00:00:00.000Z") });
}

describe("Managed Pi Adapter", () => {
  it("只向 Worker 发送带 attestation 的 alpha-pi-worker/v1 请求", async () => {
    const transport = new FakeTransport();
    const envelope = createRunEnvelope("user-1", input, new Date("2026-08-19T00:00:00.000Z"));
    const handle = await adapter(transport).submit(envelope, input);
    expect(handle.runtimeKind).toBe("managed-pi");
    expect(transport.submitted?.protocol).toBe("alpha-pi-worker/v1");
    expect(transport.submitted?.attestation).toMatch(/^[a-f0-9]{64}$/);
    expect(JSON.stringify(transport.submitted)).not.toContain("fixture-secret-at-least-16");
  });

  it("拒绝乱序、跨 Run 和 payload 篡改事件", async () => {
    const transport = new FakeTransport();
    const envelope = createRunEnvelope("user-1", input, new Date("2026-08-19T00:00:00.000Z"));
    const runtime = adapter(transport);
    const handle = await runtime.submit(envelope, input);
    transport.stream = [runtimeEvent(envelope.runId, 0, "run.started", { ok: true })];
    const accepted: RuntimeEvent[] = [];
    for await (const event of runtime.events(handle)) accepted.push(event);
    expect(accepted).toHaveLength(1);

    transport.stream = [{ ...runtimeEvent(envelope.runId, 1, "run.completed", {}), sequence: 2 }];
    await expect(async () => { for await (const _event of runtime.events(handle, 0)) void _event; }).rejects.toThrow("PI_EVENT_SEQUENCE_INVALID");

    transport.stream = [{ ...runtimeEvent(envelope.runId, 0, "run.started", { ok: true }), payload: { ok: false } }];
    await expect(async () => { for await (const _event of runtime.events(handle)) void _event; }).rejects.toThrow("PI_EVENT_PAYLOAD_TAMPERED");
  });

  it("拒绝重复提交、越权 Handle 和超预算授权", async () => {
    const transport = new FakeTransport();
    const envelope = createRunEnvelope("user-1", input, new Date("2026-08-19T00:00:00.000Z"));
    const runtime = adapter(transport);
    const handle = await runtime.submit(envelope, input);
    await expect(runtime.submit(envelope, input)).rejects.toThrow("PI_RUN_ALREADY_SUBMITTED");
    await expect(runtime.cancel({ ...handle, sessionId: "forged" }, "stop")).rejects.toThrow("PI_HANDLE_NOT_OWNED");
    const excessive = { ...createRunEnvelope("user-2", input, new Date("2026-08-19T00:00:00.000Z")), budget: { maxToolCalls: 1, maxCost: 0.1 } };
    await expect(runtime.submit(excessive, input)).rejects.toThrow("PI_TOOL_GRANT_EXCEEDS_BUDGET");
  });

  it("取消与恢复始终保持 managed-pi Handle", async () => {
    const transport = new FakeTransport();
    const runtime = adapter(transport);
    const envelope = createRunEnvelope("user-1", input, new Date("2026-08-19T00:00:00.000Z"));
    const handle = await runtime.submit(envelope, input);
    expect((await runtime.cancel(handle, "user requested")).status).toBe("cancelled");
    const recovered = await adapter(new FakeTransport()).recover("run-recover");
    expect(recovered).toMatchObject({ runtimeKind: "managed-pi", sessionId: "pi-recovered-run-recover" });
  });
});
