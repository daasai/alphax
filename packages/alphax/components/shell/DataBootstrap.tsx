"use client";

import { useAppStore } from "@/lib/store";
import { deriveHistory } from "@/lib/history/derive";
import { DEFAULT_NOTIFY_SETTINGS, type NotifySettings } from "@/lib/notifications/settings";
import type { MonitorCondition } from "@alpha/alphabase/alerts/types";
import type { Conversation, ResearchPortfolio, SavedSearch, WatchlistItem } from "@/lib/types";

interface DbHolding {
  tsCode: string;
  name: string;
  weight?: number | null;
  quantity?: number | null;
  referenceCost?: number | null;
}

interface DbPortfolio {
  id: string;
  name: string;
  isActive: boolean;
  isConfirmed: boolean;
  holdings: DbHolding[];
  createdAt: string;
  updatedAt: string;
}

interface DbWatchlistItem {
  tsCode: string;
  name: string;
}

interface Props {
  userName: string;
  portfolios: DbPortfolio[];
  watchlist: DbWatchlistItem[];
  conversations: Conversation[];
  savedSearches: SavedSearch[];
  monitorConditions: MonitorCondition[];
  notifySettings: NotifySettings;
}

function mapPortfolios(portfolios: DbPortfolio[]): ResearchPortfolio[] {
  return portfolios.map((p) => ({
    id: p.id,
    name: p.name,
    isActive: p.isActive,
    isConfirmed: p.isConfirmed,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    holdings: p.holdings.map((h) => ({
      tsCode: h.tsCode,
      name: h.name,
      weight: h.weight ?? undefined,
      quantity: h.quantity ?? undefined,
      referenceCost: h.referenceCost ?? undefined,
      mode: h.quantity != null ? ("quantity" as const) : ("weight" as const),
    })),
  }));
}

/**
 * Seed the client store during render (not useEffect) so the first paint
 * matches SSR and does not flash empty/mock user data.
 */
export function DataBootstrap({
  userName,
  portfolios,
  watchlist,
  conversations,
  savedSearches,
  monitorConditions,
  notifySettings,
}: Props) {
  const sig = [
    userName,
    portfolios.map((p) => p.id).join(","),
    watchlist.map((w) => w.tsCode).join(","),
    conversations.map((c) => c.id).join(","),
    savedSearches.map((s) => s.id).join(","),
    monitorConditions.map((c) => c.id).join(","),
  ].join("|");

  if (useAppStore.getState().bootstrapSig !== sig) {
    const mappedPortfolios = mapPortfolios(portfolios);
    const mappedWatchlist: WatchlistItem[] = watchlist.map((w) => ({
      tsCode: w.tsCode,
      ticker: w.tsCode,
      name: w.name,
    }));
    useAppStore.getState().hydrateUserData({
      userName,
      portfolios: mappedPortfolios,
      watchlist: mappedWatchlist,
      conversations,
      savedSearches,
      monitorConditions,
      notifySettings: { ...DEFAULT_NOTIFY_SETTINGS, ...notifySettings },
      sig,
    });
    // Keep derived history in sync even if hydrateUserData is a no-op after HMR.
    const state = useAppStore.getState();
    if (state.history.length === 0 && (conversations.length || savedSearches.length)) {
      useAppStore.setState({
        history: deriveHistory(conversations, savedSearches),
      });
    }
  }

  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem("alphax-reference-magnifi");
    } catch {
      /* ignore */
    }
  }

  return null;
}
