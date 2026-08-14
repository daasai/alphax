## Parent

- https://github.com/daasai/alphax/issues/1

## What to build

Turn screening results into reusable research assets. Users can edit visible criteria, choose columns, compare selected securities side by side, save a search with its compiled meaning, reopen the original snapshot, and explicitly rerun with current fixture data. Ranking rules are labeled and never presented as recommendations.

## Acceptance criteria

- [ ] Users can edit visible compiled criteria before or alongside results without breaking the original utterance record.
- [ ] Users can select visible columns, search within the table, paginate, and compare selected securities side by side.
- [ ] Saved searches persist original utterance, compiled criteria, scope, sort, visible columns, snapshot time, and provider mode.
- [ ] Reopening a saved search shows the original snapshot by default; an explicit rerun creates a new result linked to the saved asset.
- [ ] Result ordering states its rule; no badge, color, or default selection implies buy/sell recommendation.
- [ ] Export remains disabled or fixture-only until redistribution rights are confirmed.
- [ ] Browser regression covers save, reopen, rerun, and compare flows.

## Blocked by

- #ISSUE_3
