"use client";

import { useEffect, useState } from "react";

const OPEN_MIN = 9 * 60 + 30;
const CLOSE_MIN = 15 * 60;

function minutesOfDay(d: Date) {
  return d.getHours() * 60 + d.getMinutes();
}

function isTradingDay(d: Date) {
  const day = d.getDay();
  return day >= 1 && day <= 5;
}

/** 距下一次开盘/收盘的分钟数（不含节假日日历，原型口径） */
function computeStatus(now: Date): { open: boolean; label: string } {
  const mins = minutesOfDay(now);
  if (isTradingDay(now) && mins >= OPEN_MIN && mins < CLOSE_MIN) {
    return { open: true, label: `交易中 · 距收盘 ${fmt(CLOSE_MIN - mins)}` };
  }

  let delta: number;
  if (isTradingDay(now) && mins < OPEN_MIN) {
    delta = OPEN_MIN - mins;
  } else {
    let days = 1;
    const probe = new Date(now);
    probe.setDate(probe.getDate() + 1);
    while (!isTradingDay(probe)) {
      probe.setDate(probe.getDate() + 1);
      days += 1;
    }
    delta = days * 24 * 60 - mins + OPEN_MIN;
  }
  return { open: false, label: `已收盘 · 距开盘 ${fmt(delta)}` };
}

function fmt(totalMinutes: number) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${h}小时${m}分`;
}

export function MarketStatus() {
  const [status, setStatus] = useState<{ open: boolean; label: string } | null>(null);

  useEffect(() => {
    const tick = () => setStatus(computeStatus(new Date()));
    tick();
    const timer = setInterval(tick, 30_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-on-surface-variant">
      <span
        aria-hidden
        className={`h-1.5 w-1.5 rounded-full ${status?.open ? "bg-primary" : "bg-outline"}`}
      />
      {status?.label ?? "行情状态加载中…"}
    </span>
  );
}
