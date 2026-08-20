import type { AgentRuntime } from "@/lib/runtime/agentRuntime";
import { stableHash, type ControlReceipt, type RunEnvelope, type RuntimeEvent, type RuntimeHandle, type RuntimeInput } from "@/lib/runtime/contracts";

export type PiWorkerSubmitRequest = {
  protocol: "alpha-pi-worker/v1";
  envelope: RunEnvelope;
  input: RuntimeInput;
  attestation: string;
};

export interface PiWorkerTransport {
  submit(request: PiWorkerSubmitRequest): Promise<{ sessionId: string }>;
  events(runId: string, afterSequence: number): AsyncIterable<RuntimeEvent>;
  cancel(runId: string, reason: string): Promise<ControlReceipt>;
  recover(runId: string): Promise<{ sessionId: string; profileRef: string }>;
}

export type ManagedPiAdapterOptions = {
  transport: PiWorkerTransport;
  attestationSecret: string;
  now?: () => Date;
};

/**
 * AlphaX 控制面到独立 Pi Worker 的最小适配器。
 *
 * 本模块不创建 Pi Agent、不继承 Web 进程环境，也不持有 AlphaBase/数据库能力；
 * Worker transport 必须在独立进程与 OS sandbox 中实现 one-run-per-process。
 */
export class ManagedPiAdapter implements AgentRuntime {
  private readonly handles = new Map<string, RuntimeHandle>();
  private readonly transport: PiWorkerTransport;
  private readonly attestationSecret: string;
  private readonly now: () => Date;

  constructor(options: ManagedPiAdapterOptions) {
    if (options.attestationSecret.length < 16) throw new Error("PI_ATTESTATION_SECRET_TOO_SHORT");
    this.transport = options.transport;
    this.attestationSecret = options.attestationSecret;
    this.now = options.now ?? (() => new Date());
  }

  async submit(envelope: RunEnvelope, input: RuntimeInput): Promise<RuntimeHandle> {
    this.assertEnvelope(envelope, input);
    if (this.handles.has(envelope.runId)) throw new Error("PI_RUN_ALREADY_SUBMITTED");
    const attestation = stableHash({
      secret: this.attestationSecret,
      runId: envelope.runId,
      userScopeHash: envelope.userScopeHash,
      profileRef: envelope.profileRef,
      modelPolicyRef: envelope.modelPolicyRef,
      toolGrants: envelope.toolGrants,
      budget: envelope.budget,
      expiresAt: envelope.expiresAt,
    });
    const response = await this.transport.submit({ protocol: "alpha-pi-worker/v1", envelope, input, attestation });
    if (!response.sessionId || response.sessionId.includes("\n")) throw new Error("PI_WORKER_SESSION_INVALID");
    const handle: RuntimeHandle = {
      runId: envelope.runId,
      runtimeKind: "managed-pi",
      sessionId: response.sessionId,
      profileRef: envelope.profileRef,
    };
    this.handles.set(envelope.runId, handle);
    return handle;
  }

  async *events(handle: RuntimeHandle, afterSequence = -1): AsyncIterable<RuntimeEvent> {
    this.assertOwnedHandle(handle);
    let expected = afterSequence + 1;
    for await (const event of this.transport.events(handle.runId, afterSequence)) {
      if (event.runId !== handle.runId) throw new Error("PI_EVENT_CROSS_RUN");
      if (event.sequence !== expected) throw new Error("PI_EVENT_SEQUENCE_INVALID");
      if (event.payloadHash !== stableHash(event.payload)) throw new Error("PI_EVENT_PAYLOAD_TAMPERED");
      expected += 1;
      yield event;
    }
  }

  async cancel(handle: RuntimeHandle, reason: string): Promise<ControlReceipt> {
    this.assertOwnedHandle(handle);
    if (!reason.trim()) throw new Error("PI_CANCEL_REASON_REQUIRED");
    const receipt = await this.transport.cancel(handle.runId, reason);
    if (receipt.runId !== handle.runId) throw new Error("PI_CANCEL_CROSS_RUN");
    return receipt;
  }

  async recover(runId: string): Promise<RuntimeHandle> {
    const existing = this.handles.get(runId);
    if (existing) return existing;
    const recovered = await this.transport.recover(runId);
    const handle: RuntimeHandle = {
      runId,
      runtimeKind: "managed-pi",
      sessionId: recovered.sessionId,
      profileRef: recovered.profileRef,
    };
    this.handles.set(runId, handle);
    return handle;
  }

  private assertEnvelope(envelope: RunEnvelope, input: RuntimeInput) {
    if (envelope.schemaVersion !== "alpha-runtime/v1") throw new Error("PI_ENVELOPE_VERSION_UNSUPPORTED");
    if (new Date(envelope.expiresAt).getTime() <= this.now().getTime()) throw new Error("RUN_ENVELOPE_EXPIRED");
    if (envelope.runId.includes("\n") || input.query.length === 0) throw new Error("PI_RUN_INPUT_INVALID");
    if (envelope.toolGrants.some((grant) => grant.maxCalls > envelope.budget.maxToolCalls || grant.maxCost > envelope.budget.maxCost)) {
      throw new Error("PI_TOOL_GRANT_EXCEEDS_BUDGET");
    }
  }

  private assertOwnedHandle(handle: RuntimeHandle) {
    const owned = this.handles.get(handle.runId);
    if (!owned || owned.sessionId !== handle.sessionId || handle.runtimeKind !== "managed-pi") throw new Error("PI_HANDLE_NOT_OWNED");
  }
}
