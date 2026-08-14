"use client";

import { useEffect, useMemo, useState } from "react";
import type { PortfolioHolding } from "@/lib/types";
import { validateWeights } from "@/lib/portfolios";
import { useLiveQuotes } from "@/lib/hooks/useLiveQuotes";
import { useSecuritySearch } from "@/lib/hooks/useSecuritySearch";
import { Modal } from "./Modal";
import { NO_QUOTE } from "./model";
import type { SecurityMeta } from "./model";

/**
 * 手工录入一条持仓 —— 本产品特有的表单路径（研究组合是手工录入的，不是券商同步）。
 * 权重合计不足或超出 100% 时当场提示，避免录完才发现要归一化。
 */
export function AddHoldingDialog({
  portfolioName,
  holdings,
  onClose,
  onAdd,
}: {
  portfolioName: string;
  holdings: PortfolioHolding[];
  onClose: () => void;
  onAdd: (holding: PortfolioHolding) => void;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<SecurityMeta | null>(null);
  const [weight, setWeight] = useState("10");
  const [referenceCost, setReferenceCost] = useState("");

  const { results, loading } = useSecuritySearch(query);
  const existing = useMemo(() => new Set(holdings.map((h) => h.tsCode)), [holdings]);
  const filtered = useMemo(
    () => results.filter((s) => !existing.has(s.tsCode)),
    [results, existing],
  );

  const { quotes } = useLiveQuotes(selected ? [selected.tsCode] : []);
  const quote = quotes[0];

  useEffect(() => {
    if (quote?.price != null && quote.price > 0) {
      setReferenceCost(quote.price.toFixed(2));
    }
  }, [quote?.price]);

  const weightNumber = Number(weight);
  const weightValid = Number.isFinite(weightNumber) && weightNumber > 0 && weightNumber <= 100;

  const projected = validateWeights([
    ...holdings,
    {
      tsCode: selected?.tsCode ?? "__draft__",
      name: selected?.name ?? "",
      weight: weightValid ? weightNumber : 0,
      mode: "weight",
    },
  ]);

  return (
    <Modal
      title="录入持仓"
      description={`加入「${portfolioName}」——手工录入研究权重与参考成本，不同步任何券商账户。`}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-outline-variant px-4 py-1.5 text-xs font-semibold text-on-surface-variant"
          >
            取消
          </button>
          <button
            type="button"
            disabled={!selected || !weightValid}
            onClick={() => {
              if (!selected || !weightValid) return;
              onAdd({
                tsCode: selected.tsCode,
                name: selected.name,
                weight: weightNumber,
                referenceCost: referenceCost ? Number(referenceCost) : undefined,
                mode: "weight",
              });
            }}
            className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-on-primary disabled:opacity-40"
          >
            加入组合
          </button>
        </>
      }
    >
      <div className="space-y-3">
        <label className="block text-xs">
          <span className="font-semibold text-on-surface-variant">标的</span>
          {selected ? (
            <div className="mt-1 flex items-center justify-between rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-sm">
              <span>
                <span className="font-medium">{selected.name}</span>
                <span className="ml-2 font-mono text-xs text-on-surface-variant">
                  {selected.tsCode}
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelected(null);
                  setQuery("");
                  setReferenceCost("");
                }}
                className="text-xs font-semibold text-on-surface-variant hover:text-primary"
              >
                更换
              </button>
            </div>
          ) : (
            <>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="输入代码或名称，如 600519 或 茅台"
                className="mt-1 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm outline-none focus:border-primary"
                autoFocus
              />
              <div className="mt-2 max-h-40 overflow-y-auto rounded-lg border border-outline-variant">
                {loading && query.trim() ? (
                  <p className="px-3 py-2 text-xs text-on-surface-variant">搜索中…</p>
                ) : filtered.length === 0 ? (
                  <p className="px-3 py-2 text-xs text-on-surface-variant">
                    {query.trim() ? "无匹配结果" : "输入关键词开始搜索"}
                  </p>
                ) : (
                  filtered.map((s) => (
                    <button
                      key={s.tsCode}
                      type="button"
                      onClick={() => {
                        setSelected(s);
                        setQuery("");
                      }}
                      className="flex w-full items-center justify-between border-b border-outline-variant/40 px-3 py-2 text-left text-sm last:border-b-0 hover:bg-surface-container-low"
                    >
                      <span>
                        <span className="font-medium">{s.name}</span>
                        <span className="ml-2 font-mono text-xs text-on-surface-variant">
                          {s.tsCode}
                        </span>
                      </span>
                      <span className="text-[11px] text-on-surface-variant">{s.industry}</span>
                    </button>
                  ))
                )}
              </div>
            </>
          )}
        </label>

        {selected && !quote?.price && (
          <p className="rounded-lg border border-j-warn/30 bg-j-warn-bg px-3 py-2 text-xs text-j-warn">
            该标的{NO_QUOTE}，加入后价格、折合数量与回报会显示为「{NO_QUOTE}」，
            模拟市值仍按研究权重计算。
          </p>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs">
            <span className="font-semibold text-on-surface-variant">研究权重（%）</span>
            <input
              type="number"
              min={0}
              max={100}
              step={0.5}
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              aria-label="研究权重"
              className="mt-1 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-2 py-2 text-sm outline-none focus:border-primary"
            />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-on-surface-variant">
              参考成本（元，可留空）
            </span>
            <input
              type="number"
              min={0}
              step={0.01}
              value={referenceCost}
              onChange={(e) => setReferenceCost(e.target.value)}
              aria-label="参考成本"
              className="mt-1 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-2 py-2 text-sm outline-none focus:border-primary"
            />
          </label>
        </div>

        <p
          className={`rounded-lg px-3 py-2 text-xs ${
            projected.isNormalized && !projected.hasInvalid
              ? "bg-surface-container-low text-on-surface-variant"
              : "border border-j-warn/30 bg-j-warn-bg text-j-warn"
          }`}
        >
          加入后研究权重合计 {projected.sum.toFixed(1)}%
          {projected.isNormalized && !projected.hasInvalid
            ? "，已归一化。"
            : `——${projected.message}`}
        </p>
      </div>
    </Modal>
  );
}
