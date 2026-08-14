import type { PortfolioHolding } from "@/lib/types";

/** Stable empty array for selectors — never use inline `?? []` in Zustand/useEffect deps. */
export const EMPTY_HOLDINGS: PortfolioHolding[] = [];
