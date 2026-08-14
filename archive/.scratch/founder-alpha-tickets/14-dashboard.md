## Parent

- https://github.com/daasai/alphax/issues/1

## What to build

Assemble the A-share Dashboard as the daily entry point while preserving Magnifi layout hierarchy. Show major index/sector context, simulated portfolio summary, relative performance, holdings heatmap, official disclosures, fact changes, and grounded suggestion chips leading to the next research action. Empty states remain actionable.

## Acceptance criteria

- [ ] Dashboard preserves reference layout regions: market strip, portfolio cards, heatmap, alerts/fact changes, disclosures/news, suggestion chips, and global ask bar.
- [ ] Market strip uses configurable A-share benchmarks such as 上证指数, 深证成指, 创业板指, and 沪深300.
- [ ] Portfolio cards use simulated research positions and label values as non-broker research views.
- [ ] Relative performance names benchmark and period; heatmap area reflects weight or simulated value and color reflects price change with non-color cues.
- [ ] Disclosure and news modules prioritize official sources; secondary commentary is visibly differentiated.
- [ ] Fact changes and alerts link to affected objects and open the Notifications/detail path.
- [ ] Suggestion chips are grounded in current objects and open valid research tasks.
- [ ] Empty portfolio state preserves layout and leads to add-object or Guide Me actions.
- [ ] Browser regression and visual diff cover Dashboard against approved baseline.

## Blocked by

- #ISSUE_7
- #ISSUE_9
- #ISSUE_10
- #ISSUE_13
