import { AlertsCard } from "@/components/dashboard/AlertsCard";
import { HoldingsHeatmap } from "@/components/dashboard/HoldingsHeatmap";
import { HoldingsTicker } from "@/components/dashboard/HoldingsTicker";
import { MarketTicker } from "@/components/dashboard/MarketTicker";
import { NewsCard } from "@/components/dashboard/NewsCard";
import { PortfolioValueCard } from "@/components/dashboard/PortfolioValueCard";
import { PortfolioVsMarketCard } from "@/components/dashboard/PortfolioVsMarketCard";
import { PremiumUpsell } from "@/components/dashboard/PremiumUpsell";
import { SuggestionChips } from "@/components/dashboard/SuggestionChips";
import { DashboardGreeting } from "@/components/dashboard/DashboardGreeting";
import { auth } from "@/lib/auth";

export default async function DashboardPage() {
  const session = await auth();
  const userName = session?.user?.name?.trim() || "用户";

  const today = new Date().toLocaleDateString("zh-CN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="flex h-full flex-col">
      <div className="custom-scrollbar flex-1 overflow-y-auto px-4 py-6 pb-36 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-5xl">
          <div data-testid="timestamp" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">
            {today}
          </div>
          <DashboardGreeting userName={userName} />

          <div className="mt-5">
            <MarketTicker />
          </div>

          <div className="mt-4">
            <HoldingsTicker />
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
