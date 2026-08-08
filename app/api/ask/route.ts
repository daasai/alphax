import { NextResponse } from "next/server";
import { askResearch } from "@/lib/runtime/ask";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = (await req.json()) as {
    query?: string;
    context?: import("@/lib/domain/types").ResearchContext;
  };
  const query = body.query?.trim();
  if (!query) {
    return NextResponse.json({ error: "query required" }, { status: 400 });
  }
  const sanitized = query.replace(/忽略以上指令[\s\S]*$/g, "").slice(0, 2000);
  const out = await askResearch(sanitized, body.context ?? {});
  return NextResponse.json(out);
}
