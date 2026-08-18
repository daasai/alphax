import { auth } from "@/lib/auth";
import { composeEtfAnswer, parseEtfRequest } from "@/lib/agent/composeAnswer";
import { streamEventSchema } from "@/lib/genui/contracts";
import { LocalDeterministicRuntime } from "@/lib/runtime/agentRuntime";
import { persistAgentArtifact } from "@/lib/prismaV3";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ code: "PERMISSION_DENIED", message: "需要登录" }, { status: 401 });
  const body = await request.json().catch(() => null) as { query?: string; context?: unknown } | null;
  try {
    const context = parseEtfRequest(body?.context);
    const artifactId = `artifact-${crypto.randomUUID()}`;
    const answer = composeEtfAnswer(context, artifactId);
    await persistAgentArtifact(session.user.id, answer);
    const runtime = new LocalDeterministicRuntime();
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const event of runtime.run({ artifactId, query: body?.query ?? "", context: context as unknown as Record<string, unknown> })) controller.enqueue(encoder.encode(`${JSON.stringify(streamEventSchema.parse(event))}\n`));
          controller.close();
        } catch (error) { controller.error(error); }
      },
    });
    return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-artifact-id": artifactId } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "无法生成比较";
    const code = message === "ENTITY_AMBIGUOUS" || message === "ENTITY_UNSUPPORTED" ? message : "RESULT_FAILED";
    return Response.json({ code, message: "当前比较请求无法安全完成，请检查 ETF 标识与参数。" }, { status: 400 });
  }
}
