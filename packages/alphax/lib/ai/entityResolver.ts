import type { MarketData } from "@alpha/alphabase/domain/contracts";
import type { SecurityRef } from "@alpha/alphabase/domain/types";

const CODE_RE = /\b(\d{6})(?:\.(SH|SZ|BJ))?\b/i;

export async function resolveSecurityMention(
  text: string,
  market: MarketData,
): Promise<{ matches: SecurityRef[]; ambiguous: boolean }> {
  const codeMatch = text.match(CODE_RE);
  if (codeMatch) {
    const symbol = codeMatch[1];
    const exchange = codeMatch[2]?.toUpperCase();
    const hits = await market.searchSecurities(symbol);
    const exact = hits.filter((h) => {
      if (h.symbol !== symbol) return false;
      if (!exchange) return true;
      return h.tsCode.endsWith(`.${exchange}`);
    });
    if (exact.length === 1) return { matches: exact, ambiguous: false };
    if (exact.length > 1) return { matches: exact.slice(0, 5), ambiguous: true };
  }

  // Prefer longer Chinese names first
  const candidates = await market.searchSecurities("");
  const named = candidates
    .filter((c) => c.name && text.includes(c.name))
    .sort((a, b) => b.name.length - a.name.length);
  if (named.length === 1) return { matches: named, ambiguous: false };
  if (named.length > 1) return { matches: named.slice(0, 5), ambiguous: true };

  // Fuzzy search on leftover tokens
  const token = text.replace(/[^\u4e00-\u9fa5A-Za-z0-9]/g, " ").trim().split(/\s+/)[0];
  if (token && token.length >= 2) {
    const hits = await market.searchSecurities(token);
    if (hits.length === 1) return { matches: hits, ambiguous: false };
    if (hits.length > 1) return { matches: hits.slice(0, 5), ambiguous: true };
  }

  return { matches: [], ambiguous: false };
}
