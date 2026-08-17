# Visual Baseline Decisions: Feature 002

All records begin in `proposed`. An Agent recommendation is not approval. Only an explicit page-level `approved` decision permits updating that page's snapshot.

| Route | Snapshot | Diff | Evidence directory | Recommendation | Decision | Rationale / Approval |
|---|---|---:|---|---|---|---|
| `/dashboard` | `dashboard-baseline.png` | 73,335 px / 8% | `packages/alphax/test-results/visual-baselines-Visual-ba-56d80-s-Dashboard-layout-baseline/` | pending inspection | proposed | — |
| `/conversations` | `conversations-baseline.png` | 25,090 px / 3% | `packages/alphax/test-results/visual-baselines-Visual-ba-161cd-nversations-layout-baseline/` | pending inspection | proposed | — |
| `/notifications` | `notifications-baseline.png` | 17,283 px / 2% | `packages/alphax/test-results/visual-baselines-Visual-ba-721b8-tifications-layout-baseline/` | pending inspection | proposed | — |
| `/investments` | `investments-baseline.png` | 18,873 px / 2% | `packages/alphax/test-results/visual-baselines-Visual-ba-28fac-Investments-layout-baseline/` | pending inspection | proposed | — |
| `/research` | `research-baseline.png` | 25,788 px / 3% | `packages/alphax/test-results/visual-baselines-Visual-ba-73087-es-Research-layout-baseline/` | pending inspection | proposed | — |
| `/search` | `search-baseline.png` | 25,041 px / 3% | `packages/alphax/test-results/visual-baselines-Visual-ba-bd077-aces-Search-layout-baseline/` | pending inspection | proposed | — |
| `/history` | `history-baseline.png` | 14,962 px / 2% | `packages/alphax/test-results/visual-baselines-Visual-ba-403e9-ces-History-layout-baseline/` | pending inspection | proposed | — |

For each row, the evidence directory contains `*-expected.png`, `*-actual.png`, `*-diff.png`, the failure screenshot, Trace and error context.

## Decision Semantics

- `approved`: current rendering is an intended product change; update only this snapshot.
- `rejected`: current rendering is a regression; preserve the snapshot and request product-source scope expansion.
- `deferred`: evidence is insufficient; preserve the snapshot and keep Full Gate red.
