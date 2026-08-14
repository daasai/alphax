"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/AppShell";
import { InvestmentsNav } from "@/components/investments/InvestmentsNav";
import { ReviewBadge, WorkspaceBadge } from "@/components/ui/Badges";
import { PORTFOLIO, WATCHLIST } from "@/lib/mockData";
import { useAppStore } from "@/lib/store";

export default function InvestmentsOverviewPage() {
  const workspaces = useAppStore((s) => s.workspaces);
  const allReviews = useAppStore((s) => s.reviews);
  const reviews = allReviews.filter((r) => !r.processed);

  return (
    <AppShell>
      <InvestmentsNav />
      <h1 className="text-2xl font-semibold tracking-normal">我的投资</h1>
      <p className="mt-1 text-sm text-on-surface-variant">
        先看已持有与关注什么，再进入研究与判断。不提供交易入口。
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <Stat label="组合持仓" value={`${PORTFOLIO.length}`} sub="手工维护" />
        <Stat label="关注对象" value={`${WATCHLIST.length}`} sub="公司 / 主题 / 比较" />
        <Stat label="待复核" value={`${reviews.length}`} sub="命中前提或规则" />
      </div>

      <section className="mt-6">
        <h2 className="text-xs font-bold uppercase text-on-surface-variant">重要变化</h2>
        <div className="mt-2 space-y-2">
          {reviews.slice(0, 3).map((r) => (
            <Link
              key={r.id}
              href="/alerts"
              className="flex items-start gap-2 rounded-xl border border-outline-variant bg-surface-container-lowest p-3 hover:border-primary/40"
            >
              <ReviewBadge priority={r.priority} label={r.priorityLabel} />
              <div>
                <div className="text-sm font-semibold">{r.title}</div>
                <div className="text-xs text-on-surface-variant">{r.relatedObject}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="text-xs font-bold uppercase text-on-surface-variant">进行中的研究</h2>
        <div className="mt-2 space-y-2">
          {workspaces
            .filter((w) => w.status === "进行中" || w.status === "待复核" || w.status === "监控中")
            .slice(0, 4)
            .map((w) => (
              <Link
                key={w.id}
                href={`/workspace/${w.id}`}
                className="block rounded-xl border border-outline-variant bg-surface-container-lowest p-3 hover:border-primary/40"
              >
                <div className="flex items-center gap-2">
                  <WorkspaceBadge status={w.status} />
                  <span className="text-sm font-semibold">{w.title}</span>
                </div>
              </Link>
            ))}
        </div>
      </section>
    </AppShell>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
      <div className="text-xs text-on-surface-variant">{label}</div>
      <div className="mt-1 text-2xl font-semibold tracking-normal tabular-nums">{value}</div>
      <div className="mt-0.5 text-[11px] text-outline">{sub}</div>
    </div>
  );
}
