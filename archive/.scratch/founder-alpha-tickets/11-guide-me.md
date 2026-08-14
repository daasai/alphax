## Parent

- https://github.com/daasai/alphax/issues/1

## What to build

Implement Guide Me as a clarification-first research path for vague intents. The system asks one focused question at a time, then emits actionable research follow-ups without recommending securities. Trade-like vagueness is redirected into neutral research tasks such as valuation, risk, and disclosure review.

## Acceptance criteria

- [ ] Guide Me from Search or global ask asks one focused clarification when intent is materially ambiguous.
- [ ] Follow-up chips are research actions, not buy/sell recommendations or ranked security lists.
- [ ] Clarification inherits visible object or scope context when present and preserves it into follow-ups.
- [ ] Vague prompts such as “good stocks” or “worth buying” are transformed into neutral research questions.
- [ ] Users can continue the clarified thread into screening, metric, or disclosure paths without restarting context.
- [ ] Browser regression covers Guide Me clarification and follow-up chip execution.

## Blocked by

- #ISSUE_4
- #ISSUE_8
