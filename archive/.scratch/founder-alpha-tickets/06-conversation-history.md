## Parent

- https://github.com/daasai/alphax/issues/1

## What to build

Persist conversations, agent runs, and cross-product activity history so research is revisitable. Each ask creates or continues a conversation thread with staged execution, typed result blocks, and source references. History distinguishes conversations, searches, and analyses; reopening uses the original snapshot unless the user explicitly reruns with current data.

## Acceptance criteria

- [ ] Submitting a question creates or appends to a conversation with user message, run stages, typed result blocks, and sources.
- [ ] Users can rename, pin, and archive conversations without losing run records.
- [ ] History lists conversations, searches, and analyses as distinct activity types with sort and filter.
- [ ] Reopening a history entry restores the original result snapshot by default.
- [ ] Explicit rerun creates a new linked run/version using current fixture data and preserves the original snapshot.
- [ ] Failed runs remain auditable with retry linked to the failed attempt.
- [ ] Browser regression covers conversation continuation, history reopen, and explicit rerun.

## Blocked by

- #ISSUE_3
