# Architecture Audit — Sprint 5 (Final)

**Date:** 2026-08-10  
**Scope:** `alpha/`（仓库根，原 `reference-magnifi` 已扁平化至此）  
**Standards:** `CONTEXT.md`, `docs/spec/Alpha-产品Spec-v0.1.md` §5/§8.2/§9, ADR-0001/0002/0003

## Summary

All planned sprints (0–5) are implemented. Production code no longer imports mock seed holdings/watchlist; user state persists to SQLite via Prisma; market data flows through `/api/market/*`; research and AI surfaces consume real or fixture-backed APIs.

## Findings & Fixes

### 1. `mockData.ts` mixed concerns (fixed)

| Category | Before | After |
|---|---|---|
| UI copy | `lib/mockData.ts` | `lib/uiConstants.ts` |
| Demo seed | `lib/mockData.ts` | `fixtures/seed/demoData.ts` (tests only) |
| Legacy re-export | — | `lib/mockData.ts` thin re-export |

**Production imports of `mockData`:** 0.

### 2. Module boundary violations (fixed)

| File | Fix |
|---|---|
| `components/investments/model.ts` | Static catalog for fallback names; quotes via `mergeQuotes()` + API |
| `app/investments/page.tsx` | `useSession().user.name`, `useLiveQuotes`, `useMarketStatus` |
| `components/trade/SecurityPickerPanel.tsx` | `useAppStore` portfolios + watchlist |
| `CreatePortfolioDialog` / `AddHoldingDialog` | `useSecuritySearch` dynamic search |
| `WatchlistTable` | `useLiveQuotes` for price/changePct |

### 3. Store ↔ API sync (fixed)

Portfolio and watchlist mutations in `lib/store.ts` fire-and-forget sync via `lib/store/persist.ts`:

- Create / rename / delete / set active portfolio
- Add / update / remove holdings
- Toggle watchlist

### 4. Domain layer (partial)

Spec §8.2 types added in `lib/domain/types.ts` and contracts in `lib/domain/contracts.ts`. Prisma implementations for judgment/review/monitor workflows remain P1 follow-up.

### 5. Outstanding items (acceptable for seed release)

| Item | Severity | Notes |
|---|---|---|
| `lib/mockData.ts` demo cards (`RESEARCH_CARDS`, etc.) | Low | Search/research surfaces partially migrated |
| `app/stock/` vs `company` naming | Low | Rename deferred |
| `WATCH_META` static volume/range in `model.ts` | Low | Price/change live; volume/range still fixture fallback |
| Trade page | N/A | Product boundary — not broker-connected |
| Payment / upgrade flow | N/A | Seed period uses「申请内测」only |

### 6. ADR compliance

| ADR | Status |
|---|---|
| ADR-0001 Tushare boundary | Compliant |
| ADR-0002 copy gate | Compliant — `npm run check:copy` |
| ADR-0003 commercial use | Documented — Tushare 商用已确认 |

## Verification

```bash
npm test
npm run build
npm run test:e2e   # port 3021
```

## File map

```
prisma/schema.prisma          # User, Portfolio, Holding, Watchlist, Conversation, Alert
lib/auth.ts                   # NextAuth + WeChat + test mode
lib/store/persist.ts          # API sync helpers
lib/hooks/useLiveQuotes.ts    # Real-time quote polling
lib/hooks/useMarketStatus.ts  # Market open/closed from API
lib/hooks/useSecuritySearch.ts
lib/uiConstants.ts            # UI copy
fixtures/seed/demoData.ts     # Test-only seed
```
