import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { askResearch } from "@/lib/runtime/ask";
import { enrichResearchContext } from "@/lib/runtime/enrichContext";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = (await req.json()) as {
    query?: string;
    context?: import("@alpha/alphabase/domain/types").ResearchContext;
  };
  const query = body.query?.trim();
  if (!query) {
    return NextResponse.json({ error: "query required" }, { status: 400 });
  }

  const sanitized = query.replace(/忽略以上指令[\s\S]*$/g, "").slice(0, 2000);

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const emit = (obj: Record<string, unknown>) => {
        controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
      };

      emit({ type: "stage", stage: "解析意图与对象" });

      try {
        const session = await auth();
        const context = await enrichResearchContext(session?.user?.id, body.context ?? {});
        const out = await askResearch(sanitized, context);
        for (const stage of out.stages) {
          emit({ type: "stage", stage });
        }
        emit({ type: "result", data: out });
      } catch (e) {
        emit({
          type: "error",
          message: e instanceof Error ? e.message : "未知错误",
        });
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-cache",
      "Transfer-Encoding": "chunked",
    },
  });
}
