import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { createInterface } from "node:readline";
import type { PiWorkerSubmitRequest, PiWorkerTransport } from "@/lib/runtime/managedPiAdapter";
import type { ControlReceipt, RuntimeEvent } from "@/lib/runtime/contracts";

export type PiToolRequest = { requestId: string; runId: string; toolId: string; arguments: Record<string, unknown> };
export type PiToolResponse = { content: string; answer?: unknown; evidence?: Record<string, unknown> };
export type PiToolHandler = (request: PiToolRequest) => Promise<PiToolResponse>;

type RunState = {
  child: ChildProcessWithoutNullStreams;
  events: RuntimeEvent[];
  waiters: Array<() => void>;
  ended: boolean;
  failure?: Error;
  cancelRequested?: boolean;
  sessionId?: string;
  submitResolve?: (sessionId: string) => void;
  submitReject?: (error: Error) => void;
};

export type ProcessPiWorkerTransportOptions = {
  workerEntrypoint: string;
  toolHandler: PiToolHandler;
  nodeExecutable?: string;
  environment?: Record<string, string>;
  submitTimeoutMs?: number;
};

/** 独立进程 transport；每次 submit 创建一个不继承父进程环境的 Pi Worker。 */
export class ProcessPiWorkerTransport implements PiWorkerTransport {
  private readonly runs = new Map<string, RunState>();
  constructor(private readonly options: ProcessPiWorkerTransportOptions) {}

  async submit(request: PiWorkerSubmitRequest): Promise<{ sessionId: string }> {
    if (this.runs.has(request.envelope.runId)) throw new Error("PI_PROCESS_RUN_EXISTS");
    const child = spawn(this.options.nodeExecutable ?? process.execPath, [this.options.workerEntrypoint], {
      cwd: process.cwd(),
      env: { PATH: process.env.PATH ?? "", NODE_ENV: "production", LANG: "C.UTF-8", NODE_NO_WARNINGS: "1", ...this.options.environment },
      stdio: ["pipe", "pipe", "pipe"],
      detached: true,
    });
    const state: RunState = { child, events: [], waiters: [], ended: false };
    this.runs.set(request.envelope.runId, state);
    this.consume(request.envelope.runId, state);
    const session = new Promise<string>((resolve, reject) => { state.submitResolve = resolve; state.submitReject = reject; });
    this.write(state, { type: "run.submit", request });
    const timeout = setTimeout(() => state.submitReject?.(new Error("PI_WORKER_SUBMIT_TIMEOUT")), this.options.submitTimeoutMs ?? 5_000);
    try { return { sessionId: await session }; } finally { clearTimeout(timeout); }
  }

  async *events(runId: string, afterSequence: number): AsyncIterable<RuntimeEvent> {
    const state = this.requireRun(runId);
    let index = state.events.findIndex((event) => event.sequence > afterSequence);
    if (index < 0) index = state.events.length;
    while (true) {
      while (index < state.events.length) yield state.events[index++];
      if (state.failure) throw state.failure;
      if (state.ended) return;
      await new Promise<void>((resolve) => state.waiters.push(resolve));
    }
  }

  async cancel(runId: string, reason: string): Promise<ControlReceipt> {
    const state = this.requireRun(runId);
    state.cancelRequested = true;
    this.write(state, { type: "run.cancel", runId, reason });
    try { process.kill(-state.child.pid!, "SIGTERM"); } catch {}
    return { runId, status: "cancelled", acceptedAt: new Date().toISOString() };
  }

  async recover(runId: string): Promise<{ sessionId: string; profileRef: string }> {
    const state = this.requireRun(runId);
    if (!state.sessionId) throw new Error("PI_WORKER_NOT_READY");
    return { sessionId: state.sessionId, profileRef: "alpha-readonly@1" };
  }

  private consume(runId: string, state: RunState) {
    const stderr: string[] = [];
    state.child.stderr.on("data", (chunk) => stderr.push(String(chunk)));
    const lines = createInterface({ input: state.child.stdout });
    lines.on("line", (line) => void this.onLine(runId, state, line));
    state.child.once("error", (error) => this.fail(state, error));
    state.child.once("exit", (code, signal) => {
      state.ended = true;
      const terminalEvent = state.events.at(-1)?.type;
      const explicitTerminalFailure = terminalEvent === "run.failed" || terminalEvent === "run.cancelled" || terminalEvent === "run.interrupted";
      if (code !== 0 && code !== 143 && !state.cancelRequested && !explicitTerminalFailure && !state.failure) this.fail(state, new Error(`PI_WORKER_EXIT:${code ?? signal}:${stderr.join("").slice(0, 300)}`));
      this.wake(state);
    });
  }

  private async onLine(runId: string, state: RunState, line: string) {
    let message: Record<string, unknown>;
    try { message = JSON.parse(line) as Record<string, unknown>; } catch { this.fail(state, new Error("PI_WORKER_STDOUT_POLLUTION")); return; }
    if (message.type === "run.accepted") {
      state.sessionId = String(message.sessionId);
      state.submitResolve?.(state.sessionId);
      return;
    }
    if (message.type === "runtime.event") {
      state.events.push(message.event as RuntimeEvent);
      this.wake(state);
      return;
    }
    if (message.type === "tool.request") {
      try {
        const result = await this.options.toolHandler(message.request as PiToolRequest);
        this.write(state, { type: "tool.result", requestId: (message.request as PiToolRequest).requestId, runId, result });
      } catch (error) {
        this.write(state, { type: "tool.result", requestId: (message.request as PiToolRequest).requestId, runId, error: error instanceof Error ? error.message : String(error) });
      }
    }
  }

  private write(state: RunState, message: unknown) { state.child.stdin.write(`${JSON.stringify(message)}\n`); }
  private wake(state: RunState) { for (const resolve of state.waiters.splice(0)) resolve(); }
  private fail(state: RunState, error: Error) { state.failure = error; state.submitReject?.(error); this.wake(state); }
  private requireRun(runId: string) { const state = this.runs.get(runId); if (!state) throw new Error("PI_PROCESS_RUN_NOT_FOUND"); return state; }
}
