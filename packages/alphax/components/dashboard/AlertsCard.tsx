"use client";

import Link from "next/link";
import { useAppStore } from "@/lib/store";

export function AlertsCard() {
  const alerts = useAppStore((s) => s.alerts) ?? [];
  const unread = alerts.filter((a) => !a.read);
  const top = unread[0] ?? alerts[0];

  if (!top) {
    return (
      <div data-testid="alerts-card" className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
        <div className="text-xs font-medium text-on-surface-variant">事实变化</div>
        <div className="font-display mt-2 text-base font-semibold text-on-surface">暂无新提醒</div>
        <p className="mt-1 text-sm text-on-surface-variant">
          启动或手动刷新后，匹配的关注条件会出现在通知页。
        </p>
        <Link href="/notifications" className="mt-2 inline-block text-xs font-semibold text-primary">
          打开通知 →
        </Link>
      </div>
    );
  }

  return (
    <Link
      data-testid="alerts-card"
      href="/notifications"
      className="block rounded-xl border border-primary/30 bg-surface-container-lowest p-4 hover:border-primary/50"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs font-medium text-on-surface-variant">事实变化</div>
        {unread.length > 0 && (
          <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-on-primary">
            {unread.length} 未读
          </span>
        )}
      </div>
      <div className="mt-2 text-sm font-semibold leading-snug">{top.title}</div>
      <p className="mt-1 line-clamp-2 text-xs text-on-surface-variant">{top.detectedFact}</p>
      <p className="mt-2 text-[11px] text-primary">查看详情 →</p>
    </Link>
  );
}
