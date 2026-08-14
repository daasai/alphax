"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/AppShell";
import { InvestmentsNav } from "@/components/investments/InvestmentsNav";
import { WorkspaceBadge } from "@/components/ui/Badges";
import { useAppStore } from "@/lib/store";

export default function ResearchListPage() {
  const workspaces = useAppStore((s) => s.workspaces);

  return (
    <AppShell>
      <InvestmentsNav />
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-normal">我的研究</h1>
          <p className="mt-1 text-sm text-on-surface-variant">工作区是进入后的持续研究容器。</p>
        </div>
        <Link
          href="/plan?q=%E5%BC%80%E5%A7%8B%E4%B8%80%E9%A1%B9%E6%96%B0%E7%A0%94%E7%A9%B6"
          className="rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-on-primary"
        >
          新建研究
        </Link>
      </div>
      <div className="mt-4 space-y-2">
        {workspaces.map((w) => (
          <Link
            key={w.id}
            href={`/workspace/${w.id}`}
            className="block rounded-xl border border-outline-variant bg-surface-container-lowest p-3 hover:border-primary/40"
          >
            <div className="flex flex-wrap items-center gap-2">
              <WorkspaceBadge status={w.status} />
              <span className="text-sm font-semibold">{w.title}</span>
            </div>
            <p className="mt-1 text-xs text-on-surface-variant line-clamp-2">{w.oneLiner}</p>
            <div className="mt-1 text-[11px] text-outline">
              {w.theme} · 更新 {w.updatedAt} · 前提 {w.premises.length} · 证据 {w.evidence.length}
            </div>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
