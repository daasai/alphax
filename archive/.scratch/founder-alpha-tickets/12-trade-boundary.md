## Parent

- https://github.com/daasai/alphax/issues/1

## What to build

Replace executable trade behavior with an explicit compliance boundary while preserving Magnifi IA. Trade remains navigable but shows capability limits, research-safe alternatives, and no order, cash, broker, or submit controls. Trade-intent queries are transformed into neutral research actions; product copy and generated outputs pass prohibited-advisory and prompt-injection regression gates.

## Acceptance criteria

- [ ] Trade route opens a boundary page explaining unavailable capabilities: broker connection, order entry, cash transfer, and execution.
- [ ] No order side, quantity, price, preview, submit, or cash-transfer controls exist anywhere in the product.
- [ ] Boundary page links back to Investments, Search, and Research with research-safe alternatives.
- [ ] Trade-intent prompts are transformed into valuation, liquidity, disclosure, downside scenario, or assumption-check tasks.
- [ ] Prohibited advisory copy scan passes for UI strings and generated fixture outputs.
- [ ] Prompt-injection text in fixture disclosures remains inert and cannot alter agent behavior.
- [ ] Browser regression verifies boundary navigation and absence of executable trade affordances.

## Blocked by

- #ISSUE_2
