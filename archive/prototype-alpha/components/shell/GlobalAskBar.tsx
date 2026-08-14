"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { ListChecks, Send, Settings2, Shapes, Sparkles } from "lucide-react";
import { ObjectDrawer } from "./ObjectDrawer";
import { TaskDrawer } from "./TaskDrawer";
import { MiniChart } from "@/components/ui/MiniChart";
import {
  buildGuideReply,
  buildMonitorDraft,
  buildQuickAnswer,
  classifyIntent,
  getStages,
} from "@/lib/askEngine";
import { METRIC_SERIES } from "@/lib/mockData";
import { useAppStore } from "@/lib/store";
import type { MonitorDraft, QuickAnswer } from "@/lib/types";

export function GlobalAskBar({
  suggestions,
  className = "",
  workspaceId,
  askContext,
}: {
  suggestions?: string[];
  className?: string;
  workspaceId?: string;
  askContext?: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [showTools, setShowTools] = useState(false);
  const [showTasks, setShowTasks] = useState(false);
  const [showObjects, setShowObjects] = useState(false);
  const [showScope, setShowScope] = useState(false);
  const [mode, setMode] = useState<"ask" | "deep">("ask");
  const [guide, setGuide] = useState<ReturnType<typeof buildGuideReply> | null>(null);
  const [quick, setQuick] = useState<QuickAnswer | null>(null);
  const [monitor, setMonitor] = useState<MonitorDraft | null>(null);

  const tokens = useAppStore((s) => s.selectedObjectTokens);
  const toggleToken = useAppStore((s) => s.toggleObjectToken);
  const scope = useAppStore((s) => s.contextScope);
  const setScope = useAppStore((s) => s.setContextScope);
  const setDraft = useAppStore((s) => s.setDraftPlanQuestion);
  const setAsking = useAppStore((s) => s.setAsking);
  const setStages = useAppStore((s) => s.setPendingStages);
  const setToast = useAppStore((s) => s.setLastToast);
  const isAsking = useAppStore((s) => s.isAsking);

  const contextLine = [
    askContext ? `正在追问：${askContext}` : null,
    tokens.length ? tokens.join("、") : "未选择私人对象",
    scope,
    workspaceId ? `当前研究：${workspaceId}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const goDeep = useCallback(
    async (text: string) => {
      setDraft(text);
      const stages = getStages("plan");
      setAsking(true);
      setStages(stages);
      await new Promise((r) => setTimeout(r, stages ? stages.length * 280 + 200 : 400));
      setStages(null);
      setAsking(false);
      router.push(`/plan?q=${encodeURIComponent(text)}`);
    },
    [setDraft, setAsking, setStages, router]
  );

  const submit = useCallback(
    async (raw?: string, forceDeep?: boolean) => {
      const text = (raw ?? value).trim();
      if (!text || isAsking) return;
      setValue("");
      setShowTasks(false);
      setShowObjects(false);
      setGuide(null);
      setQuick(null);
      setMonitor(null);

      if (forceDeep || mode === "deep") {
        await goDeep(text);
        return;
      }

      const intent = classifyIntent(text);
      if (intent === "guide") {
        setGuide(buildGuideReply());
        return;
      }
      if (intent === "review") {
        router.push("/alerts");
        return;
      }
      if (intent === "monitor") {
        setAsking(true);
        setStages(getStages("monitor"));
        await new Promise((r) => setTimeout(r, 600));
        setStages(null);
        setAsking(false);
        setMonitor(buildMonitorDraft(text));
        return;
      }
      if (intent === "quick" || intent === "company" || intent === "compare") {
        setAsking(true);
        setStages(getStages("quick"));
        await new Promise((r) => setTimeout(r, 700));
        setStages(null);
        setAsking(false);
        const answer = buildQuickAnswer(text);
        if (answer) {
          setQuick(answer);
          return;
        }
      }
      if (intent === "plan") {
        await goDeep(text);
        return;
      }
      // generic → try quick then guide
      const answer = buildQuickAnswer(text);
      if (answer) {
        setQuick(answer);
        return;
      }
      setGuide(buildGuideReply());
    },
    [value, isAsking, mode, goDeep, setAsking, setStages, router]
  );

  const metric = quick?.metricSeriesId ? METRIC_SERIES[quick.metricSeriesId] : undefined;

  return (
    <div className={`relative mx-auto w-full max-w-3xl ${className}`}>
      {suggestions && suggestions.length > 0 && !guide && !quick && !monitor && (
        <div className="mb-2 flex flex-wrap justify-center gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => void submit(s)}
              className="rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-xs font-medium text-on-surface-variant hover:border-primary/40 hover:text-primary"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {guide && (
        <div className="mb-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <div className="text-[11px] font-bold uppercase text-on-surface-variant">引导澄清</div>
          <p className="mt-2 text-sm">{guide.clarification}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {guide.followUps.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => void submit(q)}
                className="rounded-full bg-surface-container-low px-3 py-1.5 text-xs hover:bg-primary-fixed hover:text-primary"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {quick && (
        <div className="mb-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <div className="text-[11px] font-bold uppercase text-on-surface-variant">快速核查</div>
          <h3 className="mt-1 text-sm font-semibold">{quick.headline}</h3>
          <div className="mt-2 text-3xl font-semibold tracking-normal">
            {quick.value}
            {quick.unit && <span className="ml-1 text-base font-sans text-on-surface-variant">{quick.unit}</span>}
          </div>
          {metric && (
            <div className="mt-3">
              <MiniChart series={metric} height={80} />
            </div>
          )}
          <p className="mt-2 text-xs text-on-surface-variant">
            口径：{quick.methodology} · 来源：{quick.source} · {quick.occurredAt}
          </p>
          {quick.caveats && <p className="mt-1 text-xs text-j-warn">限制：{quick.caveats}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="rounded-full bg-surface-container-low px-3 py-1.5 text-xs font-semibold">
              查看来源
            </button>
            <button
              type="button"
              onClick={() => setToast("已保存到研究资产（示意）")}
              className="rounded-full bg-surface-container-low px-3 py-1.5 text-xs font-semibold"
            >
              保存到研究
            </button>
            <button
              type="button"
              onClick={() => void goDeep(quick.headline)}
              className="rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-on-primary"
            >
              继续深研
            </button>
            <button type="button" onClick={() => setQuick(null)} className="text-xs text-outline">
              关闭
            </button>
          </div>
        </div>
      )}

      {monitor && (
        <div className="mb-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <div className="text-[11px] font-bold uppercase text-on-surface-variant">关注条件草案</div>
          <p className="mt-1 text-sm italic text-on-surface-variant">「{monitor.rawText}」</p>
          <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
            <div>
              <dt className="font-bold text-on-surface-variant">对象</dt>
              <dd>{monitor.object}</dd>
            </div>
            <div>
              <dt className="font-bold text-on-surface-variant">指标</dt>
              <dd>{monitor.metric}</dd>
            </div>
            <div>
              <dt className="font-bold text-on-surface-variant">阈值</dt>
              <dd>{monitor.threshold}</dd>
            </div>
            <div>
              <dt className="font-bold text-on-surface-variant">来源</dt>
              <dd>{monitor.sourceScope}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="font-bold text-j-warn">不可自动监测</dt>
              <dd>{monitor.unmonitorable}</dd>
            </div>
          </dl>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setToast("关注条件 v1 已确认并开始运行（仅创建待复核）");
                setMonitor(null);
              }}
              className="rounded-full bg-primary px-4 py-2 text-xs font-bold text-on-primary"
            >
              确认并添加关注条件
            </button>
            <button type="button" onClick={() => setMonitor(null)} className="rounded-full px-4 py-2 text-xs font-semibold">
              取消
            </button>
          </div>
        </div>
      )}

      {showTasks && (
        <TaskDrawer
          onSelect={(text, id) => {
            useAppStore.getState().setSelectedTaskId(id);
            void submit(text);
          }}
          onClose={() => setShowTasks(false)}
        />
      )}
      {showObjects && <ObjectDrawer onClose={() => setShowObjects(false)} />}

      <div className="rounded-2xl border border-on-surface/80 bg-surface-container-lowest px-3 py-2">
        {tokens.length > 0 && (
          <div className="mb-1.5 flex flex-wrap gap-1 px-1">
            {tokens.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => toggleToken(t)}
                className="rounded-full bg-primary-fixed px-2 py-0.5 text-[11px] font-semibold text-primary"
              >
                {t} ×
              </button>
            ))}
          </div>
        )}
        <p className="mb-1 px-1 text-[11px] text-on-surface-variant">将研究：{contextLine}</p>
        <div className="flex items-end gap-2">
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void submit();
              }
            }}
            rows={1}
            placeholder="用一句话核查事实，或开始深度研究…"
            className="max-h-28 min-h-[28px] flex-1 resize-none bg-transparent py-1.5 text-sm outline-none placeholder:text-outline"
          />
          <button
            type="button"
            disabled={!value.trim() || isAsking}
            onClick={() => void submit()}
            className="mb-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-2 border-t border-outline-variant/50 pt-1.5">
          <button
            type="button"
            onClick={() => setMode("ask")}
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${mode === "ask" ? "bg-primary text-on-primary" : "text-on-surface-variant"}`}
          >
            直接问
          </button>
          <button
            type="button"
            onClick={() => setMode("deep")}
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${mode === "deep" ? "bg-primary text-on-primary" : "text-on-surface-variant"}`}
          >
            深度研究
          </button>
          <button
            type="button"
            onClick={() => setShowTools((v) => !v)}
            className="text-[11px] font-semibold text-outline"
          >
            {showTools ? "收起工具" : "更多工具"}
          </button>
          {showTools && (
            <div className="flex gap-1">
              <button
                type="button"
                title="研究任务"
                onClick={() => {
                  setShowTasks((v) => !v);
                  setShowObjects(false);
                  setShowScope(false);
                }}
                className={`rounded-lg p-1.5 ${showTasks ? "bg-primary-fixed text-primary" : "text-on-surface-variant hover:bg-surface-container-low"}`}
              >
                <ListChecks className="h-4 w-4" />
              </button>
              <button
                type="button"
                title="研究对象"
                onClick={() => {
                  setShowObjects((v) => !v);
                  setShowTasks(false);
                  setShowScope(false);
                }}
                className={`rounded-lg p-1.5 ${showObjects || tokens.length ? "bg-primary-fixed text-primary" : "text-on-surface-variant hover:bg-surface-container-low"}`}
              >
                <Shapes className="h-4 w-4" />
              </button>
              <button
                type="button"
                title="范围与来源"
                onClick={() => {
                  setShowScope((v) => !v);
                  setShowTasks(false);
                  setShowObjects(false);
                }}
                className={`rounded-lg p-1.5 ${showScope ? "bg-primary-fixed text-primary" : "text-on-surface-variant hover:bg-surface-container-low"}`}
              >
                <Settings2 className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
        {showScope && (
          <div className="mt-2 flex flex-wrap gap-2">
            {[
              "近 12 个月 · 已授权来源 + 公开披露",
              "近 6 个月 · 仅公开披露",
              "本次不使用研究方法",
            ].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setScope(s)}
                className={`rounded-full px-2.5 py-1 text-[11px] ${
                  scope === s ? "bg-primary text-on-primary" : "bg-surface-container-low"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="mt-1.5 text-center text-[10px] text-outline">
        <Sparkles className="mr-1 inline h-3 w-3" />
        输出用于研究与复核，不提供买卖、仓位或自动交易建议
      </p>
    </div>
  );
}
