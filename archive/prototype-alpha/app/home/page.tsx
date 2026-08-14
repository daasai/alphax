"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/AppShell";
import { ExposureGraph } from "@/components/home/ExposureGraph";
import { EvidenceStatusBadge, ReviewBadge, WorkspaceBadge } from "@/components/ui/Badges";
import { EXPOSURE_GRAPH, NEXT_QUESTIONS, USER_NAME } from "@/lib/mockData";
import { useAppStore } from "@/lib/store";

export default function HomePage() {
  const workspaces = useAppStore((s) => s.workspaces);
  const reviews = useAppStore((s) => s.reviews);
  const pending = reviews.filter((r) => !r.processed);
  const needConfirm = pending.filter((r) => r.priority === "urgent").length;
  const hero = pending.find((r) => r.id === "rv-1") ?? pending[0];
  const continueWs = workspaces.filter((w) => w.status !== "草稿").slice(0, 2);

  return (
    <AppShell suggestions={NEXT_QUESTIONS.slice(0, 3)}>
      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">
        2026 年 8 月 4 日星期二 · 判断雷达
      </div>
      <h1 className="mt-1 text-2xl font-semibold tracking-normal">
        <span className="font-semibold tracking-wide">{USER_NAME}</span>
        ，今天 {pending.length} 条判断发生变化
        {needConfirm > 0 ? `，${needConfirm} 条需要你确认` : ""}
      </h1>

      {/* Layer 1 — Hero */}
      <section className="mt-5">
        {hero ? (
          <div className="relative overflow-hidden rounded-2xl border border-j-warn/30 bg-surface-container-lowest p-5 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.12)]">
            <div className="absolute inset-y-0 left-0 w-1 bg-j-warn" />
            <div className="flex flex-wrap items-center gap-2">
              <ReviewBadge priority={hero.priority} label={hero.priorityLabel} />
              <span className="text-[11px] text-on-surface-variant">{hero.relatedObject}</span>
            </div>
            <h2 className="mt-2 text-xl font-semibold leading-snug tracking-normal">{hero.title}</h2>

            <div className="mt-4 rounded-xl bg-surface-container-low/80 px-4 py-3">
              <div className="text-[11px] font-bold uppercase text-on-surface-variant">原判断</div>
              <p className="mt-1 text-sm leading-relaxed">「{hero.originalJudgment}」</p>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-on-surface-variant">触发证据</span>
              <span className="rounded-full bg-j-warn-bg px-2.5 py-0.5 text-xs font-bold text-j-warn">
                {hero.impact}
              </span>
              <span className="font-medium">{hero.whatHappened.slice(0, 48)}…</span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs text-on-surface-variant">受影响前提</span>
              <EvidenceStatusBadge status={hero.oldEvidenceStatus} />
              <span className="text-on-surface-variant">→</span>
              <EvidenceStatusBadge status={hero.suggestedEvidenceStatus} />
              <span className="text-xs text-on-surface-variant">「{hero.relatedPremise}」</span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href={`/alerts?id=${hero.id}`}
                className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-on-primary"
              >
                开始复核
              </Link>
              <Link
                href={`/workspace/${hero.workspaceId}`}
                className="rounded-full border border-outline-variant px-4 py-2.5 text-sm font-semibold"
              >
                打开我的研究
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-lowest p-6">
            <p className="text-sm text-on-surface-variant">
              未发现命中你的组合、关注对象、已确认前提或运行中关注条件的可用证据变化。覆盖：组合 3 只 ·
              关注 3 项 · 运行中条件 4 条。
            </p>
            <Link href="/investments" className="mt-3 inline-block text-sm font-semibold text-primary">
              查看数据覆盖 →
            </Link>
          </div>
        )}
      </section>

      {/* Layer 2 — Exposure */}
      <section className="mt-5">
        <ExposureGraph graph={EXPOSURE_GRAPH} />
      </section>

      {/* Layer 3 — Continue + next asks */}
      <section className="mt-5 grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <h2 className="text-xs font-bold uppercase tracking-wide text-on-surface-variant">继续研究</h2>
          <div className="mt-2 space-y-2">
            {continueWs.map((w) => (
              <Link
                key={w.id}
                href={`/workspace/${w.id}`}
                className="block rounded-xl border border-outline-variant/80 bg-surface-container-lowest px-3 py-2.5 hover:border-primary/40"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <WorkspaceBadge status={w.status} />
                  <span className="text-sm font-semibold">{w.title}</span>
                </div>
                <p className="mt-1 text-xs text-on-surface-variant line-clamp-1">
                  {w.judgmentHistory[0]?.text || w.judgment?.conclusion || w.oneLiner}
                </p>
              </Link>
            ))}
          </div>
        </div>
        <div className="lg:col-span-2">
          <h2 className="text-xs font-bold uppercase tracking-wide text-on-surface-variant">下一问</h2>
          <div className="mt-2 flex flex-col gap-2">
            {NEXT_QUESTIONS.slice(0, 3).map((q) => (
              <Link
                key={q}
                href={
                  q.includes("是否削弱") || q.includes("验证")
                    ? `/plan?q=${encodeURIComponent(q)}`
                    : `/explore`
                }
                className="rounded-xl border border-outline-variant/80 bg-surface-container-lowest px-3 py-2 text-xs font-medium hover:border-primary/40 hover:text-primary"
              >
                {q}
              </Link>
            ))}
            <p className="text-[11px] text-outline">事实类问题请用底部「直接问」；上方建议芯片会走快速核查。</p>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
