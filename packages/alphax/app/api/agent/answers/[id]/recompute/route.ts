import { auth } from "@/lib/auth";
import { composeEtfAnswer, parseEtfRequest } from "@/lib/agent/composeAnswer";
import { persistAgentArtifact, readArtifactForUser } from "@/lib/prismaV3";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ code: "PERMISSION_DENIED", message: "需要登录" }, { status: 401 });
  const { id } = await params;
  try {
    const source = await readArtifactForUser(session.user.id, id);
    if (!source) return Response.json({ code: "PERMISSION_DENIED", message: "找不到属于当前用户的答案" }, { status: 404 });
    const context = parseEtfRequest(await request.json());
    const answer = composeEtfAnswer(context, `artifact-${crypto.randomUUID()}`);
    await persistAgentArtifact(session.user.id, answer, source.id);
    return Response.json(answer, { headers: { "cache-control": "no-store", "x-supersedes-artifact": id } });
  } catch {
    return Response.json({ code: "RESULT_FAILED", message: "重算参数不完整" }, { status: 400 });
  }
}
