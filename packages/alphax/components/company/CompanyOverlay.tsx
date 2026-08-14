"use client";

import { useEffect, useMemo, useState } from "react";
import { resolveRelations } from "@/lib/company";
import { visibleTabs, type CompanyTabId, type CompanyTabMeta } from "@alpha/alphabase/company/types";
import { useAppStore } from "@/lib/store";
import { useActiveHoldings } from "@/lib/hooks/useActiveHoldings";
import { CompanyEmptyState } from "./CompanyEmptyState";
import { CompanyHeader } from "./CompanyHeader";
import { CompanyPager } from "./CompanyPager";
import { CompanyLoadingState } from "./CompanyLoadingState";
import { BasicsTab } from "./tabs/BasicsTab";
import { BottomLineTab } from "./tabs/BottomLineTab";
import { EstimatesTab } from "./tabs/EstimatesTab";
import { FinancialsTab } from "./tabs/FinancialsTab";
import { HealthTab } from "./tabs/HealthTab";
import { NewsTab } from "./tabs/NewsTab";
import { OwnershipTab } from "./tabs/OwnershipTab";
import { PerformanceTab } from "./tabs/PerformanceTab";
import { PositionTab } from "./tabs/PositionTab";
import { RatingsTab } from "./tabs/RatingsTab";
import type { CompanyProfile } from "@alpha/alphabase/company/types";
import type { PortfolioHolding, WatchlistItem } from "@/lib/types";

const TAB_COMPONENTS: Record<
  CompanyTabId,
  (props: { profile: CompanyProfile; tabMeta: CompanyTabMeta }) => React.ReactElement
> = {
  bottomLine: BottomLineTab,
  position: PositionTab,
  performance: PerformanceTab,
  basics: BasicsTab,
  news: NewsTab,
  financials: FinancialsTab,
  ratings: RatingsTab,
  estimates: EstimatesTab,
  ownership: OwnershipTab,
  health: HealthTab,
};

export function CompanyOverlay() {
  const tsCode = useAppStore((s) => s.companyOverlay);
  const companyTab = useAppStore((s) => s.companyTab);
  const setCompanyTab = useAppStore((s) => s.setCompanyTab);
  const closeCompany = useAppStore((s) => s.closeCompany);
  const watchlist = useAppStore((s) => s.watchlist);
  const portfolioHoldings = useActiveHoldings();
  const toggleWatchlist = useAppStore((s) => s.toggleWatchlist);

  useEffect(() => {
    if (!tsCode) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeCompany();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tsCode, closeCompany]);

  if (!tsCode) return null;

  return (
    <CompanyOverlayPanel
      key={tsCode}
      tsCode={tsCode}
      companyTab={companyTab}
      setCompanyTab={setCompanyTab}
      closeCompany={closeCompany}
      watchlist={watchlist}
      portfolioHoldings={portfolioHoldings}
      toggleWatchlist={toggleWatchlist}
    />
  );
}

function CompanyOverlayPanel({
  tsCode,
  companyTab,
  setCompanyTab,
  closeCompany,
  watchlist,
  portfolioHoldings,
  toggleWatchlist,
}: {
  tsCode: string;
  companyTab: string;
  setCompanyTab: (tab: string) => void;
  closeCompany: () => void;
  watchlist: WatchlistItem[];
  portfolioHoldings: Pick<PortfolioHolding, "tsCode">[];
  toggleWatchlist: (item: WatchlistItem) => void;
}) {
  // Remount via key={tsCode} resets these — no sync setState in the effect body.
  const [profile, setProfile] = useState<CompanyProfile | undefined>();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    void fetch(`/api/company/${encodeURIComponent(tsCode)}`, {
      credentials: "same-origin",
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`company ${res.status}`);
        return (await res.json()) as CompanyProfile;
      })
      .then((p) => {
        if (controller.signal.aborted) return;
        setProfile(p);
        setLoadError(false);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setProfile(undefined);
        setLoadError(true);
        setLoading(false);
        if (process.env.NODE_ENV === "development") {
          console.warn("[CompanyOverlay] profile load failed", tsCode, err);
        }
      });
    return () => {
      controller.abort();
    };
  }, [tsCode]);

  const relations = useMemo(
    () => resolveRelations(tsCode, watchlist, portfolioHoldings),
    [tsCode, watchlist, portfolioHoldings],
  );
  const tabs = useMemo(() => visibleTabs(relations), [relations]);

  const following = relations.includes("following");
  const fallbackName = watchlist.find((w) => w.ticker === tsCode)?.name;
  const activeTab = tabs.find((t) => t.id === companyTab) ?? tabs[0];
  const ActiveComponent = TAB_COMPONENTS[activeTab.id];

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      <button
        type="button"
        aria-label="关闭个股页遮罩"
        onClick={closeCompany}
        className="absolute inset-0 bg-inverse-surface/40"
      />

      <div className="relative flex h-full w-full max-w-3xl flex-col bg-surface shadow-2xl">
        <CompanyHeader
          identity={
            profile?.identity ?? {
              tsCode,
              name: fallbackName ?? tsCode,
              sector: "—",
              industry: "—",
              exchangeLabel: "—",
              website: "",
              marketStatus: "closed",
              updatedAt: "—",
              asOf: "—",
              marketCap: "—",
              price: 0,
              changeAbs: 0,
              changePct: 0,
              priceUnavailable: true,
            }
          }
          relations={relations}
          following={following}
          onToggleWatchlist={() =>
            toggleWatchlist({
              ticker: tsCode,
              name: profile?.identity.name ?? fallbackName ?? tsCode,
              price: profile?.identity.price ?? 0,
              changePct: profile?.identity.changePct ?? 0,
            })
          }
          onClose={closeCompany}
        />

        {profile ? (
          <nav
            aria-label="个股页分区"
            className="flex gap-1 overflow-x-auto border-b border-outline-variant bg-surface-container-lowest px-5"
          >
            {tabs.map((t) => {
              const active = t.id === activeTab.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => setCompanyTab(t.id)}
                  className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-primary text-primary"
                      : "border-transparent text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </nav>
        ) : null}

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {loading ? (
            <CompanyLoadingState tsCode={tsCode} name={fallbackName} />
          ) : profile ? (
            <>
              <ActiveComponent profile={profile} tabMeta={activeTab} />
              <CompanyPager tabs={tabs} activeId={activeTab.id} onNavigate={setCompanyTab} />
            </>
          ) : (
            <CompanyEmptyState tsCode={tsCode} name={fallbackName} failed={loadError} />
          )}
        </div>
      </div>
    </div>
  );
}
