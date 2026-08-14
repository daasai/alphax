## Parent

- https://github.com/daasai/alphax/issues/1

## What to build

Complete the global input grammar: free text plus task template plus investment object. The Investments picker exposes research portfolios, simulated holdings, and watchlist items as removable context chips serialized into requests. My Asks preserves Magnifi categories with trade tasks limited to pre-trade research; users can save, edit, and delete personal tasks.

## Acceptance criteria

- [ ] Global ask bar supports free text, optional My Asks template, and optional Investments context in one submission.
- [ ] Investments picker exposes Research Portfolio, Holding Simulation, and Watchlist tabs with multi-select and removable chips.
- [ ] Selected context is visible before submit and serialized into the ask request.
- [ ] Context inheritance is thread-scoped; starting a new conversation clears inherited context unless started from an object.
- [ ] My Asks categories match the reference shell; former trade tasks are labeled as pre-trade research only.
- [ ] Users can save, edit, and delete personal tasks; system templates remain read-only where appropriate.
- [ ] Keyboard submit, multiline input, picker focus management, and escape behavior match reference interaction fidelity.
- [ ] Browser regression covers context selection, chip removal, template selection, and custom task management.

## Blocked by

- #ISSUE_3
- #ISSUE_7
