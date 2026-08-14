"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { EvidenceStatusBadge, ReviewBadge } from "@/components/ui/Badges";
import { EvidenceStackBar, MiniChart } from "@/components/ui/MiniChart";
import { METRIC_SERIES } from "@/lib/mockData";
import { useAppStore } from "@/lib/store";
import type { ReviewDispositionKind, ReviewPriority } from "@/lib/types";

const FILTERS: { id: "all" | ReviewPriority; label: string }[] = [
  { id: "all", label: "待复核" },
  { id: "urgent", label: "需立即复核" },
  { id: "new", label: "有新证据" },
  { id: "data", label: "等待数据" },
  { id: "done", label: "已处理" },
];

const DISPOSITIONS: { id: ReviewDispositionKind; hint: string }[] = [
  { id: "保持原判断", hint: "确认当前判断版本" },
  { id: "调整判断", hint: "保存建议为新版本" },
  { id: "启动深度研究", hint: "进入我的研究继续" },
  { id: "等待数据", hint: "关键来源尚未就绪" },
  { id: "关闭并说明无关/重复", hint: "记录噪声原因" },
];

function AlertsInner() {
  const params = useSearchParams();
  const reviews = useAppStore((s) => s.reviews);
  const dispose = useAppStore((s) => s.disposeReview);
  const workspaces = useAppStore((s) => s.workspaces);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [manualId, setManualId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [picked, setPicked] = useState<ReviewDispositionKind>(DISPOSITIONS[0].id);
  const [draftById, setDraftById] = useState<Record<string, string>>({});
  const [showEvidence, setShowEvidence] = useState(false);

  const list = useMemo(() => {
    return reviews.filter((r) => {
      if (filter === "all") return !r.processed;
      if (filter === "done") return !!r.processed;
      if (filter === "data") return !r.processed && (r.priority === "data" || r.reviewWorkflowStatus === "等待数据");
      return !r.processed && r.priority === filter;
    });
  }, [reviews, filter]);

  const paramId = params.get("id");
  const activeId = manualId ?? paramId ?? list[0]?.id ?? null;
  const active = reviews.find((r) => r.id === activeId) ?? list[0];
  const ws = active ? workspaces.find((w) => w.id === active.workspaceId) : undefined;
  const metric = active?.metricSeriesId ? METRIC_SERIES[active.metricSeriesId] : undefined;
  const draftJudgment = active
    ? (draftById[active.id] ?? active.suggestedJudgment)
    : "";

  const evidenceCounts = useMemo(() => {
    if (!ws || !active) return { support: 0, weaken: 0, conflict: 0, unknown: 0 };
    const related = ws.evidence.filter((e) => e.premiseId === active.relatedPremiseId);
    return {
      support: related.filter((e) => e.impact === "支持").length,
      weaken: related.filter((e) => e.impact === "削弱").length,
      conflict: related.filter((e) => e.impact === "冲突").length,
      unknown: related.filter((e) => e.impact === "无法判断").length,
    };
  }, [ws, active]);

  return (
    <AppShell>
      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">提醒</div>
      <h1 className="mt-1 text-2xl font-semibold tracking-normal">变化复核</h1>
      <p className="mt-1 text-sm text-on-surface-variant">
        只显示命中组合、关注对象、已确认前提或运行中关注条件的变化。
      </p>

      <div className="mt-4 flex flex-wrap gap-1">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              filter === f.id ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface-variant"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest p-6 text-center">
          <p className="text-sm text-on-surface-variant">当前队列为空。</p>
          <Link href="/home" className="mt-3 inline-block text-sm font-semibold text-primary">
            返回判断雷达
          </Link>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-5">
          <div className="space-y-2 lg:col-span-2">
            {list.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setManualId(r.id);
                  setReason("");
                }}
                className={`w-full rounded-xl border p-3 text-left transition-colors ${
                  active?.id === r.id
                    ? "border-primary bg-primary-fixed/40"
                    : "border-outline-variant bg-surface-container-lowest hover:border-primary/30"
                }`}
              >
                <ReviewBadge priority={r.priority} label={r.priorityLabel} />
                <div className="mt-1.5 text-sm font-semibold">{r.title}</div>
                <div className="mt-1 text-[11px] text-on-surface-variant">{r.relatedObject}</div>
              </button>
            ))}
          </div>

          {active && (
            <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-4 lg:col-span-3">
              <div>
                <ReviewBadge priority={active.priority} label={active.priorityLabel} />
                <h2 className="mt-2 text-lg font-semibold tracking-normal">{active.title}</h2>
                <p className="mt-1 text-xs text-on-surface-variant">
                  为何出现：{active.relatedObject} · 关注条件「{active.relatedRule}」
                </p>
              </div>

              <section className="rounded-xl bg-surface-container-low/70 p-3">
                <div className="text-[11px] font-bold uppercase text-on-surface-variant">1. 发生了什么</div>
                {metric ? (
                  <div className="mt-2">
                    <MiniChart series={metric} />
                  </div>
                ) : (
                  <p className="mt-2 text-sm">{active.whatHappened}</p>
                )}
                <p className="mt-2 text-[11px] text-outline">
                  {active.occurredAt} · {active.source}
                </p>
              </section>

              <section className="rounded-xl bg-surface-container-low/70 p-3">
                <div className="text-[11px] font-bold uppercase text-on-surface-variant">2. 影响什么</div>
                <p className="mt-2 text-sm font-medium">「{active.relatedPremise}」</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-on-surface-variant">证据状态</span>
                  <EvidenceStatusBadge status={active.oldEvidenceStatus} />
                  <span className="text-on-surface-variant">→</span>
                  <EvidenceStatusBadge status={active.suggestedEvidenceStatus} />
                  <span className="text-xs text-on-surface-variant">· 复核状态：待复核</span>
                </div>
              </section>

              <section className="rounded-xl bg-surface-container-low/70 p-3">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] font-bold uppercase text-on-surface-variant">3. 证据够不够</div>
                  <button
                    type="button"
                    onClick={() => setShowEvidence((v) => !v)}
                    className="text-xs font-semibold text-primary"
                  >
                    {showEvidence ? "收起抽屉" : "证据与来源抽屉"}
                  </button>
                </div>
                <div className="mt-3">
                  <EvidenceStackBar counts={evidenceCounts} />
                </div>
                <p className="mt-2 text-xs text-on-surface-variant">缺口：{active.gap}</p>
                {showEvidence && ws && (
                  <ul className="mt-3 space-y-2 border-t border-outline-variant/50 pt-3">
                    {ws.evidence
                      .filter((e) => e.premiseId === active.relatedPremiseId)
                      .map((e) => (
                        <li key={e.id} className="rounded-lg bg-surface-container-lowest px-3 py-2 text-xs">
                          <div className="font-semibold">{e.title}</div>
                          <div className="mt-0.5 text-on-surface-variant">
                            {e.materialRole} · 影响 {e.impact} · {e.verification}
                          </div>
                          <div className="mt-0.5 text-outline">
                            {e.source} · {e.occurredAt}
                          </div>
                        </li>
                      ))}
                  </ul>
                )}
              </section>

              <section className="rounded-xl border border-primary/20 bg-primary-fixed/30 p-3">
                <div className="text-[11px] font-bold uppercase text-primary">4. 判断如何变化</div>
                <div className="mt-2">
                  <div className="text-xs text-on-surface-variant">
                    判断 v{ws?.judgmentHistory[0]?.version ?? 3}
                  </div>
                  <p className="mt-1 text-sm">「{active.originalJudgment}」</p>
                </div>
                <div className="my-2 text-center text-xs font-bold text-j-warn">
                  ↓ 新证据：{active.title.slice(0, 28)}…
                </div>
                <label className="block text-xs font-semibold text-on-surface-variant">建议草稿（可编辑）</label>
                <textarea
                  value={draftJudgment}
                  onChange={(e) =>
                    setDraftById((prev) => ({ ...prev, [active.id]: e.target.value }))
                  }
                  rows={3}
                  className="mt-1 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </section>

              {!active.processed ? (
                <div className="border-t border-outline-variant/60 pt-3">
                  <div className="text-xs font-bold uppercase text-on-surface-variant">研究处置</div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {DISPOSITIONS.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setPicked(d.id)}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          picked === d.id ? "bg-primary text-on-primary" : "bg-surface-container-low"
                        }`}
                        title={d.hint}
                      >
                        {d.id}
                      </button>
                    ))}
                  </div>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={2}
                    placeholder="记录处置理由（将写入我的记录）"
                    className="mt-3 w-full rounded-lg border border-outline-variant bg-cd-page px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={!reason.trim()}
                      onClick={() => {
                        dispose(active.id, picked, reason.trim(), draftJudgment);
                        setReason("");
                      }}
                      className="rounded-full bg-primary px-4 py-2 text-xs font-bold text-on-primary disabled:opacity-40"
                    >
                      提交处置
                    </button>
                    <Link
                      href={`/workspace/${active.workspaceId}`}
                      className="rounded-full border border-outline-variant px-4 py-2 text-xs font-semibold"
                    >
                      打开我的研究
                    </Link>
                  </div>
                </div>
              ) : (
                <p className="rounded-lg bg-primary-fixed/50 px-3 py-2 text-sm">
                  已处理：{active.disposition}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}

export default function AlertsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-on-surface-variant">加载提醒…</div>}>
      <AlertsInner />
    </Suspense>
  );
}
