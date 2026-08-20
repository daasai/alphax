import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { composeEtfAnswer } from "@/lib/agent/composeAnswer";
import { createRunEnvelope, executeRuntimeAnswer } from "@/lib/runtime/executeRuntimeAnswer";
import { ManagedPiAdapter } from "@/lib/runtime/managedPiAdapter";
import { ProcessPiWorkerTransport } from "@/lib/runtime/pi/processTransport";

const input = {
  artifactId: "artifact-pi-process",
  query: "比较两只 ETF",
  context: { entities: ["510300.SH", "510880.SH"], period: "1Y", benchmark: "000300.SH" },
};

describe("Managed Pi 独立进程黄金路径", () => {
  it("Pi 只能请求 AlphaX Gateway，Proposal 仍经过 Final Gate", async () => {
    const calls: string[] = [];
    const transport = new ProcessPiWorkerTransport({
      workerEntrypoint: resolve(process.cwd(), "runtime-workers/pi-worker.mjs"),
      nodeExecutable: process.execPath,
      environment: { ALPHA_PI_ATTESTATION_SECRET: "process-golden-secret-004" },
      toolHandler: async (request) => {
        calls.push(request.toolId);
        if (request.toolId !== "compare_etf") throw new Error("TOOL_NOT_GRANTED");
        return {
          content: "ETF 比较计算完成，权威答案由 AlphaX 生成。",
          answer: composeEtfAnswer(input.context as never, input.artifactId),
          evidence: { source: "alphax-fixture", dataCutoff: "2026-08-19" },
        };
      },
    });
    const runtime = new ManagedPiAdapter({
      transport,
      attestationSecret: "process-golden-secret-004",
      now: () => new Date("2026-08-19T00:00:00.000Z"),
    });
    const envelope = createRunEnvelope("user-pi", input, new Date("2026-08-19T00:00:00.000Z"));
    const result = await executeRuntimeAnswer(runtime, envelope, input);
    expect(result.handle.runtimeKind).toBe("managed-pi");
    expect(calls).toEqual(["compare_etf"]);
    expect(result.events.map((event) => event.type)).toEqual([
      "run.started", "plan.updated", "tool.requested", "tool.completed", "proposal.created", "run.completed",
    ]);
    expect(result.gate.status).toBe("accepted");
    expect(result.answer.artifactId).toBe(input.artifactId);
  }, 15_000);

  it("Worker 端拒绝 attestation secret 不匹配", async () => {
    const transport = new ProcessPiWorkerTransport({
      workerEntrypoint: resolve(process.cwd(), "runtime-workers/pi-worker.mjs"),
      nodeExecutable: process.execPath,
      environment: { ALPHA_PI_ATTESTATION_SECRET: "worker-secret-does-not-match" },
      toolHandler: async () => { throw new Error("SHOULD_NOT_EXECUTE"); },
    });
    const runtime = new ManagedPiAdapter({
      transport,
      attestationSecret: "adapter-secret-does-not-match",
      now: () => new Date("2026-08-19T00:00:00.000Z"),
    });
    const envelope = createRunEnvelope("user-pi", input, new Date("2026-08-19T00:00:00.000Z"));
    await expect(runtime.submit(envelope, input)).rejects.toThrow(/PI_WORKER_EXIT:66:ATTESTATION_MISMATCH/);
  }, 15_000);

  it("挂起工具运行可取消并安全回收独立进程", async () => {
    let toolStarted!: () => void;
    const began = new Promise<void>((resolve) => { toolStarted = resolve; });
    const secret = "cancel-process-secret-004";
    const transport = new ProcessPiWorkerTransport({
      workerEntrypoint: resolve(process.cwd(), "runtime-workers/pi-worker.mjs"),
      nodeExecutable: process.execPath,
      environment: { ALPHA_PI_ATTESTATION_SECRET: secret },
      toolHandler: async () => {
        toolStarted();
        await new Promise(() => undefined);
        return { content: "unreachable" };
      },
    });
    const runtime = new ManagedPiAdapter({ transport, attestationSecret: secret, now: () => new Date("2026-08-19T00:00:00.000Z") });
    const envelope = createRunEnvelope("user-cancel", input, new Date("2026-08-19T00:00:00.000Z"));
    const handle = await runtime.submit(envelope, input);
    const drain = (async () => { for await (const _event of runtime.events(handle)) void _event; })();
    await began;
    const receipt = await runtime.cancel(handle, "timeout");
    expect(receipt.status).toBe("cancelled");
    await drain;
  }, 15_000);
});
