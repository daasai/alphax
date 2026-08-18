import { auth } from "@/lib/auth";
import { listPersistedInbox } from "@/lib/prismaV3";
export async function GET() { const session = await auth(); if (!session?.user?.id) return Response.json({ code: "PERMISSION_DENIED" }, { status: 401 }); return Response.json({ items: await listPersistedInbox(session.user.id) }); }
