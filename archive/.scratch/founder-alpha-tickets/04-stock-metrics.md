## Parent

- https://github.com/daasai/alphax/issues/1

## What to build

Enable company-level metric verification for A-share securities. Users can refer to stocks by Chinese name, six-digit symbol, or exchange-qualified code. When ambiguity would materially change the result, the system asks for clarification first; otherwise it returns metric cards, trend series, units, data freshness, adjustment or reporting-period conventions, and inspectable sources.

## Acceptance criteria

- [ ] Name, symbol, and exchange-qualified code inputs resolve to the correct A-share security when unambiguous.
- [ ] Ambiguous names or codes block execution and present a focused clarification choice before analysis proceeds.
- [ ] Metric answers include current value, unit, period or adjustment convention, and explicit data cutoff.
- [ ] Trend answers show a time series with stated convention (for example forward-adjusted prices or report periods).
- [ ] Source drawer opens from citations without losing conversation or page scroll state.
- [ ] Missing, not-applicable, and permission-denied data states are distinct and never coerced to zero.
- [ ] Browser and contract tests cover resolution, clarification, metric lookup, and source access.

## Blocked by

- #ISSUE_3
