"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { useAskSubmit } from "@/lib/useAskSubmit";

interface Candidate {
  tsCode: string;
  name: string;
  /** 研究组合内的权重，非持仓则为空 */
  weight?: number;
  origin: "portfolio" | "watchlist" | "market";
}

type Direction = "up" | "down";

/**
 * 选券面板 —— 对齐转录：门禁态下 `+ 新建` 仍可打开选券面板。
 * 面板终点是「用对话研究这笔调仓影响」，不含任何订单字段与提交入口。
 */
export function SecurityPickerPanel({
  open,
  onClose,
  onImport,
}: {
  open: boolean;
  onClose: () => void;
  onImport: () => void;
}) {
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<Candidate | null>(null);
  const [direction, setDirection] = useState<Direction>("up");
  const [targetWeight, setTargetWeight] = useState("");

  const portfolios = useAppStore((s) => s.portfolios);
  const watchlist = useAppStore((s) => s.watchlist);
  const activePortfolioId = useAppStore((s) => s.activePortfolioId);
  const { submit, isAsking } = useAskSubmit();

  const active = portfolios.find((p) => p.id === activePortfolioId) ?? portfolios[0];

  const holdings: Candidate[] = useMemo(
    () =>
      (active?.holdings ?? []).map((h) => ({
        tsCode: h.tsCode,
        name: h.name,
        weight: h.weight,
        origin: "portfolio" as const,
      })),
    [active],
  );

  const universe: Candidate[] = useMemo(() => {
    const seen = new Set(holdings.map((h) => h.tsCode));
    const rest: Candidate[] = [];
    watchlist.forEach((w) => {
      if (seen.has(w.ticker)) return;
      seen.add(w.ticker);
      rest.push({ tsCode: w.ticker, name: w.name, origin: "watchlist" });
    });
    portfolios.forEach((p) => {
      p.holdings.forEach((h) => {
        if (seen.has(h.tsCode)) return;
        seen.add(h.tsCode);
        rest.push({ tsCode: h.tsCode, name: h.name, origin: "market" });
      });
    });
    return rest;
  }, [holdings, watchlist, portfolios]);

  const matches = useMemo(() => {
    const key = q.trim().toLowerCase();
    if (!key) return [];
    return [...holdings, ...universe]
      .filter((c) => c.tsCode.toLowerCase().includes(key) || c.name.includes(q.trim()))
      .slice(0, 8);
  }, [q, holdings, universe]);

  if (!open) return null;

  const close = () => {
    setQ("");
    setPicked(null);
    setTargetWeight("");
    setDirection("up");
    onClose();
  };

  const question = picked
    ? `如果把${picked.name}(${picked.tsCode})在「${active?.name ?? "研究组合"}」中的权重${
        direction === "up" ? "上调" : "下调"
      }到 ${targetWeight || "?"}%，组合的行业暴露、集中度与历史波动会怎么变化？`
    : "";

  const canAsk = Boolean(picked && targetWeight.trim() && !isAsking);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-inverse-surface/40 p-0 sm:items-center sm:p-6">
      <div
        role="dialog"
        aria-label="选择标的"
        aria-modal="true"
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl border border-outline-variant bg-surface-container-lowest sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-outline-variant/60 px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-bold">新建研究任务</h2>
            <p className="mt-0.5 text-xs text-on-surface-variant">
              选一只标的，设定假设权重，生成一条中性的调仓影响研究——不会产生订单。
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="关闭选券面板"
            className="rounded-lg p-1 text-on-surface-variant hover:text-on-surface"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <div className="custom-scrollbar flex-1 overflow-y-auto px-5 py-4">
          <div className="text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">
            搜索标的
          </div>
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2">
            <Search className="h-4 w-4 text-outline" aria-hidden />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="输入代码或名称，如 300502.SZ / 新易盛"
              aria-label="搜索标的"
              className="w-full bg-transparent text-sm outline-none placeholder:text-outline"
            />
          </div>

          {matches.length > 0 && (
            <ul className="mt-2 overflow-hidden rounded-xl border border-outline-variant">
              {matches.map((c) => (
                <li key={c.tsCode}>
                  <button
                    type="button"
                    onClick={() => {
                      setPicked(c);
                      setTargetWeight(c.weight != null ? String(c.weight) : "");
                      setQ("");
                    }}
                    className="flex w-full items-center justify-between border-b border-outline-variant/60 px-3 py-2 text-left last:border-b-0 hover:bg-surface-container-low"
                  >
                    <span>
                      <span className="text-sm font-medium">{c.name}</span>
                      <span className="ml-2 text-xs text-on-surface-variant">{c.tsCode}</span>
                    </span>
                    <span className="text-[11px] text-on-surface-variant">
                      {c.origin === "portfolio"
                        ? `研究权重 ${c.weight ?? 0}%`
                        : c.origin === "watchlist"
                          ? "自选"
                          : "行情池"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5 flex items-center justify-between">
            <div className="text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">
              你的研究持仓
            </div>
            <span className="text-[11px] text-on-surface-variant">
              {active?.name ?? "无组合"}
            </span>
          </div>

          {holdings.length > 0 ? (
            <ul className="mt-2 overflow-hidden rounded-xl border border-outline-variant">
              {holdings.map((h) => (
                <li key={h.tsCode}>
                  <button
                    type="button"
                    onClick={() => {
                      setPicked(h);
                      setTargetWeight(h.weight != null ? String(h.weight) : "");
                    }}
                    aria-pressed={picked?.tsCode === h.tsCode}
                    className={`flex w-full items-center justify-between border-b border-outline-variant/60 px-3 py-2.5 text-left last:border-b-0 ${
                      picked?.tsCode === h.tsCode
                        ? "bg-primary-fixed"
                        : "hover:bg-surface-container-low"
                    }`}
                  >
                    <span>
                      <span className="text-sm font-semibold">{h.tsCode}</span>
                      <span className="ml-2 text-xs text-on-surface-variant">{h.name}</span>
                    </span>
                    <span className="text-xs tabular-nums text-on-surface-variant">
                      研究权重 {h.weight ?? 0}%
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-2 rounded-xl border border-dashed border-outline-variant px-4 py-6 text-center text-xs text-on-surface-variant">
              当前研究组合没有持仓。
              <button
                type="button"
                onClick={() => {
                  close();
                  onImport();
                }}
                className="ml-1 font-semibold text-primary hover:underline"
              >
                先导入研究组合
              </button>
            </div>
          )}

          {picked && (
            <div className="mt-5 rounded-xl border border-outline-variant bg-surface-container-low px-4 py-3">
              <div className="text-sm font-semibold">
                研究假设：{picked.name}（{picked.tsCode}）
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {(
                  [
                    ["up", "权重上调"],
                    ["down", "权重下调"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setDirection(id)}
                    aria-pressed={direction === id}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      direction === id
                        ? "bg-primary text-on-primary"
                        : "bg-surface-container text-on-surface-variant"
                    }`}
                  >
                    {label}
                  </button>
                ))}
                <label className="ml-auto flex items-center gap-2 text-xs text-on-surface-variant">
                  假设权重
                  <input
                    value={targetWeight}
                    onChange={(e) => setTargetWeight(e.target.value)}
                    inputMode="decimal"
                    placeholder="30"
                    aria-label="假设权重百分比"
                    className="w-16 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 py-1 text-sm outline-none focus:border-primary"
                  />
                  %
                </label>
              </div>

              <p className="mt-3 rounded-lg bg-surface-container-lowest px-3 py-2 text-xs leading-relaxed text-on-surface-variant">
                {question}
              </p>

              <button
                type="button"
                disabled={!canAsk}
                onClick={() => {
                  close();
                  void submit(question);
                }}
                className="mt-3 w-full rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary disabled:opacity-40"
              >
                用对话研究这笔调仓影响
              </button>
            </div>
          )}
        </div>

        <div className="border-t border-outline-variant/60 px-5 py-3 text-[11px] leading-relaxed text-on-surface-variant">
          面板到此为止：本产品不接入交易执行通道，没有订单方向、数量、价格、有效期与提交按钮，
          也不会在任何账户状态下出现。以上仅为研究假设，不构成投资建议。
        </div>
      </div>
    </div>
  );
}
