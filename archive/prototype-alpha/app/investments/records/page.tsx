"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/AppShell";
import { InvestmentsNav } from "@/components/investments/InvestmentsNav";
import { useAppStore } from "@/lib/store";

export default function RecordsPage() {
  const decisions = useAppStore((s) => s.decisions);
  const allReviews = useAppStore((s) => s.reviews);
  const processed = allReviews.filter((r) => r.processed);

  return (
    <AppShell>
      <InvestmentsNav />
      <h1 className="text-xl font-semibold tracking-normal">我的记录</h1>
      <p className="mt-1 text-sm text-on-surface-variant">判断与决策记录 · 与当时证据快照绑定 · 不可静默改写</p>

      <section className="mt-5">
        <h2 className="text-xs font-bold uppercase text-on-surface-variant">决策记录</h2>
        <div className="mt-2 space-y-2">
          {decisions.map((d) => (
            <div key={d.id} className="rounded-xl border border-outline-variant bg-surface-container-lowest p-3">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="text-xs text-outline">{d.date}</span>
                <span className="font-semibold">{d.object}</span>
                <span className="rounded-full bg-primary-fixed px-2 py-0.5 text-[10px] font-bold text-primary">
                  {d.action}
                </span>
              </div>
              <p className="mt-1 text-sm text-on-surface-variant">{d.reason}</p>
              <p className="mt-1 text-[11px] text-outline">工作区：{d.workspaceTitle}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="text-xs font-bold uppercase text-on-surface-variant">已处理提醒</h2>
        {processed.length === 0 ? (
          <p className="mt-2 text-sm text-on-surface-variant">本会话尚无新处置。可在提醒页处理复核项。</p>
        ) : (
          <div className="mt-2 space-y-2">
            {processed.map((r) => (
              <div key={r.id} className="rounded-xl border border-outline-variant bg-surface-container-lowest p-3">
                <div className="text-sm font-semibold">{r.title}</div>
                <div className="mt-1 text-xs text-on-surface-variant">处置：{r.disposition}</div>
                <Link href={`/workspace/${r.workspaceId}`} className="mt-1 inline-block text-xs text-primary">
                  回看工作区
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}
