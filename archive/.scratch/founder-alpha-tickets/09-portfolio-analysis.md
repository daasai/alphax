## Parent

- https://github.com/daasai/alphax/issues/1

## What to build

Enable research-portfolio historical replay and attribution inside the Magnifi answer pattern. Users select a portfolio, benchmark, and period to receive current-weight replay, benchmark-relative performance, contribution breakdown, and risk metrics with explicit formulas, sample windows, and simulation boundaries.

## Acceptance criteria

- [ ] Users can analyze a research portfolio over a selected period against a supported A-share benchmark.
- [ ] Output includes portfolio return, benchmark return, contribution by holding, volatility, drawdown, beta, and Sharpe with stated formulas and sample window.
- [ ] Replay uses current normalized weights and forward-adjusted prices; it does not reconstruct real trades.
- [ ] Boundary copy states exclusions: transaction costs, taxes, cash flows, rebalancing, and non-account performance.
- [ ] Benchmark and period selection respect valid trading dates and suspensions where applicable.
- [ ] Answers appear as typed portfolio-analysis blocks inside conversations with inspectable sources and calculation metadata.
- [ ] Browser and financial golden tests cover replay, contribution sum invariants, and boundary presentation.

## Blocked by

- #ISSUE_4
- #ISSUE_7
- #ISSUE_8
