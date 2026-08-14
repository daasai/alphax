"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import type { Alert } from "@alpha/alphabase/alerts/types";

export const ALERT_CATEGORY_LABELS: Record<string, string> = {
  price: "价格变动",
  disclosure: "公告披露",
  metric: "指标预警",
  system: "系统通知",
};

const REVIEW_LABEL: Record<string, string> = {
  pending_review: "待复核",
  waiting_for_data: "等待数据",
  handled: "已处理",
};

/** 空态里的示例问题 chip —— 转录 §3 的问题 chip 本地化为 A 股口径 */
export const EMPTY_STATE_CHIPS = [
  "通信设备里市盈率低于40的股票",
  "哪些宽基 ETF 近五年的风险调整后回报最好？",
  "我的研究组合相对沪深300 表现如何？",
];

function formatWhen(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "—";
  const diff = Date.now() - then;
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (diff < minute) return "刚刚";
  if (diff < hour) return `${Math.floor(diff / minute)} 分钟前`;
  if (diff < day) return `${Math.floor(diff / hour)} 小时前`;
  if (diff < 7 * day) return `${Math.floor(diff / day)} 天前`;
  return new Date(iso).toLocaleDateString("zh-CN");
}

export function AlertsEmptyState({
  hasAlerts,
  onAsk,
}: {
  hasAlerts: boolean;
  onAsk: (question: string) => void;
}) {
  return (
    <div className="mt-10 text-center">
      <div className="font-display text-xl font-semibold">
        {hasAlerts ? "当前类别下没有提醒" : "已经全部看完了！"}
      </div>
      <p className="mt-2 text-sm text-on-surface-variant">
        {hasAlerts
          ? "可以在「设置」里调整要显示的提醒类别。"
          : "你目前没有新的提醒。点「手动刷新检查」扫描事实变化，或者从这几个问题继续探索："}
      </p>
      {!hasAlerts && (
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {EMPTY_STATE_CHIPS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => onAsk(q)}
              className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2 text-sm font-medium text-on-surface-variant hover:border-primary/40 hover:text-primary"
            >
              <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden />
              {q}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** 有提醒态 —— 转录 §4 预期字段：类别 / 标题 / 时间 / 未读 / 点击跳源对象 */
export function AlertsList({
  alerts,
  onMarkRead,
  onHandled,
  onOpenObject,
}: {
  alerts: Alert[];
  onMarkRead: (id: string) => void;
  onHandled: (id: string) => void;
  onOpenObject: (alert: Alert) => void;
}) {
  return (
    <ul className="mt-4 space-y-3">
      {alerts.map((a) => (
        <li
          key={a.id}
          className={`rounded-xl border px-4 py-3 ${
            a.read
              ? "border-outline-variant/60 bg-surface-container-lowest"
              : "border-primary/30 bg-surface-container-lowest"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {!a.read && (
                  <span
                    aria-label="未读"
                    className="inline-block h-2 w-2 rounded-full bg-primary"
                  />
                )}
                <span className="rounded-full bg-surface-container px-2 py-0.5 text-[11px] font-semibold text-on-surface-variant">
                  {ALERT_CATEGORY_LABELS[a.category ?? "system"] ?? "系统通知"}
                </span>
                <span className="text-[11px] text-on-surface-variant">
                  {formatWhen(a.detectedAt)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onOpenObject(a)}
                className={`mt-1 text-left text-sm hover:text-primary hover:underline ${
                  a.read ? "font-medium" : "font-bold"
                }`}
              >
                {a.title}
              </button>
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
                onClick={() => onMarkRead(a.id)}
                className="rounded-full bg-surface-container-low px-3 py-1 text-xs font-medium hover:bg-primary-fixed hover:text-primary"
              >
                标为已读
              </button>
            )}
            {a.reviewStatus === "pending_review" && (
              <button
                type="button"
                onClick={() => onHandled(a.id)}
                className="rounded-full bg-surface-container-low px-3 py-1 text-xs font-medium hover:bg-primary-fixed hover:text-primary"
              >
                标记复核完成
              </button>
            )}
            {a.objectLink && (
              <Link
                href={a.objectLink}
                onClick={() => onMarkRead(a.id)}
                className="rounded-full bg-surface-container-low px-3 py-1 text-xs font-medium text-primary hover:bg-primary-fixed"
              >
                查看对象
              </Link>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
