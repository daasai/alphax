import { AlertsCard } from "@/components/dashboard/AlertsCard";
import { HoldingsHeatmap } from "@/components/dashboard/HoldingsHeatmap";
import { MarketTicker } from "@/components/dashboard/MarketTicker";
import { NewsCard } from "@/components/dashboard/NewsCard";
import { PortfolioValueCard } from "@/components/dashboard/PortfolioValueCard";
import { PortfolioVsMarketCard } from "@/components/dashboard/PortfolioVsMarketCard";
import { PremiumUpsell } from "@/components/dashboard/PremiumUpsell";
import { SuggestionChips } from "@/components/dashboard/SuggestionChips";
import { USER_NAME } from "@/lib/mockData";

export default function DashboardPage() {
  return (
    <div className="flex h-full flex-col">
      <div className="custom-scrollbar flex-1 overflow-y-auto px-4 py-6 pb-36 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-5xl">
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">
            2026 年 8 月 4 日星期二
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight text-on-surface">
              欢迎回来，{USER_NAME}！
            </h1>
            <span className="rounded-full bg-secondary-container px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-on-secondary-container">
              免费版
            </span>
          </div>

          <div className="mt-5">
            <MarketTicker />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            <PortfolioValueCard />
            <PortfolioVsMarketCard />
            <AlertsCard />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <HoldingsHeatmap />
            </div>
            <div className="flex flex-col gap-3 lg:col-span-2">
              <PremiumUpsell />
              <NewsCard />
            </div>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-surface via-surface/95 to-transparent px-4 pb-5 pt-10">
        <div className="pointer-events-auto">
          <SuggestionChips />
        </div>
      </div>
    </div>
  );
}
