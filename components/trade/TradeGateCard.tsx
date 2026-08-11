"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export interface TradeGateCopy {
  title: string;
  desc: string;
  detail: string;
}

/**
 * 券商门禁卡 —— 对齐转录：无可交易账户时四个 tab 的全部内容被门禁替换。
 * 与 Magnifi 的差别：本产品的门禁是**终态**，不存在「连接后即可下单」的后续路径，
 * 因此主按钮指向研究组合导入，文案明确说明执行通道不会开放。
 */
export function TradeGateCard({
  copy,
  onImport,
  onResearch,
  researchBusy,
}: {
  copy: TradeGateCopy;
  onImport: () => void;
  onResearch: () => void;
  researchBusy?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest px-6 py-10 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-error-container text-on-error-container">
        <ShieldAlert className="h-6 w-6" aria-hidden />
      </div>

      <h2 className="font-display mt-4 text-xl font-bold">{copy.title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-on-surface-variant">{copy.desc}</p>
      <p className="mx-auto mt-2 max-w-md text-xs text-on-surface-variant">{copy.detail}</p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={onImport}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary"
        >
          导入研究组合
        </button>
        <button
          type="button"
          onClick={onResearch}
          disabled={researchBusy}
          className="rounded-lg border border-outline-variant px-4 py-2 text-sm font-semibold hover:border-primary/40 hover:text-primary disabled:opacity-50"
        >
          用对话研究调仓影响
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-on-surface-variant">
        <Link href="/investments" className="hover:text-primary hover:underline">
          查看研究组合
        </Link>
        <span aria-hidden>·</span>
        <Link href="/research" className="hover:text-primary hover:underline">
          研究方法论
        </Link>
        <span aria-hidden>·</span>
        <Link href="/search" className="hover:text-primary hover:underline">
          筛选与发现
        </Link>
      </div>
    </div>
  );
}
