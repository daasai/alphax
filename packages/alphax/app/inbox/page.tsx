import { auth } from "@/lib/auth";
import { listPersistedInbox } from "@/lib/prismaV3";
import Link from "next/link";

export default async function InboxPage() {
  const session = await auth();
  const items = session?.user?.id ? await listPersistedInbox(session.user.id) : [];
  return <div className="h-full overflow-y-auto bg-surface px-5 py-8 sm:px-8 lg:px-12"><div className="mx-auto max-w-4xl"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Alpha Inbox</p><h1 className="mt-3 font-display text-3xl text-on-surface">需要你处理的变化</h1><p className="mt-2 text-sm text-on-surface-variant">同一数据事件跨工作台聚合为一条事项；普通刷新只保留在活动记录。</p><div className="mt-8 space-y-3">{items.length ? items.map((item) => <article key={item.id} className="rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-5"><div className="flex items-start justify-between"><h2 className="font-semibold text-on-surface">{item.title}</h2><span className="rounded-full bg-amber-100 px-2 py-1 text-xs text-amber-800">{item.severity}</span></div><p className="mt-2 text-sm text-on-surface-variant">{item.summary}</p><p className="mt-4 text-xs text-on-surface-variant">{item.impacts.length} 个工作台影响 · 事件 {item.sourceEventId}</p><Link href={`/inbox/${item.id}`} className="mt-4 inline-flex rounded-lg border border-outline-variant px-3 py-2 text-xs font-semibold text-primary">查看影响与证据</Link></article>) : <div className="rounded-2xl border border-dashed border-outline-variant p-8 text-sm text-on-surface-variant">当前没有需要处理的事项。完成一次工作台更新后，重要变化会出现在这里。</div>}</div></div></div>;
}
