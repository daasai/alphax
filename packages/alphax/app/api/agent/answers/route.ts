import { auth } from "@/lib/auth";
import { parseEtfRequest } from "@/lib/agent/composeAnswer";
import { streamEventSchema } from "@/lib/genui/contracts";
import { answerToStreamEvents, createRunEnvelope, executeRuntimeAnswer, selectedAgentRuntime } from "@/lib/runtime/executeRuntimeAnswer";
import { persistAgentArtifact } from "@/lib/prismaV3";
import { registerRuntimeRun } from "@/lib/runtime/runtimeRegistry";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ code: "PERMISSION_DENIED", message: "需要登录" }, { status: 401 });
  const body = await request.json().catch(() => null) as { query?: string; context?: unknown } | null;
  try {
    const context = parseEtfRequest(body?.context);
    const artifactId = `artifact-${crypto.randomUUID()}`;
    const input = { artifactId, query: body?.query ?? "", context: context as unknown as Record<string, unknown> };
    const runtime = selectedAgentRuntime();
    const result = await executeRuntimeAnswer(runtime, createRunEnvelope(session.user.id, input), input);
    registerRuntimeRun(session.user.id, runtime, result.handle, result.events);
    // 只有 Final Gate 接受后的 Artifact 才进入 AlphaX 权威状态。
    await persistAgentArtifact(session.user.id, result.answer);
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for (const event of answerToStreamEvents(result.answer)) controller.enqueue(encoder.encode(`${JSON.stringify(streamEventSchema.parse(event))}\n`));
          controller.close();
        } catch (error) { controller.error(error); }
      },
    });
    return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-artifact-id": artifactId, "x-runtime-kind": result.handle.runtimeKind, "x-run-id": result.handle.runId } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "无法生成比较";
    const code = message === "ENTITY_AMBIGUOUS" || message === "ENTITY_UNSUPPORTED" ? message : "RESULT_FAILED";
    return Response.json({ code, message: "当前比较请求无法安全完成，请检查 ETF 标识与参数。" }, { status: 400 });
  }
}
