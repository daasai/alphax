"use client";

import { useMemo, useState } from "react";
import { HoldingsTable, type HoldingsRow } from "@/components/investments/HoldingsTable";
import { PortfolioSelector } from "@/components/investments/PortfolioSelector";
import { WatchlistTable } from "@/components/investments/WatchlistTable";
import { GlobalAskBar } from "@/components/shell/GlobalAskBar";
import { HOLDINGS, RESEARCH_SIMULATION_LABEL } from "@/lib/mockData";
import { normalizeWeights } from "@/lib/portfolios";
import { useAppStore } from "@/lib/store";
import type { InvestmentContextChip, PortfolioHolding } from "@/lib/types";

const ADDABLE_SECURITIES = [
  { tsCode: "300502.SZ", name: "新易盛" },
  { tsCode: "300308.SZ", name: "中际旭创" },
  { tsCode: "688256.SH", name: "寒武纪" },
  { tsCode: "600519.SH", name: "贵州茅台" },
  { tsCode: "000001.SZ", name: "平安银行" },
  { tsCode: "601318.SH", name: "中国平安" },
  { tsCode: "002415.SZ", name: "海康威视" },
];

function priceFor(tsCode: string) {
  return HOLDINGS.find((h) => h.ticker === tsCode)?.price ?? 100;
}

export default function InvestmentsPage() {
  const [mainTab, setMainTab] = useState<"portfolios" | "watchlist">("portfolios");
  const [subTab, setSubTab] = useState<"holdings" | "top">("holdings");
  const [newPortfolioName, setNewPortfolioName] = useState("");
  const [renameMode, setRenameMode] = useState(false);
  const [renameValue, setRenameValue] = useState("");

  const portfolios = useAppStore((s) => s.portfolios);
  const activePortfolioId = useAppStore((s) => s.activePortfolioId);
  const watchlist = useAppStore((s) => s.watchlist);
  const setActivePortfolio = useAppStore((s) => s.setActivePortfolio);
  const createPortfolio = useAppStore((s) => s.createPortfolio);
  const renamePortfolio = useAppStore((s) => s.renamePortfolio);
  const deletePortfolio = useAppStore((s) => s.deletePortfolio);
  const addPortfolioHolding = useAppStore((s) => s.addPortfolioHolding);
  const removePortfolioHolding = useAppStore((s) => s.removePortfolioHolding);
  const toggleWatchlist = useAppStore((s) => s.toggleWatchlist);
  const addContextChip = useAppStore((s) => s.addContextChip);
  const getWeightValidation = useAppStore((s) => s.getWeightValidation);

  const portfolio = portfolios.find((p) => p.id === activePortfolioId) ?? portfolios[0];
  const validation = getWeightValidation(portfolio?.id);

  const rows: HoldingsRow[] = useMemo(() => {
    if (!portfolio) return [];
    return portfolio.holdings.map((h) => {
      const mock = HOLDINGS.find((x) => x.ticker === h.tsCode);
      const price = mock?.price ?? priceFor(h.tsCode);
      const weight = h.weight ?? 0;
      return {
        tsCode: h.tsCode,
        name: h.name,
        price,
        value: price * 1000 * (weight / 100),
        weight,
        changePct: mock?.changePct ?? 0,
        referenceCost: h.referenceCost,
      };
    });
  }, [portfolio]);

  const top = useMemo(
    () => [...rows].sort((a, b) => b.value - a.value).slice(0, 5),
    [rows],
  );

  function researchHolding(holding: PortfolioHolding) {
    const chip: InvestmentContextChip = {
      id: `holding-${holding.tsCode}`,
      kind: "holding",
      label: `${holding.name} · ${holding.tsCode}`,
      tsCode: holding.tsCode,
    };
    addContextChip(chip);
  }

  function researchWatchlist(item: { ticker: string; name: string }) {
    addContextChip({
      id: `watch-${item.ticker}`,
      kind: "watchlist",
      label: `${item.name} · ${item.ticker}`,
      tsCode: item.ticker,
    });
  }

  function handleAddSecurity(tsCode: string) {
    const sec = ADDABLE_SECURITIES.find((s) => s.tsCode === tsCode);
    if (!sec || !portfolio) return;
    addPortfolioHolding(portfolio.id, {
      tsCode: sec.tsCode,
      name: sec.name,
      weight: 10,
      referenceCost: priceFor(sec.tsCode),
      mode: "weight",
    });
  }

  function handleNormalizeWeights() {
    if (!portfolio) return;
    const normalized = normalizeWeights(portfolio.holdings);
    normalized.forEach((h) => addPortfolioHolding(portfolio.id, h));
  }

  return (
    <div className="flex h-full flex-col">
      <div className="custom-scrollbar flex-1 overflow-y-auto px-4 py-6 pb-36 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-5xl">
          <h1 className="font-display text-2xl font-bold">投资</h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            手工维护 A 股研究组合与自选——非券商同步账户。
          </p>
          <div className="mt-2 rounded-lg border border-primary/20 bg-primary-fixed/30 px-3 py-2 text-xs text-primary">
            {RESEARCH_SIMULATION_LABEL}
          </div>

          <div className="mt-5 flex gap-4 border-b border-outline-variant/60">
            {(
              [
                ["portfolios", "研究组合"],
                ["watchlist", "关注列表"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMainTab(id)}
                className={`pb-2 text-sm font-semibold ${
                  mainTab === id
                    ? "border-b-2 border-primary text-primary"
                    : "text-on-surface-variant"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {mainTab === "portfolios" && portfolio && (
            <>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <PortfolioSelector
                  portfolios={portfolios}
                  value={portfolio.id}
                  onChange={setActivePortfolio}
                />
                {renameMode ? (
                  <>
                    <input
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      className="rounded-lg border border-outline-variant px-2 py-1 text-sm"
                      aria-label="组合名称"
                    />
                    <button
                      type="button"
                      className="text-xs text-primary"
                      onClick={() => {
                        if (renameValue.trim()) renamePortfolio(portfolio.id, renameValue.trim());
                        setRenameMode(false);
                      }}
                    >
                      保存
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="text-xs text-on-surface-variant hover:text-primary"
                    onClick={() => {
                      setRenameValue(portfolio.name);
                      setRenameMode(true);
                    }}
                  >
                    重命名
                  </button>
                )}
                <button
                  type="button"
                  className="text-xs text-error"
                  onClick={() => deletePortfolio(portfolio.id)}
                  disabled={portfolios.length <= 1}
                >
                  删除
                </button>
                <select
                  aria-label="添加证券"
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) handleAddSecurity(e.target.value);
                    e.target.value = "";
                  }}
                  className="rounded-lg border border-outline-variant px-2 py-1.5 text-xs"
                >
                  <option value="">添加 A 股…</option>
                  {ADDABLE_SECURITIES.filter(
                    (s) => !portfolio.holdings.some((h) => h.tsCode === s.tsCode),
                  ).map((s) => (
                    <option key={s.tsCode} value={s.tsCode}>
                      {s.name} ({s.tsCode})
                    </option>
                  ))}
                </select>
                {!validation.isNormalized ? (
                  <button
                    type="button"
                    onClick={handleNormalizeWeights}
                    className="rounded-lg border border-j-warn/40 px-3 py-1.5 text-xs text-j-warn"
                  >
                    归一化权重
                  </button>
                ) : null}
              </div>

              <div className="mt-3 flex gap-2">
                <input
                  value={newPortfolioName}
                  onChange={(e) => setNewPortfolioName(e.target.value)}
                  placeholder="新组合名称"
                  aria-label="新组合名称"
                  className="rounded-lg border border-outline-variant px-3 py-1.5 text-sm"
                />
                <button
                  type="button"
                  className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary"
                  onClick={() => {
                    if (newPortfolioName.trim()) {
                      createPortfolio(newPortfolioName.trim());
                      setNewPortfolioName("");
                    }
                  }}
                >
                  创建研究组合
                </button>
              </div>

              <div className="mt-4 flex gap-2">
                {(
                  [
                    ["holdings", "持仓"],
                    ["top", "重仓"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSubTab(id)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      subTab === id
                        ? "bg-primary-fixed text-primary"
                        : "text-on-surface-variant hover:bg-surface-container-low"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="mt-4">
                {subTab === "holdings" && (
                  <HoldingsTable
                    rows={rows}
                    showReferenceCost
                    onRemove={(tsCode) => removePortfolioHolding(portfolio.id, tsCode)}
                    onResearch={researchHolding}
                  />
                )}
                {subTab === "top" && (
                  <div className="space-y-2">
                    {top.map((h, i) => (
                      <div
                        key={h.tsCode}
                        className="flex items-center justify-between rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-outline">#{i + 1}</span>
                          <span className="font-mono text-xs font-semibold text-primary">
                            {h.tsCode}
                          </span>
                          <span className="text-sm">{h.name}</span>
                        </div>
                        <span className="font-mono text-xs">¥{h.value.toFixed(0)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {mainTab === "watchlist" && (
            <div className="mt-4">
              <WatchlistTable
                items={watchlist}
                onRemove={(ticker) =>
                  toggleWatchlist({
                    ticker,
                    name: "",
                    changePct: 0,
                    price: 0,
                  })
                }
                onResearch={researchWatchlist}
              />
            </div>
          )}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-surface via-surface/95 to-transparent px-4 pb-5 pt-10">
        <div className="pointer-events-auto">
          <GlobalAskBar inheritContext={false} />
        </div>
      </div>
    </div>
  );
}
