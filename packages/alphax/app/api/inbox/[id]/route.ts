import { auth } from "@/lib/auth";
import { readPersistedInbox } from "@/lib/prismaV3";
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) { const session = await auth(); if (!session?.user?.id) return Response.json({ code: "PERMISSION_DENIED" }, { status: 401 }); const item = await readPersistedInbox(session.user.id, (await params).id); return item ? Response.json(item) : Response.json({ code: "NOT_FOUND" }, { status: 404 }); }
