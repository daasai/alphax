"use client";

import { useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import type { PortfolioHolding } from "@/lib/types";
import { normalizeWeights, validateWeights } from "@/lib/portfolios";
import { useSecuritySearch } from "@/lib/hooks/useSecuritySearch";
import { Modal } from "./Modal";
import { getQuote } from "./model";
import type { SecurityMeta } from "./model";

interface DraftRow {
  tsCode: string;
  name: string;
  weight: string;
  query: string;
  picking: boolean;
}

/**
 * 表单式创建研究组合。转录记录 Magnifi 的虚拟组合创建是对话式的，
 * 本产品保留了那条对话入口；这条表单路径是本产品特有的——研究组合是手工录入的，
 * 需要一个能当场看到权重归一化结果的确定性入口。
 */
export function CreatePortfolioDialog({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (name: string, holdings: PortfolioHolding[]) => void;
}) {
  const [name, setName] = useState("");
  const [rows, setRows] = useState<DraftRow[]>([
    { tsCode: "", name: "", weight: "", query: "", picking: true },
  ]);
  const [activePick, setActivePick] = useState(0);

  const takenCodes = useMemo(
    () => new Set(rows.map((r) => r.tsCode).filter(Boolean)),
    [rows],
  );

  const activeRow = rows[activePick];
  const { results, loading } = useSecuritySearch(
    activeRow?.picking ? activeRow.query : "",
  );
  const pickResults = useMemo(
    () =>
      results.filter(
        (s) =>
          s.tsCode === activeRow?.tsCode ||
          !takenCodes.has(s.tsCode),
      ),
    [results, takenCodes, activeRow?.tsCode],
  );

  const holdings: PortfolioHolding[] = rows
    .filter((r) => r.tsCode)
    .map((r) => {
      const quote = getQuote(r.tsCode);
      return {
        tsCode: r.tsCode,
        name: r.name || r.tsCode,
        weight: Number(r.weight) || 0,
        referenceCost: quote?.price,
        mode: "weight" as const,
      };
    });

  const validation = validateWeights(holdings);
  const canCreate = name.trim().length > 0;

  function update(index: number, patch: Partial<DraftRow>) {
    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  }

  function selectSecurity(index: number, s: SecurityMeta) {
    update(index, { tsCode: s.tsCode, name: s.name, query: "", picking: false });
    setActivePick(index);
  }

  return (
    <Modal
      title="创建研究组合"
      description="手工录入标的与研究权重；组合建立后仍可继续增删。"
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
            disabled={!canCreate}
            onClick={() => onCreate(name.trim(), holdings)}
            className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-on-primary disabled:opacity-40"
          >
            创建研究组合
          </button>
        </>
      }
    >
      <div className="space-y-3">
        <label className="block text-xs">
          <span className="font-semibold text-on-surface-variant">组合名称</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例如：AI 算力跟踪组合"
            aria-label="新组合名称"
            className="mt-1 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </label>

        <div className="space-y-2">
          <span className="text-xs font-semibold text-on-surface-variant">
            初始持仓（可留空，之后再录入）
          </span>
          {rows.map((row, i) => (
            <div key={i} className="flex items-start gap-2">
              {row.tsCode && !row.picking ? (
                <div className="flex flex-1 items-center justify-between rounded-lg border border-outline-variant bg-surface-container-low px-2 py-1.5 text-sm">
                  <span className="truncate">
                    {row.name}（{row.tsCode}）
                  </span>
                  <button
                    type="button"
                    onClick={() => update(i, { picking: true, query: "" })}
                    className="ml-2 shrink-0 text-[11px] font-semibold text-on-surface-variant hover:text-primary"
                  >
                    更换
                  </button>
                </div>
              ) : (
                <input
                  type="search"
                  value={row.query}
                  onChange={(e) => {
                    setActivePick(i);
                    update(i, { query: e.target.value, picking: true });
                  }}
                  onFocus={() => setActivePick(i)}
                  placeholder="搜索标的…"
                  aria-label={`第 ${i + 1} 行标的`}
                  className="flex-1 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 py-1.5 text-sm outline-none focus:border-primary"
                />
              )}
              <input
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={row.weight}
                onChange={(e) => update(i, { weight: e.target.value })}
                placeholder="权重%"
                aria-label={`第 ${i + 1} 行权重`}
                className="w-24 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 py-1.5 text-sm outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={() => setRows((prev) => prev.filter((_, x) => x !== i))}
                aria-label={`删除第 ${i + 1} 行`}
                disabled={rows.length === 1}
                className="rounded-full p-1 text-on-surface-variant hover:text-error disabled:opacity-30"
              >
                <Trash2 className="h-4 w-4" aria-hidden />
              </button>
            </div>
          ))}

          {activeRow?.picking && activeRow.query.trim() && (
            <div className="max-h-36 overflow-y-auto rounded-lg border border-outline-variant">
              {loading ? (
                <p className="px-3 py-2 text-xs text-on-surface-variant">搜索中…</p>
              ) : pickResults.length === 0 ? (
                <p className="px-3 py-2 text-xs text-on-surface-variant">无匹配结果</p>
              ) : (
                pickResults.map((s) => (
                  <button
                    key={s.tsCode}
                    type="button"
                    onClick={() => selectSecurity(activePick, s)}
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
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                setRows((prev) => [
                  ...prev,
                  { tsCode: "", name: "", weight: "", query: "", picking: true },
                ])
              }
              className="rounded-full border border-outline-variant px-3 py-1 text-xs font-semibold text-on-surface-variant hover:text-primary"
            >
              添加一行
            </button>
            {holdings.length > 0 && !validation.isNormalized && (
              <button
                type="button"
                onClick={() =>
                  setRows(
                    normalizeWeights(holdings).map((h) => ({
                      tsCode: h.tsCode,
                      name: h.name,
                      weight: String(h.weight ?? 0),
                      query: "",
                      picking: false,
                    })),
                  )
                }
                className="rounded-full border border-j-warn/40 px-3 py-1 text-xs font-semibold text-j-warn"
              >
                一键归一化
              </button>
            )}
          </div>
        </div>

        {holdings.length > 0 && (
          <p
            className={`rounded-lg px-3 py-2 text-xs ${
              validation.isNormalized && !validation.hasInvalid
                ? "bg-surface-container-low text-on-surface-variant"
                : "border border-j-warn/30 bg-j-warn-bg text-j-warn"
            }`}
          >
            {validation.message}
          </p>
        )}
      </div>
    </Modal>
  );
}
