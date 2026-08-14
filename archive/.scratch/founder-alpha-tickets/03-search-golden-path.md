## Parent

- https://github.com/daasai/alphax/issues/1

## What to build

Deliver the first end-to-end A-share natural-language screening journey inside the preserved Magnifi shell. A user asks a Chinese screening question from Search or the global ask bar; the system resolves intent, compiles visible criteria, queries fixture market data deterministically, attaches numbered sources, and renders a sortable result table with loading stages and recoverable failures.

## Acceptance criteria

- [ ] A user can submit a natural-language A-share screening question from Search or the global ask bar and see execution stages before results appear.
- [ ] The answer shows compiled criteria in human-readable form so the user can verify what was searched.
- [ ] Results render as a deterministic table with security identity, key metrics, data date, and source access; rows are sortable.
- [ ] Material claims in narrative text carry numbered citations that open a source drawer with provider, title, time, and locator.
- [ ] Empty, partial, provider-error, and retry states are visible and recoverable without losing the original question.
- [ ] All numeric values in the answer come from deterministic fixture data, not model invention; provider mode and data cutoff are shown.
- [ ] Browser regression covers the golden screening journey end to end in fixture mode.

## Blocked by

- #ISSUE_2
