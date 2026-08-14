## Parent

- https://github.com/daasai/alphax/issues/1

## What to build

Add the minimum Alpha judgment-review loop without replacing Magnifi IA. Users can attach 证据事实 to a confirmed 判断前提; qualifying fact changes create 复核触发 and user-facing 待复核项. Completing 判断复核 records 研究处置 and versioned judgment state that AI drafts cannot silently overwrite. This phase is deferred and does not block Founder Alpha release.

## Acceptance criteria

- [ ] Users can create and confirm at least one 判断前提 tied to a research object or workspace.
- [ ] 证据事实 from disclosures or metric answers can be linked to a confirmed premise with material role and impact direction.
- [ ] Qualifying changes create 复核触发 and aggregate into 待复核项 with explainable linkage to object and premise.
- [ ] 判断复核 supports keep, adjust, continue research, or wait dispositions with user-provided rationale.
- [ ] Confirmed dispositions create immutable judgment-version records; unchanged “keep” does not spawn spurious versions.
- [ ] Read/unread notification state remains separate from review workflow status.
- [ ] Scope stays minimal: no replacement of Magnifi work surfaces and no trading recommendations.
- [ ] Tests cover premise confirmation, trigger creation, review disposition, and immutability rules.

## Blocked by

- #ISSUE_6
- #ISSUE_10
- #ISSUE_13
