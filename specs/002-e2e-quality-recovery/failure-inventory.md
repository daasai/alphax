# Failure Inventory: Feature 002

**Observed run**: 2026-08-17, Node 24.19.0, Fixture mode

**Full result**: 47 total; 24 passed; 23 failed; 0 skipped

**Evidence**: `artifacts/agentic/001-agentic-coding-scaffold/verify-full.json` and `packages/alphax/test-results/`

## FC-LOCALSTORAGE — 13 tests

**Status**: diagnosed

**Root cause**: `investments.spec.ts` calls `resetClientStore(page)` while the page is still `about:blank`. Accessing localStorage without an application origin raises `SecurityError`, so every Investments scenario fails before its first business assertion.

**Reproduction**:

```bash
npm run test:e2e -w alphax -- e2e/investments.spec.ts
```

**Affected tests**:

1. research portfolio page shows simulation label and A-share holdings
2. three primary tabs follow the transcript hierarchy
3. portfolio creation and weight validation
4. holdings table search and sort
5. holdings heatmap renders with grouping and colour controls
6. watchlist tab is independent of portfolio
7. holdings row opens a conversation, watchlist name opens the company overlay
8. add ticker dialog exposes the four transcript elements
9. investments picker adds removable context chips
10. my asks template sends prompt immediately
11. custom ask save and delete
12. import wizard opens from investments page
13. portfolio replay ask shows attribution and boundary

## FC-GOLDEN-CONTRACT — 3 tests

**Status**: diagnosed; accepted behavior evidence pending implementation

**Reproduction**:

```bash
npm run test:e2e -w alphax -- e2e/golden-paths.spec.ts
```

| Test | Observed evidence | Diagnosis |
|---|---|---|
| guide me from search asks clarification with research follow-ups | Search page has current start cards but no `引导式筛选` button | Stale entry expectation; preserve the guided research capability through a current supported entry |
| notifications support read vs review and manual refresh | Refresh completes into a valid empty state | Missing deterministic alert precondition; timeout cannot create data |
| research card opens scoped disclosure conversation | Research page states disclosures appear after portfolio/watchlist setup | Missing associated-company precondition; the requested disclosure card is absent |

## FC-VISUAL-DRIFT — 7 tests

**Status**: observed; page-level product decision required

**Reproduction**:

```bash
npm run test:e2e -w alphax -- e2e/visual-baselines.spec.ts
```

Dashboard, Conversations, Notifications, Investments, Research, Search and History exceed the existing `0.005` visual threshold. Trade passes. See `visual-decisions.md`; no snapshot is approved yet.

## Guardrails

- retries remain 0;
- no test may be skipped or conditionally bypassed;
- visual threshold remains at or below 0.005;
- timeouts are not increased without evidence of a real asynchronous bound;
- no E2E failure enters a passing baseline.
