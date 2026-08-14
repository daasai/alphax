"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { Badge, EvidenceStatusBadge, ReviewStatusBadge, WorkspaceBadge } from "@/components/ui/Badges";
import { useAppStore } from "@/lib/store";
import type { EvidenceStatus, ReviewStatus } from "@/lib/types";

const EVIDENCE_OPTS: EvidenceStatus[] = ["支持", "削弱", "冲突", "证据不足", "已证伪"];
const REVIEW_OPTS: ReviewStatus[] = ["无需处理", "待复核", "复核中", "等待数据", "已处理", "已关闭"];

export default function WorkspacePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const ws = useAppStore((s) => s.workspaces.find((w) => w.id === id));
  const updateEvidence = useAppStore((s) => s.updateEvidenceStatus);
  const updateReview = useAppStore((s) => s.updateReviewStatus);
  const confirmPlan = useAppStore((s) => s.confirmWorkspacePlan);
  const saveJudgment = useAppStore((s) => s.saveJudgmentVersion);
  const [selectedPremiseId, setSelectedPremiseId] = useState<string | null>(null);
  const [expandedEvidence, setExpandedEvidence] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [showRounds, setShowRounds] = useState(false);
  const [editingJudgment, setEditingJudgment] = useState(false);
  const [judgmentDraft, setJudgmentDraft] = useState("");

  if (!ws) {
    return (
      <AppShell>
        <p className="text-sm">找不到该研究。</p>
        <Link href="/investments/research" className="mt-2 inline-block text-sm text-primary">
          返回我的研究
        </Link>
      </AppShell>
    );
  }

  if (ws.status === "草稿" && ws.plan) {
    return (
      <AppShell>
        <WorkspaceBadge status={ws.status} />
        <h1 className="mt-2 text-2xl font-semibold tracking-normal">{ws.title}</h1>
        <p className="mt-2 text-sm text-on-surface-variant">计划尚未确认，不能写入关注条件或强结论。</p>
        <button
          type="button"
          onClick={() => router.push(`/plan?q=${encodeURIComponent(ws.originalQuestion)}`)}
          className="mt-4 rounded-full bg-primary px-4 py-2 text-sm font-bold text-on-primary"
        >
          去确认研究计划
        </button>
        <button
          type="button"
          onClick={() => confirmPlan(ws.id)}
          className="ml-2 mt-4 rounded-full border border-outline-variant px-4 py-2 text-sm font-semibold"
        >
          直接按草稿启动（演示）
        </button>
      </AppShell>
    );
  }

  const current = ws.judgmentHistory[0];
  const selected = ws.premises.find((p) => p.id === selectedPremiseId);
  const selectedEvidence = selected
    ? ws.evidence.filter((e) => e.premiseId === selected.id)
    : [];
  const mainTimeline = ws.timeline.filter((t) => t.kind === "judgment" || t.kind === "disposition");
  const rounds = ws.timeline.filter((t) => !t.kind || t.kind === "round");

  return (
    <AppShell
      workspaceId={ws.id}
      askContext={selected?.text}
      suggestions={[
        "过去四季度毛利率怎样？",
        "把这次研究中的反方证据补齐",
        "毛利率连续两季下滑时提醒我",
      ]}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold uppercase text-on-surface-variant">我的研究</span>
        <WorkspaceBadge status={ws.status} />
        <span className="text-[11px] text-on-surface-variant">更新 {ws.updatedAt}</span>
        {ws.relatedCodes.map((c) => (
          <Link key={c} href={`/company/${c}`} className="text-[11px] font-semibold text-primary">
            {c}
          </Link>
        ))}
      </div>
      <h1 className="mt-2 text-2xl font-semibold tracking-normal">{ws.title}</h1>

      {/* Judgment version header */}
      <section className="mt-4 rounded-2xl border border-outline-variant bg-surface-container-lowest p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="primary">判断 v{current?.version ?? 1}</Badge>
              <span className="text-[11px] text-outline">{current?.confirmedAt || ws.judgment?.confirmedAt}</span>
            </div>
            <p className="mt-2 text-base leading-relaxed">
              「{current?.text || ws.judgment?.conclusion}」
            </p>
            {ws.status === "待复核" && (
              <p className="mt-2 text-xs font-semibold text-j-warn">
                新证据触发：有前提处于「待复核」— 请更新判断或打开提醒处置
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setJudgmentDraft(current?.text || ws.judgment?.conclusion || "");
              setEditingJudgment(true);
            }}
            className="shrink-0 rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-on-primary"
          >
            更新判断 →
          </button>
        </div>
        {editingJudgment && (
          <div className="mt-3 border-t border-outline-variant/50 pt-3">
            <textarea
              value={judgmentDraft}
              onChange={(e) => setJudgmentDraft(e.target.value)}
              rows={2}
              className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm outline-none focus:border-primary"
            />
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  saveJudgment(ws.id, judgmentDraft.trim());
                  setEditingJudgment(false);
                }}
                className="rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-on-primary"
              >
                保存新版本
              </button>
              <button type="button" onClick={() => setEditingJudgment(false)} className="text-xs text-outline">
                取消
              </button>
            </div>
          </div>
        )}
        {ws.judgmentHistory.length > 1 && (
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            className="mt-2 text-xs font-semibold text-primary"
          >
            {showHistory ? "收起历史版本" : `查看上一版 (v${ws.judgmentHistory[1].version})`}
          </button>
        )}
        {showHistory &&
          ws.judgmentHistory.slice(1).map((j) => (
            <div key={j.version} className="mt-2 rounded-lg bg-surface-container-low px-3 py-2 text-xs">
              <span className="font-bold">v{j.version}</span> · {j.confirmedAt}
              <p className="mt-1 text-on-surface-variant">「{j.text}」</p>
            </div>
          ))}
      </section>

      <div className="mt-5 grid gap-4 lg:grid-cols-5">
        <div className="space-y-3 lg:col-span-3">
          <section className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
            <h2 className="text-xs font-bold uppercase text-on-surface-variant">前提矩阵</h2>
            <div className="mt-3 space-y-2">
              {ws.premises.map((p) => (
                <div
                  key={p.id}
                  className={`rounded-xl border px-3 py-2.5 ${
                    selectedPremiseId === p.id ? "border-primary bg-primary-fixed/30" : "border-outline-variant/60"
                  }`}
                >
                  <button type="button" className="w-full text-left" onClick={() => setSelectedPremiseId(p.id)}>
                    <p className="text-sm font-medium">{p.text}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <EvidenceStatusBadge status={p.evidenceStatus} />
                      <ReviewStatusBadge status={p.reviewStatus} />
                      <span className="text-[11px] text-outline">
                        证据 {p.evidenceCount} · {p.updatedAt}
                      </span>
                    </div>
                  </button>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {EVIDENCE_OPTS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => updateEvidence(ws.id, p.id, s)}
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          p.evidenceStatus === s ? "bg-primary text-on-primary" : "bg-surface-container-low"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {REVIEW_OPTS.slice(0, 4).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => updateReview(ws.id, p.id, s)}
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          p.reviewStatus === s ? "bg-j-warn-bg text-j-warn" : "bg-surface-container-low"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpandedEvidence(expandedEvidence === p.id ? null : p.id)}
                    className="mt-2 text-[11px] font-semibold text-primary"
                  >
                    {expandedEvidence === p.id ? "收起证据" : "展开证据"}
                  </button>
                  {expandedEvidence === p.id && (
                    <ul className="mt-2 space-y-1.5">
                      {ws.evidence
                        .filter((e) => e.premiseId === p.id)
                        .map((e) => (
                          <li key={e.id} className="rounded-lg bg-surface-container-low px-2.5 py-1.5 text-xs">
                            <div className="font-semibold">{e.title}</div>
                            <div className="text-on-surface-variant">
                              {e.materialRole} · 影响 {e.impact} · {e.verification}
                            </div>
                          </li>
                        ))}
                      {!ws.evidence.some((e) => e.premiseId === p.id) && (
                        <li className="text-xs text-on-surface-variant">暂无关联证据</li>
                      )}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
            <h2 className="text-xs font-bold uppercase text-on-surface-variant">判断版本与处置时间线</h2>
            <ul className="mt-3 space-y-2">
              {mainTimeline.map((t, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="w-24 shrink-0 text-xs text-outline">{t.date}</span>
                  <span className="flex-1">{t.event}</span>
                  <span className="text-xs font-semibold text-primary">{t.decision}</span>
                </li>
              ))}
            </ul>
            {rounds.length > 0 && (
              <button
                type="button"
                onClick={() => setShowRounds((v) => !v)}
                className="mt-3 text-xs font-semibold text-outline"
              >
                {showRounds ? "收起研究回合" : `${rounds.length} 次研究回合（折叠）`}
              </button>
            )}
            {showRounds && (
              <ul className="mt-2 space-y-1 text-xs text-on-surface-variant">
                {rounds.map((t, i) => (
                  <li key={i}>
                    {t.date} · {t.event}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:col-span-2">
          <section className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
            <h2 className="text-xs font-bold uppercase text-on-surface-variant">检查器</h2>
            {selected ? (
              <div className="mt-2 space-y-2 text-sm">
                <p className="font-medium">{selected.text}</p>
                <div className="flex flex-wrap gap-1">
                  <EvidenceStatusBadge status={selected.evidenceStatus} />
                  <ReviewStatusBadge status={selected.reviewStatus} />
                </div>
                {selected.falsifyCondition && (
                  <p className="text-xs text-on-surface-variant">证伪条件：{selected.falsifyCondition}</p>
                )}
                <div className="border-t border-outline-variant/50 pt-2">
                  <div className="text-[11px] font-bold text-on-surface-variant">关联证据</div>
                  {selectedEvidence.map((e) => (
                    <div key={e.id} className="mt-1.5 text-xs">
                      <div className="font-semibold">{e.title}</div>
                      <div className="text-outline">
                        {e.source} · {e.verification} · {e.occurredAt}
                      </div>
                      {e.caveat && <div className="text-j-warn">{e.caveat}</div>}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-on-surface-variant">点击左侧前提，查看来源、口径与替代解释。</p>
            )}
          </section>

          <section className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
            <h2 className="text-xs font-bold uppercase text-on-surface-variant">关注条件草案</h2>
            <ul className="mt-2 space-y-2">
              {ws.ruleDrafts.map((r) => (
                <li key={r.id} className="text-sm">
                  <Badge tone={r.status === "运行中" ? "ok" : r.status === "草案" ? "warn" : "neutral"}>
                    {r.status}
                  </Badge>
                  <span className="ml-2">{r.text}</span>
                </li>
              ))}
              {ws.ruleDrafts.length === 0 && (
                <p className="text-xs text-on-surface-variant">尚无关注条件；可从 Ask 编译草案，确认后才运行。</p>
              )}
            </ul>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
