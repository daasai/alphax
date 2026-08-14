"use client";

import { useMemo, useState } from "react";
import { AccountsList } from "@/components/investments/AccountsList";
import { AccountSelector } from "@/components/investments/AccountSelector";
import { AddHoldingDialog } from "@/components/investments/AddHoldingDialog";
import {
  AddInvestmentsDialog,
  type AddInvestmentsChoice,
} from "@/components/investments/AddInvestmentsDialog";
import { AddTickerDialog } from "@/components/investments/AddTickerDialog";
import { CreatePortfolioDialog } from "@/components/investments/CreatePortfolioDialog";
import { HoldingsHeatmap } from "@/components/investments/HoldingsHeatmap";
import { HoldingsTable } from "@/components/investments/HoldingsTable";
import { SummaryCards } from "@/components/investments/SummaryCards";
import { TopPositions } from "@/components/investments/TopPositions";
import { VirtualPortfolios } from "@/components/investments/VirtualPortfolios";
import { WatchlistTable } from "@/components/investments/WatchlistTable";
import {
  type HoldingRow,
  buildRowsForPortfolios,
  getQuote,
  mergeQuotes,
  summarizePortfolio,
} from "@/components/investments/model";
import { DisclaimerBlock } from "@/components/common/Disclaimer";
import { ImportWizard } from "@/components/import/ImportWizard";
import { GlobalAskBar } from "@/components/shell/GlobalAskBar";
import { useMarketStatus } from "@/lib/hooks/useMarketStatus";
import { RESEARCH_SIMULATION_LABEL } from "@/lib/uiConstants";
import { useLiveQuotes } from "@/lib/hooks/useLiveQuotes";
import { normalizeWeights } from "@/lib/portfolios";
import { stockNarrativeAsk } from "@/lib/stockNarrative";
import { useAppStore } from "@/lib/store";
import { useAskSubmit } from "@/lib/useAskSubmit";
import type { PortfolioHolding } from "@/lib/types";

type MainTab = "accounts" | "portfolios" | "watchlist";
type SubTab = "accounts" | "holdings" | "top";
type Dialog = "addInvestments" | "addHolding" | "createPortfolio" | "addTicker";

const MAIN_TABS: { id: MainTab; label: string }[] = [
  { id: "accounts", label: "账户与持仓" },
  { id: "portfolios", label: "虚拟组合" },
  { id: "watchlist", label: "自选" },
];

const SUB_TABS: { id: SubTab; label: string }[] = [
  { id: "accounts", label: "组合账户" },
  { id: "holdings", label: "持仓" },
  { id: "top", label: "重仓标的" },
];

export default function InvestmentsPage() {
  const userName = useAppStore((s) => s.userName) || "用户";
  const [refreshing, setRefreshing] = useState(false);
  const [mainTab, setMainTab] = useState<MainTab>("accounts");
  const [subTab, setSubTab] = useState<SubTab>("accounts");
  const [view, setView] = useState<"table" | "heatmap">("table");
  const [moveFilter, setMoveFilter] = useState<"all" | "gainers" | "decliners">("all");
  const [typeFilter, setTypeFilter] = useState<"positions" | "all">("positions");
  const [scope, setScope] = useState("all");
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  const portfolios = useAppStore((s) => s.portfolios);
  const activePortfolioId = useAppStore((s) => s.activePortfolioId);
  const watchlist = useAppStore((s) => s.watchlist);
  const setActivePortfolio = useAppStore((s) => s.setActivePortfolio);
  const createPortfolio = useAppStore((s) => s.createPortfolio);
  const deletePortfolio = useAppStore((s) => s.deletePortfolio);
  const addPortfolioHolding = useAppStore((s) => s.addPortfolioHolding);
  const removePortfolioHolding = useAppStore((s) => s.removePortfolioHolding);
  const toggleWatchlist = useAppStore((s) => s.toggleWatchlist);
  const getWeightValidation = useAppStore((s) => s.getWeightValidation);
  const openCompany = useAppStore((s) => s.openCompany);
  const { submit } = useAskSubmit();

  const activePortfolio =
    portfolios.find((p) => p.id === activePortfolioId) ?? portfolios[0];
  const validation = getWeightValidation(activePortfolio?.id);

  const scopedPortfolios = useMemo(
    () => (scope === "all" ? portfolios : portfolios.filter((p) => p.id === scope)),
    [portfolios, scope],
  );

  const quoteCodes = useMemo(() => {
    const codes = new Set<string>();
    portfolios.forEach((p) => p.holdings.forEach((h) => codes.add(h.tsCode)));
    watchlist.forEach((w) => {
      const code = w.ticker || w.tsCode;
      if (code) codes.add(code);
    });
    return [...codes];
  }, [portfolios, watchlist]);

  const { quotes, loading: quotesLoading, refresh: refreshLiveQuotes } = useLiveQuotes(quoteCodes);
  const marketStatus = useMarketStatus();

  // Merge during render (not useEffect): buildRows/getQuote read a module Map.
  // If we only merge in an effect, the first paint after quotes arrive still
  // sees an empty cache and never re-renders — "3 个标的暂无行情" with live API.
  const scopedRows = useMemo(() => {
    mergeQuotes(quotes);
    return buildRowsForPortfolios(scopedPortfolios);
  }, [scopedPortfolios, quotes]);

  const summaries = useMemo(() => {
    mergeQuotes(quotes);
    return portfolios.map(summarizePortfolio);
  }, [portfolios, quotes]);

  const rows = useMemo(() => {
    return scopedRows.filter((r) => {
      if (typeFilter === "positions" && r.weight <= 0) return false;
      if (moveFilter === "gainers") return (r.quote?.changePct ?? 0) > 0;
      if (moveFilter === "decliners") return (r.quote?.changePct ?? 0) < 0;
      return true;
    });
  }, [scopedRows, typeFilter, moveFilter]);

  const totals = useMemo(() => {
    const value = scopedRows.reduce((acc, r) => acc + r.value, 0);
    const dayChangeValue = scopedRows.reduce(
      (acc, r) => acc + (r.dayChangeValue ?? 0),
      0,
    );
    const returnValue = scopedRows.reduce((acc, r) => acc + (r.returnValue ?? 0), 0);
    const costValue = scopedRows.reduce((acc, r) => acc + (r.costValue ?? 0), 0);
    return {
      value,
      dayChangeValue,
      dayChangePct: value ? (dayChangeValue / value) * 100 : 0,
      returnValue,
      returnPct: costValue ? (returnValue / costValue) * 100 : 0,
      holdingCount: scopedRows.length,
      portfolioCount: scopedPortfolios.length,
      missingQuotes: scopedRows.filter((r) => !r.quote).length,
    };
  }, [scopedRows, scopedPortfolios]);

  const ownedTickers = useMemo(
    () => new Set(portfolios.flatMap((p) => p.holdings.map((h) => h.tsCode))),
    [portfolios],
  );

  const loading = refreshing || quotesLoading;

  function refreshQuotes() {
    setRefreshing(true);
    void refreshLiveQuotes().finally(() => setRefreshing(false));
  }

  /** 对话式路径：持仓行 / 重仓行 / 热力图块 → 个股五段叙述（须命中 NARRATIVE_CUES） */
  function askAboutHolding(row: HoldingRow) {
    void submit(stockNarrativeAsk(row.name));
  }

  function askAboutPortfolio(name: string) {
    void submit(`回顾研究组合「${name}」的表现与归因`);
  }

  function handleNormalize() {
    if (!activePortfolio) return;
    normalizeWeights(activePortfolio.holdings).forEach((h) =>
      addPortfolioHolding(activePortfolio.id, h),
    );
  }

  function handleAddHolding(holding: PortfolioHolding) {
    if (!activePortfolio) return;
    addPortfolioHolding(activePortfolio.id, holding);
    setDialog(null);
  }

  function handleCreatePortfolio(name: string, holdings: PortfolioHolding[]) {
    const id = createPortfolio(name);
    holdings.forEach((h) => addPortfolioHolding(id, h));
    setDialog(null);
    setMainTab("accounts");
    setSubTab("holdings");
  }

  function handleWizardChoice(choice: AddInvestmentsChoice) {
    if (choice === "manual") setDialog("addHolding");
    else if (choice === "newPortfolio") setDialog("createPortfolio");
    else if (choice === "import") {
      setDialog(null);
      setImportOpen(true);
    } else {
      setDialog(null);
      void submit("帮我把持仓录入成一个研究组合，我按顺序报代码和权重");
    }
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

          <SummaryCards
            totals={totals}
            loading={quotesLoading && scopedRows.length === 0}
            refreshing={refreshing}
            onRefresh={refreshQuotes}
          />

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <AccountSelector
              options={portfolios.map((p) => ({ id: p.id, name: p.name }))}
              value={scope}
              onChange={setScope}
            />
            <button
              type="button"
              onClick={() => setDialog("addInvestments")}
              className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-on-primary"
            >
              录入持仓
            </button>
            <button
              type="button"
              onClick={() => setImportOpen(true)}
              className="rounded-full border border-outline-variant px-4 py-1.5 text-xs font-semibold text-on-surface-variant hover:border-primary/40 hover:text-primary"
            >
              导入组合
            </button>
            <span className="text-[11px] text-on-surface-variant">
              {marketStatus.label} · 行情截至 {marketStatus.asOf}
            </span>
          </div>

          <div className="mt-5 flex gap-4 border-b border-outline-variant/60">
            {MAIN_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setMainTab(t.id)}
                aria-current={mainTab === t.id ? "page" : undefined}
                className={`pb-2 text-sm font-semibold ${
                  mainTab === t.id
                    ? "border-b-2 border-primary text-primary"
                    : "text-on-surface-variant"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {mainTab === "accounts" && (
            <>
              <div className="mt-4 flex flex-wrap gap-2">
                {SUB_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSubTab(t.id)}
                    aria-pressed={subTab === t.id}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      subTab === t.id
                        ? "bg-primary-fixed text-primary"
                        : "text-on-surface-variant hover:bg-surface-container-low"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="mt-4">
                {subTab === "accounts" && (
                  <AccountsList
                    summaries={summaries}
                    activeId={activePortfolioId}
                    loading={loading}
                    onSelect={setActivePortfolio}
                    onAsk={(s) => askAboutPortfolio(s.name)}
                    onDelete={
                      portfolios.length > 1 ? (id) => deletePortfolio(id) : undefined
                    }
                    onCreate={() => setDialog("createPortfolio")}
                  />
                )}

                {subTab === "holdings" && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="inline-flex overflow-hidden rounded-full border border-outline-variant">
                        {(
                          [
                            ["table", "表格"],
                            ["heatmap", "热力图"],
                          ] as const
                        ).map(([id, label]) => (
                          <button
                            key={id}
                            type="button"
                            aria-pressed={view === id}
                            onClick={() => setView(id)}
                            className={`px-3 py-1 text-xs font-semibold ${
                              view === id
                                ? "bg-primary text-on-primary"
                                : "text-on-surface-variant hover:bg-surface-container"
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>

                      <label className="text-xs text-on-surface-variant">
                        涨跌
                        <select
                          aria-label="涨跌筛选"
                          value={moveFilter}
                          onChange={(e) =>
                            setMoveFilter(
                              e.target.value as "all" | "gainers" | "decliners",
                            )
                          }
                          className="ml-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 py-1 text-xs text-on-surface outline-none focus:border-primary"
                        >
                          <option value="all">全部</option>
                          <option value="gainers">上涨</option>
                          <option value="decliners">下跌</option>
                        </select>
                      </label>

                      <label className="text-xs text-on-surface-variant">
                        类型
                        <select
                          aria-label="类型筛选"
                          value={typeFilter}
                          onChange={(e) =>
                            setTypeFilter(e.target.value as "positions" | "all")
                          }
                          className="ml-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 py-1 text-xs text-on-surface outline-none focus:border-primary"
                        >
                          <option value="positions">仅有权重的持仓</option>
                          <option value="all">全部条目</option>
                        </select>
                      </label>

                      <AccountSelector
                        options={portfolios.map((p) => ({ id: p.id, name: p.name }))}
                        value={scope}
                        onChange={setScope}
                        label="持仓组合范围"
                      />

                      <button
                        type="button"
                        onClick={() => setDialog("addInvestments")}
                        className="rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary"
                      >
                        录入持仓
                      </button>
                    </div>

                    {view === "table" ? (
                      <HoldingsTable
                        rows={rows}
                        loading={loading}
                        validation={validation}
                        onAsk={askAboutHolding}
                        onNormalize={handleNormalize}
                        onAddHolding={() => setDialog("addHolding")}
                        onWatch={(row) =>
                          toggleWatchlist({
                            ticker: row.tsCode,
                            name: row.name,
                            price: row.quote?.price ?? 0,
                            changePct: row.quote?.changePct ?? 0,
                          })
                        }
                        onRemove={(row) =>
                          removePortfolioHolding(row.portfolioId, row.tsCode)
                        }
                      />
                    ) : (
                      <HoldingsHeatmap rows={rows} onAsk={askAboutHolding} />
                    )}
                  </div>
                )}

                {subTab === "top" && (
                  <TopPositions
                    rows={rows}
                    loading={loading}
                    onAsk={askAboutHolding}
                  />
                )}
              </div>
            </>
          )}

          {mainTab === "portfolios" && (
            <div className="mt-4">
              <VirtualPortfolios
                summaries={summaries}
                activeId={activePortfolioId}
                loading={loading}
                refreshing={refreshing}
                onRefresh={refreshQuotes}
                onSelect={setActivePortfolio}
                onAsk={(s) => askAboutPortfolio(s.name)}
                onDelete={(id) => deletePortfolio(id)}
                onCreateByConversation={() => void submit("创建虚拟组合")}
                onCreateByForm={() => setDialog("createPortfolio")}
              />
            </div>
          )}

          {mainTab === "watchlist" && (
            <div className="mt-4">
              <WatchlistTable
                items={watchlist}
                userName={userName}
                ownedTickers={ownedTickers}
                loading={loading}
                onOpenCompany={(tsCode) => openCompany(tsCode)}
                onAsk={(item) =>
                  void submit(
                    `在决定是否调整 ${item.name}（${item.ticker}）之前，我需要核对哪些事实？`,
                  )
                }
                onRemove={(ticker) => {
                  const item = watchlist.find((w) => w.ticker === ticker);
                  if (item) toggleWatchlist(item);
                }}
                onAddTicker={() => setDialog("addTicker")}
              />
            </div>
          )}

          <DisclaimerBlock
            kinds={["positionEstimate"]}
            asOf={marketStatus.asOf}
            providers={["Tushare 行情快照", "手工录入的研究权重"]}
          />
        </div>
      </div>

      {dialog === "addInvestments" && (
        <AddInvestmentsDialog
          onClose={() => setDialog(null)}
          onContinue={handleWizardChoice}
        />
      )}

      {dialog === "addHolding" && activePortfolio && (
        <AddHoldingDialog
          portfolioName={activePortfolio.name}
          holdings={activePortfolio.holdings}
          onClose={() => setDialog(null)}
          onAdd={handleAddHolding}
        />
      )}

      {dialog === "createPortfolio" && (
        <CreatePortfolioDialog
          onClose={() => setDialog(null)}
          onCreate={handleCreatePortfolio}
        />
      )}

      {dialog === "addTicker" && (
        <AddTickerDialog
          existing={watchlist.map((w) => w.ticker)}
          onClose={() => setDialog(null)}
          onAdd={(security) => {
            const quote = getQuote(security.tsCode);
            toggleWatchlist({
              ticker: security.tsCode,
              name: security.name,
              price: quote?.price ?? 0,
              changePct: quote?.changePct ?? 0,
            });
            setDialog(null);
          }}
        />
      )}

      <ImportWizard
        open={importOpen}
        onClose={() => setImportOpen(false)}
        source="投资页"
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-surface via-surface/95 to-transparent px-4 pb-5 pt-10">
        <div className="pointer-events-auto">
          <GlobalAskBar inheritContext={false} />
        </div>
      </div>
    </div>
  );
}
