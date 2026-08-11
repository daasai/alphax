"use client";

import { useAppStore } from "@/lib/store";
import type { PortfolioHolding } from "@/lib/types";
import { EMPTY_HOLDINGS } from "@/lib/constants/empty";

/** Active portfolio holdings with a stable empty-array reference. */
export function useActiveHoldings(): PortfolioHolding[] {
  return useAppStore((s) => s.getActivePortfolio()?.holdings ?? EMPTY_HOLDINGS);
}
