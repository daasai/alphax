"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { buildPlan } from "@/lib/askEngine";
import { useAppStore } from "@/lib/store";

function PlanInner() {
  const params = useSearchParams();
  const router = useRouter();
  const draftQ = useAppStore((s) => s.draftPlanQuestion);
  const q = params.get("q") || draftQ || "开始一项新研究";
  const create = useAppStore((s) => s.createWorkspaceFromPlan);
  const confirmExisting = useAppStore((s) => s.confirmWorkspacePlan);
  const draftWs = useAppStore((s) =>
    s.workspaces.find((w) => w.status === "草稿" && w.originalQuestion.includes(q.slice(0, 12)))
  );

  const base = useMemo(() => draftWs?.plan ?? buildPlan(q), [q, draftWs]);
  const [understanding, setUnderstanding] = useState(base.understanding);
  const [objects, setObjects] = useState(base.objects);
  const [premises, setPremises] = useState(base.premisesToVerify);
  const [sourceScope, setSourceScope] = useState(base.sourceScope);
  const [gaps, setGaps] = useState(base.gaps);
  const [strategy, setStrategy] = useState(base.strategyLens);
  const [artifacts] = useState(base.artifacts);
  const needsForce = objects.includes("歧义") || gaps.includes("权限");
  const [expanded, setExpanded] = useState(needsForce);

  const start = () => {
    const plan = {
      understanding,
      objects,
      premisesToVerify: premises,
      sourceScope,
      gaps,
      artifacts,
      strategyLens: strategy,
    };
    if (draftWs) {
      confirmExisting(draftWs.id);
      router.push(`/workspace/${draftWs.id}`);
      return;
    }
    const id = create(q, plan);
    router.push(`/workspace/${id}`);
  };

  return (
    <AppShell hideAsk>
      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">
        深度研究
      </div>
      <h1 className="mt-1 text-2xl font-semibold tracking-normal">简版研究理解</h1>
      <p className="mt-1 text-sm text-on-surface-variant">
        默认直接开始；仅在对象歧义或来源权限缺失时强制确认。
      </p>

      <div className="mt-5 rounded-2xl border border-outline-variant bg-surface-container-lowest p-4">
        <div className="text-[11px] font-bold uppercase text-on-surface-variant">原始意图</div>
        <p className="mt-1 text-sm">{q}</p>
        <p className="mt-4 text-sm leading-relaxed">
          <span className="font-semibold">将研究：</span>
          {objects} · 近 12 个月 · {sourceScope.split("；")[0]} · 待验证 {premises.length} 条前提 · 预期组件{" "}
          {artifacts.length} 个
        </p>
        <p className="mt-2 text-xs text-on-surface-variant">{understanding}</p>
        {gaps && <p className="mt-2 text-xs text-j-warn">已知缺口：{gaps}</p>}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={start}
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-on-primary"
        >
          按此理解开始研究
        </button>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="rounded-full border border-outline-variant px-5 py-2.5 text-sm font-semibold"
        >
          {expanded ? "收起编辑" : "展开编辑完整计划"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-full px-5 py-2.5 text-sm font-semibold text-on-surface-variant"
        >
          返回
        </button>
      </div>

      {expanded && (
        <div className="mt-6 space-y-4 border-t border-outline-variant/60 pt-5">
          <Field label="AI 理解">
            <textarea
              value={understanding}
              onChange={(e) => setUnderstanding(e.target.value)}
              rows={2}
              className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </Field>
          <Field label="研究对象">
            <input
              value={objects}
              onChange={(e) => setObjects(e.target.value)}
              className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </Field>
          <Field label="待验证前提">
            <div className="space-y-2">
              {premises.map((p, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    value={p}
                    onChange={(e) => {
                      const next = [...premises];
                      next[i] = e.target.value;
                      setPremises(next);
                    }}
                    className="flex-1 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setPremises(premises.filter((_, j) => j !== i))}
                    className="rounded-lg px-2 text-xs text-on-surface-variant"
                  >
                    删除
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setPremises([...premises, "新前提"])}
                className="text-xs font-semibold text-primary"
              >
                + 添加前提
              </button>
            </div>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="范围与来源">
              <textarea
                value={sourceScope}
                onChange={(e) => setSourceScope(e.target.value)}
                rows={2}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm outline-none focus:border-primary"
              />
            </Field>
            <Field label="已知缺口">
              <textarea
                value={gaps}
                onChange={(e) => setGaps(e.target.value)}
                rows={2}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm outline-none focus:border-primary"
              />
            </Field>
          </div>
          <Field label="研究方法">
            <div className="flex flex-wrap gap-2">
              {[base.strategyLens, "本次不使用研究方法", "新建「高股息纪律」草稿"].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStrategy(s)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    strategy === s ? "bg-primary text-on-primary" : "bg-surface-container-low"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </Field>
          <Field label="预期组件（反方与未知项锁定）">
            <div className="flex flex-wrap gap-2">
              {artifacts.map((a) => (
                <span
                  key={a}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    a.includes("反方") || a.includes("未知")
                      ? "bg-j-warn-bg text-j-warn"
                      : "bg-primary-fixed text-primary"
                  }`}
                >
                  {a}
                  {(a.includes("反方") || a.includes("未知")) && " · 必含"}
                </span>
              ))}
            </div>
          </Field>
        </div>
      )}
    </AppShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 text-[11px] font-bold uppercase text-on-surface-variant">{label}</div>
      {children}
    </div>
  );
}

export default function PlanPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-on-surface-variant">加载计划…</div>}>
      <PlanInner />
    </Suspense>
  );
}
