## Parent

- https://github.com/daasai/alphax/issues/1

## What to build

Implement explainable fact-change notifications and user-confirmed monitor conditions. Alerts represent new disclosures, monitor matches, or pending review items—not recommendations. Read/unread is separate from review workflow status. Founder Alpha checks conditions only on startup or manual refresh.

## Acceptance criteria

- [ ] Notifications preserve Alerts and Settings tabs with unread, pending review, waiting-for-data, and handled states separated.
- [ ] Each alert explains triggering condition, affected object, detected fact, and source.
- [ ] Marking an alert read does not change underlying review workflow status.
- [ ] Creating a 关注条件 requires preview of object, metric or source, operator, threshold, frequency, and limitations, followed by user confirmation.
- [ ] AI drafts never silently create active monitor conditions.
- [ ] Condition checks run on manual refresh or application startup only; no background monitoring promise is made.
- [ ] Empty alert state offers a relevant research question rather than manufactured urgency.
- [ ] Browser regression covers alert creation, read state, manual refresh check, and settings access.

## Blocked by

- #ISSUE_7
- #ISSUE_10
