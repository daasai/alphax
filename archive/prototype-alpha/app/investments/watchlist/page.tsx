"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/AppShell";
import { InvestmentsNav } from "@/components/investments/InvestmentsNav";
import { Badge } from "@/components/ui/Badges";
import { WATCHLIST } from "@/lib/mockData";

export default function WatchlistPage() {
  return (
    <AppShell>
      <InvestmentsNav />
      <h1 className="text-xl font-semibold tracking-normal">我的关注</h1>
      <p className="mt-1 text-sm text-on-surface-variant">关注 ≠ 持仓、推荐或交易意图。</p>
      <div className="mt-4 space-y-2">
        {WATCHLIST.map((w) => (
          <div key={w.id} className="rounded-xl border border-outline-variant bg-surface-container-lowest p-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="neutral">{w.kind}</Badge>
              <span className="font-semibold">{w.name}</span>
            </div>
            <p className="mt-1 text-sm text-on-surface-variant">关注原因：{w.reason}</p>
            <p className="mt-1 text-xs text-outline">最近变化：{w.lastChange}</p>
            <div className="mt-2 flex gap-2">
              {w.linkedWorkspaceIds.map((id) => (
                <Link key={id} href={`/workspace/${id}`} className="text-xs font-semibold text-primary">
                  关联研究
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
