## Parent

- https://github.com/daasai/alphax/issues/1

## What to build

Provide deterministic Investments management for A-share research without broker connection. Users create named research portfolios, add securities with quantity or research weight, validate abnormal weights, and maintain an independent watchlist. Holdings tables remain searchable, sortable, and open object-specific research context.

## Acceptance criteria

- [ ] Users can create, rename, and delete named research portfolios without connecting a broker account.
- [ ] Users can add A-share securities to a portfolio with quantity or research weight and optional reference cost labeled as non-broker data.
- [ ] Invalid or non-normalized weights are highlighted before analysis proceeds.
- [ ] Watchlist exists independently of portfolio weights; adding to watchlist does not imply ownership.
- [ ] Holdings and top-position tables support search, sort, and filter deterministically.
- [ ] Each security row opens an object-specific research context without losing place in Investments.
- [ ] UI copy clearly labels portfolio views as simulated research, not brokerage account balances.
- [ ] Browser regression covers portfolio creation, weight validation, watchlist management, and table operations.

## Blocked by

- #ISSUE_2
