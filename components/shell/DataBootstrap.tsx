"use client";

import { useEffect } from "react";
import { useAppStore } from "@/lib/store";
import type { Conversation, ResearchPortfolio, WatchlistItem } from "@/lib/types";

// Raw DB shape (Prisma serialized)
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
  portfolios: DbPortfolio[];
  watchlist: DbWatchlistItem[];
  conversations: Conversation[];
}

/**
 * Hydrates the Zustand store with server-fetched user data after login.
 */
export function DataBootstrap({ portfolios, watchlist, conversations }: Props) {
  const setPortfolios = useAppStore((s) => s.setPortfolios);
  const setWatchlist = useAppStore((s) => s.setWatchlist);
  const setConversations = useAppStore((s) => s.setConversations);

  useEffect(() => {
    const mappedPortfolios: ResearchPortfolio[] = portfolios.map((p) => ({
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

    const mappedWatchlist: WatchlistItem[] = watchlist.map((w) => ({
      tsCode: w.tsCode,
      ticker: w.tsCode,
      name: w.name,
    }));

    setPortfolios(mappedPortfolios);
    setWatchlist(mappedWatchlist);
    setConversations(conversations);
  }, [portfolios, watchlist, conversations, setPortfolios, setWatchlist, setConversations]);

  return null;
}
