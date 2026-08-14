"use client";

/**
 * 页头 Identity Bar —— 转录 §2 / §15 状态矩阵。
 * 关系徽章由实时 watchlist + 持仓推导，移出自选后 tab 数会立刻从 10 变 9。
 */

import { Star, StarOff, X } from "lucide-react";
import {
  MARKET_STATUS_LABELS,
  RELATION_LABELS,
  type CompanyIdentity,
  type CompanyRelation,
} from "@alpha/alphabase/company/types";

export function CompanyHeader({
  identity,
  relations,
  following,
  onToggleWatchlist,
  onClose,
}: {
  identity: CompanyIdentity;
  relations: CompanyRelation[];
  following: boolean;
  onToggleWatchlist: () => void;
  onClose: () => void;
}) {
  const up = identity.changePct >= 0;
  const priceTone = up ? "text-primary" : "text-error";

  return (
    <div className="border-b border-outline-variant bg-surface-container-lowest px-5 py-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-primary">
              {identity.tsCode}
            </span>
            <h1 className="font-display truncate text-xl font-bold tracking-tight text-on-surface">
              {identity.name}
            </h1>
            {relations.map((r) => (
              <span
                key={r}
                className="rounded-full border border-outline-variant bg-surface-container px-2 py-0.5 text-[11px] font-medium text-on-surface-variant"
              >
                {RELATION_LABELS[r]}
              </span>
            ))}
            <button
              type="button"
              onClick={onToggleWatchlist}
              aria-pressed={following}
              className="inline-flex items-center gap-1 rounded-full border border-outline-variant px-2 py-0.5 text-[11px] font-medium text-primary hover:border-primary"
            >
              {following ? (
                <>
                  <StarOff className="h-3 w-3" aria-hidden />
                  移出自选
                </>
              ) : (
                <>
                  <Star className="h-3 w-3" aria-hidden />
                  加入自选
                </>
              )}
            </button>
          </div>

          <div className="mt-1 text-xs text-on-surface-variant">
            {identity.sector} · {identity.industry}
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-on-surface-variant">
            <span>{MARKET_STATUS_LABELS[identity.marketStatus]}</span>
            <span aria-hidden>·</span>
            <span>行情更新 {identity.updatedAt}</span>
            <span aria-hidden>·</span>
            <span>总市值 {identity.marketCap}</span>
            <span aria-hidden>·</span>
            <span>数据截至 {identity.asOf}</span>
          </div>
        </div>

        <div className="flex shrink-0 items-start gap-3">
          <div className="text-right">
            {identity.priceUnavailable ? (
              <div className="font-display text-xl font-bold tracking-tight text-on-surface-variant">
                —
              </div>
            ) : (
              <>
                <div className="font-display text-xl font-bold tracking-tight text-on-surface">
                  ¥{identity.price.toLocaleString("zh-CN", { minimumFractionDigits: 2 })}
                </div>
                <div className={`mt-0.5 font-mono text-xs font-semibold ${priceTone}`}>
                  {up ? "+" : ""}
                  {identity.changeAbs.toFixed(2)} （{up ? "+" : ""}
                  {identity.changePct.toFixed(2)}%）
                </div>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭个股页"
            className="rounded-lg border border-outline-variant p-1.5 text-on-surface-variant hover:text-on-surface"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
