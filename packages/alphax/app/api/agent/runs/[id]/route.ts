import { auth } from "@/lib/auth";
import { cancelOwnedRuntimeRun, getOwnedRuntimeRun } from "@/lib/runtime/runtimeRegistry";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ code: "PERMISSION_DENIED", message: "需要登录" }, { status: 401 });
  try { return Response.json(getOwnedRuntimeRun(session.user.id, (await context.params).id)); }
  catch { return Response.json({ code: "RUN_NOT_FOUND", message: "运行不存在" }, { status: 404 }); }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ code: "PERMISSION_DENIED", message: "需要登录" }, { status: 401 });
  const body = await request.json().catch(() => null) as { action?: string; reason?: string } | null;
  if (body?.action !== "cancel") return Response.json({ code: "CONTROL_ACTION_UNSUPPORTED", message: "不支持的运行控制动作" }, { status: 400 });
  try { return Response.json(await cancelOwnedRuntimeRun(session.user.id, (await context.params).id, body.reason ?? "user-request")); }
  catch (error) {
    const code = error instanceof Error ? error.message : "RUN_CONTROL_FAILED";
    return Response.json({ code, message: code === "RUN_TERMINAL" ? "运行已结束，不能取消" : "运行不存在" }, { status: code === "RUN_TERMINAL" ? 409 : 404 });
  }
}
