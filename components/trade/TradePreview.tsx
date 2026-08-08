"use client";

import { useState } from "react";

export function TradePreview({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [ticker, setTicker] = useState("GLDM");
  const [qty, setQty] = useState(10);
  const [confirmedView, setConfirmedView] = useState(false);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 p-4">
      <div className="w-full max-w-md rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05)]">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">新建交易 · 预览</h2>
          <button type="button" onClick={onClose} className="text-sm text-on-surface-variant">
            关闭
          </button>
        </div>

        {!confirmedView ? (
          <>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {(
                [
                  ["buy", "买入"],
                  ["sell", "卖出"],
                ] as const
              ).map(([s, label]) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSide(s)}
                  className={`rounded-lg py-2 text-sm font-semibold ${
                    side === s
                      ? s === "buy"
                        ? "bg-primary text-on-primary"
                        : "bg-error text-on-error"
                      : "bg-surface-container-low text-on-surface-variant"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <label className="mt-3 block text-xs font-semibold text-on-surface-variant">
              代码
              <input
                value={ticker}
                onChange={(e) => setTicker(e.target.value.toUpperCase())}
                className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2 text-sm outline-none focus:border-primary"
              />
            </label>
            <label className="mt-3 block text-xs font-semibold text-on-surface-variant">
              数量
              <input
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2 text-sm outline-none focus:border-primary"
              />
            </label>
            <div className="mt-4 rounded-lg bg-surface-container-low px-3 py-2 text-xs text-on-surface-variant">
              风险提示：本原型止于订单预览。不会提交、入金或路由到券商。
            </div>
            <button
              type="button"
              onClick={() => setConfirmedView(true)}
              className="mt-4 w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-on-primary"
            >
              复核订单
            </button>
          </>
        ) : (
          <>
            <div className="mt-4 rounded-xl border border-outline-variant p-4 text-sm">
              <div className="font-semibold">
                {side === "buy" ? "买入" : "卖出"} {qty} 股 {ticker}
              </div>
              <p className="mt-2 text-xs text-on-surface-variant">
                预估名义金额仅供示意。最终确认、适当性校验与提交在本原型中故意禁用。
              </p>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmedView(false)}
                className="flex-1 rounded-lg border border-outline-variant py-2.5 text-sm font-semibold"
              >
                返回
              </button>
              <button
                type="button"
                disabled
                className="flex-1 cursor-not-allowed rounded-lg bg-surface-container-high py-2.5 text-sm font-semibold text-outline"
                title="原型中禁用提交"
              >
                提交（已禁用）
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
