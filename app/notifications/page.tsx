"use client";

import Link from "next/link";
import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { GlobalAskBar } from "@/components/shell/GlobalAskBar";
import { DEFAULT_MONITOR_DRAFT } from "@/lib/alerts/fixtures";
import type { MonitorConditionDraft } from "@/lib/alerts/types";
import { useAppStore } from "@/lib/store";
import { useAskFollowUp } from "@/lib/useAskFollowUp";

const REVIEW_LABEL: Record<string, string> = {
  pending_review: "待复核",
  waiting_for_data: "等待数据",
  handled: "已处理",
};

const ALERT_CATEGORIES = [
  { id: "price", label: "价格变动" },
  { id: "disclosure", label: "公告披露" },
  { id: "metric", label: "指标预警" },
  { id: "system", label: "系统通知" },
] as const;

const DEFAULT_ENABLED_CATEGORIES = new Set(ALERT_CATEGORIES.map((c) => c.id));

function alertCategory(a: { category?: string }) {
  return a.category ?? "system";
}

export default function NotificationsPage() {
  const [tab, setTab] = useState<"alerts" | "settings">("alerts");
  const [draft, setDraft] = useState<MonitorConditionDraft>({ ...DEFAULT_MONITOR_DRAFT });
  const [showPreview, setShowPreview] = useState(false);
  const [checking, setChecking] = useState(false);
  const [enabledCategories, setEnabledCategories] = useState<Set<string>>(
    () => new Set(DEFAULT_ENABLED_CATEGORIES),
  );

  const alerts = useAppStore((s) => s.alerts) ?? [];
  const monitorConditions = useAppStore((s) => s.monitorConditions);
  const lastAlertCheckAt = useAppStore((s) => s.lastAlertCheckAt);
  const markAlertRead = useAppStore((s) => s.markAlertRead);
  const setAlertReviewStatus = useAppStore((s) => s.setAlertReviewStatus);
  const confirmMonitorCondition = useAppStore((s) => s.confirmMonitorCondition);
  const checkAlerts = useAppStore((s) => s.checkAlerts);
  const { submit: followUp } = useAskFollowUp();

  const unreadCount = alerts.filter((a) => !a.read).length;
  const filteredAlerts = alerts.filter((a) => enabledCategories.has(alertCategory(a)));

  const toggleCategory = (id: string) => {
    setEnabledCategories((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const refresh = async () => {
    setChecking(true);
    try {
      await checkAlerts();
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="custom-scrollbar flex-1 overflow-y-auto px-6 py-6 pb-36 lg:px-10">
        <div className="mx-auto max-w-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-2xl font-bold">通知</h1>
            <button
              type="button"
              onClick={() => void refresh()}
              disabled={checking}
              className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-xs font-semibold text-on-surface-variant hover:border-primary/40 hover:text-primary disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${checking ? "animate-spin" : ""}`} />
              手动刷新检查
            </button>
          </div>
          {lastAlertCheckAt && (
            <p className="mt-1 text-xs text-on-surface-variant">
              上次检查：{new Date(lastAlertCheckAt).toLocaleString("zh-CN")} ·
              仅在启动或手动刷新时检查，无后台监控
            </p>
          )}

          <div className="mt-4 flex gap-4 border-b border-outline-variant/60">
            {(
              [
                ["alerts", unreadCount ? `提醒 (${unreadCount})` : "提醒"],
                ["settings", "设置"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`pb-2 text-sm font-semibold ${
                  tab === id
                    ? "border-b-2 border-primary text-primary"
                    : "text-on-surface-variant"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "alerts" ? (
            filteredAlerts.length === 0 ? (
              <div className="mt-10 text-center">
                <div className="font-display text-xl font-semibold">
                  {alerts.length === 0 ? "暂无提醒" : "当前类别下暂无提醒"}
                </div>
                <p className="mt-2 text-sm text-on-surface-variant">
                  {alerts.length === 0
                    ? "点击「手动刷新检查」以扫描 fixture 事实变化，或提出一个研究问题："
                    : "可在「设置」中调整通知类别筛选。"}
                </p>
                {alerts.length === 0 && (
                  <button
                    type="button"
                    onClick={() => void followUp("通信设备里市盈率低于40的股票")}
                    className="mt-5 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2 text-sm font-medium text-on-surface-variant hover:border-primary/40 hover:text-primary"
                  >
                    通信设备里市盈率低于40的股票
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {filteredAlerts.map((a) => (
                  <div
                    key={a.id}
                    className={`rounded-xl border px-4 py-3 ${
                      a.read
                        ? "border-outline-variant/60 bg-surface-container-lowest opacity-90"
                        : "border-primary/30 bg-surface-container-lowest"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold">{a.title}</div>
                        <div className="mt-1 text-xs text-on-surface-variant">
                          触发条件：{a.condition}
                        </div>
                      </div>
                      <span className="rounded-full bg-surface-container-low px-2 py-0.5 text-[11px] font-semibold">
                        {REVIEW_LABEL[a.reviewStatus] ?? a.reviewStatus}
                      </span>
                    </div>
                    <dl className="mt-3 grid gap-1 text-xs text-on-surface-variant sm:grid-cols-2">
                      <div>
                        <dt className="font-semibold text-on-surface">影响对象</dt>
                        <dd>{a.affectedObject}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-on-surface">检测事实</dt>
                        <dd>{a.detectedFact}</dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="font-semibold text-on-surface">来源</dt>
                        <dd>{a.source}</dd>
                      </div>
                    </dl>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {!a.read && (
                        <button
                          type="button"
                          onClick={() => markAlertRead(a.id)}
                          className="rounded-full bg-surface-container-low px-3 py-1 text-xs font-medium hover:bg-primary-fixed hover:text-primary"
                        >
                          标为已读
                        </button>
                      )}
                      {a.reviewStatus === "pending_review" && (
                        <button
                          type="button"
                          onClick={() => setAlertReviewStatus(a.id, "handled")}
                          className="rounded-full bg-surface-container-low px-3 py-1 text-xs font-medium hover:bg-primary-fixed hover:text-primary"
                        >
                          标记复核完成
                        </button>
                      )}
                      {a.objectLink && (
                        <Link
                          href={a.objectLink}
                          className="rounded-full bg-surface-container-low px-3 py-1 text-xs font-medium text-primary hover:bg-primary-fixed"
                        >
                          查看对象
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="mt-6 space-y-4">
              <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
                <div className="text-sm font-semibold">通知类别与频率</div>
                <p className="mt-1 text-xs text-on-surface-variant">
                  选择在「提醒」标签页中显示的类别。
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {ALERT_CATEGORIES.map((c) => (
                    <label
                      key={c.id}
                      className="inline-flex cursor-pointer items-center gap-2 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={enabledCategories.has(c.id)}
                        onChange={() => toggleCategory(c.id)}
                        className="h-4 w-4 rounded border-outline-variant accent-primary"
                      />
                      {c.label}
                    </label>
                  ))}
                </div>
                <div className="mt-3">
                  <span className="inline-flex rounded-full bg-surface-container-low px-2.5 py-0.5 text-xs font-semibold text-on-surface-variant">
                    检查频率：仅启动或手动刷新
                  </span>
                </div>
              </div>

              <div>
                <div className="text-sm font-semibold">已激活的关注条件</div>
                <div className="mt-2 space-y-2">
                  {monitorConditions.filter((c) => c.active).map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm"
                    >
                      <div className="font-semibold">{c.object}</div>
                      <div className="mt-1 text-xs text-on-surface-variant">
                        {c.metricOrSource} {c.operator} {c.threshold} · {c.frequency}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
                <div className="text-sm font-semibold">新建关注条件（需确认）</div>
                <p className="mt-1 text-xs text-on-surface-variant">
                  AI 不会静默创建条件。请先预览，再手动确认激活。
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {(
                    [
                      ["object", "对象"],
                      ["metricOrSource", "指标/来源"],
                      ["operator", "运算符"],
                      ["threshold", "阈值"],
                      ["frequency", "检查频率"],
                      ["limitations", "限制说明"],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} className="text-xs">
                      <span className="font-semibold text-on-surface-variant">{label}</span>
                      <input
                        value={draft[key]}
                        onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
                        className="mt-1 w-full rounded-lg border border-outline-variant px-2 py-1.5 text-sm outline-none focus:border-primary"
                      />
                    </label>
                  ))}
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPreview(true)}
                    className="rounded-lg border border-outline-variant px-3 py-2 text-xs font-semibold"
                  >
                    预览
                  </button>
                  {showPreview && (
                    <button
                      type="button"
                      onClick={() => {
                        confirmMonitorCondition(draft);
                        setShowPreview(false);
                      }}
                      className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-on-primary"
                    >
                      确认激活
                    </button>
                  )}
                </div>
                {showPreview && (
                  <div className="mt-3 rounded-lg bg-surface-container-low p-3 text-xs text-on-surface-variant">
                    预览：当 {draft.object} 的 {draft.metricOrSource} {draft.operator}{" "}
                    {draft.threshold} 时触发提醒。{draft.frequency}。{draft.limitations}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-surface via-surface/95 to-transparent px-4 pb-5 pt-10">
        <div className="pointer-events-auto">
          <GlobalAskBar />
        </div>
      </div>
    </div>
  );
}
