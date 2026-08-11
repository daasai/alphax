"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";

const PORTFOLIO_SCORE = 62;
const COACH_MARK_KEY = "alphax.premium.coachmark.dismissed";

const subscribeStorage = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};
const readDismissed = () => window.localStorage.getItem(COACH_MARK_KEY) === "1";
/** 服务端与首帧按「已关闭」渲染，避免水合闪烁 */
const dismissedOnServer = () => true;

/** 对齐转录 01-shell-and-navigation §3.2：Dashboard 顶部的 Premium 引导条 + `Got it` 关闭 */
function PremiumCoachMark() {
  const persistedDismissed = useSyncExternalStore(
    subscribeStorage,
    readDismissed,
    dismissedOnServer,
  );
  const [dismissedNow, setDismissedNow] = useState(false);

  if (persistedDismissed || dismissedNow) return null;

  return (
    <div className="mb-2 flex items-start gap-2 rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2.5">
      <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full bg-tertiary-container px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-on-tertiary-container">
        <Sparkles className="h-2.5 w-2.5" aria-hidden />
        Premium
      </span>
      <p className="text-xs leading-relaxed text-on-surface-variant">
        点击下方入口探索 Premium——升级前可以先预览示例问题的回答。
      </p>
      <button
        type="button"
        onClick={() => {
          window.localStorage.setItem(COACH_MARK_KEY, "1");
          setDismissedNow(true);
        }}
        className="ml-auto shrink-0 text-xs font-semibold text-primary hover:underline"
      >
        知道了
      </button>
    </div>
  );
}

export function PremiumUpsell() {
  return (
    <div>
      <PremiumCoachMark />
      <div className="rounded-xl border border-outline-variant bg-gradient-to-br from-primary-container to-tertiary-container p-4 text-on-primary">
        <div className="text-[11px] font-bold uppercase tracking-wide text-on-primary-container">
          为你的组合升级 Premium
        </div>
        <p className="mt-2 text-sm font-medium leading-snug">
          怎样把组合研究覆盖度从 {PORTFOLIO_SCORE} 提升到 75？
        </p>
        <Link
          href="/upgrade?source=dashboard_upsell"
          className="mt-3 inline-block rounded-lg bg-on-tertiary-container px-3 py-2 text-xs font-semibold text-tertiary"
        >
          升级到 Premium
        </Link>
      </div>
    </div>
  );
}
