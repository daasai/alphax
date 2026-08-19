import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { readPersistedWorkbench } from "@/lib/prismaV3";
import { WorkbenchView } from "@/components/workbenches/WorkbenchView";

export default async function WorkbenchPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const workbench = session?.user?.id ? await readPersistedWorkbench(session.user.id, (await params).id) : null;
  if (!workbench) notFound();
  return <div className="h-full overflow-y-auto bg-surface px-5 py-8 sm:px-8 lg:px-12"><div className="mx-auto max-w-5xl"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">我的工作台 · v{workbench.version}</p><h1 className="mt-3 font-display text-3xl text-on-surface">{workbench.name}</h1><p className="mt-2 text-sm text-on-surface-variant">{workbench.purpose}</p><WorkbenchView workbench={workbench} /></div></div>;
}
