## Parent

- https://github.com/daasai/alphax/issues/1

## What to build

Close Founder Alpha with local Tushare verification behind the provider boundary and a full release gate. Fixture remains default for CI and external demo. Shared adapter conformance proves Tushare and fixture outputs match normalized semantics. Release checks cover browser golden journeys, visual diffs, financial gold values, grounding, accessibility, responsive behavior, performance budgets, and licensing red lines.

## Acceptance criteria

- [ ] Fixture is default for dev, CI, browser regression, and external demonstration; Tushare requires explicit local opt-in and token.
- [ ] Shared MarketData conformance suite passes for fixture and local Tushare adapters on supported intents.
- [ ] All browser golden journeys pass in fixture mode across eight work surfaces and global ask flows.
- [ ] Visual diffs show no unapproved structural deviation from approved shell baseline.
- [ ] Financial golden calculations pass for returns, contribution, risk metrics, and period mapping edge cases.
- [ ] Grounding blocks unsupported numeric claims; prompt-injection fixture cases remain inert.
- [ ] Prohibited advisory and execution copy scan passes repository-wide.
- [ ] Accessibility checks cover icon-only controls, keyboard navigation, and non-color-only gain/loss cues.
- [ ] Responsive checks pass at representative desktop, tablet, and mobile viewports.
- [ ] README and in-product copy state ADR 0001 licensing limits; CI never contacts Tushare.
- [ ] Repository contains one runnable product application with no retained legacy app artifact.

## Blocked by

- #ISSUE_4
- #ISSUE_5
- #ISSUE_9
- #ISSUE_10
- #ISSUE_11
- #ISSUE_12
- #ISSUE_13
- #ISSUE_14
