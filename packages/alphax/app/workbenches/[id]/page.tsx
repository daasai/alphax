import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { readPersistedWorkbench } from "@/lib/prismaV3";

export default async function WorkbenchPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const workbench = session?.user?.id ? await readPersistedWorkbench(session.user.id, (await params).id) : null;
  if (!workbench) notFound();
  return <div className="h-full overflow-y-auto bg-surface px-5 py-8 sm:px-8 lg:px-12"><div className="mx-auto max-w-5xl"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">我的工作台 · v{workbench.version}</p><h1 className="mt-3 font-display text-3xl text-on-surface">{workbench.name}</h1><p className="mt-2 text-sm text-on-surface-variant">{workbench.purpose}</p><div className="mt-8 grid gap-3 md:grid-cols-3">{workbench.components.map((component) => <section key={component.slotKey} className="rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-4"><h2 className="text-sm font-semibold text-on-surface">{component.componentId}</h2><p className="mt-2 text-xs text-on-surface-variant">{component.referenceMode} 引用 · {component.componentVersion}</p></section>)}</div><div className="mt-6 rounded-xl bg-primary-fixed/40 p-4 text-sm text-on-surface-variant">更新策略：{workbench.updatePolicy.frequency === "weekly" ? "每周" : "事件触发"}；通知阈值：{workbench.notificationPolicy.threshold}。结构版本保持稳定，数据刷新不会改写历史。</div></div></div>;
}
