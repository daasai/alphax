---
name: alpha-release-readiness
description: Assess Alpha release readiness with deterministic full and release gates. Use when the user asks to release, deploy, migrate, publish, cut over, or decide whether a version is production-ready. Verify evidence, rollback, approvals, immutable commit state, and C3 controls; never perform production writes without explicit authorization.
---

# Alpha Release Readiness

Evaluate release readiness; do not infer authorization to deploy.

## Workflow

1. Read `AGENTS.md`, `.specify/memory/constitution.md`, the release PRD, and every included Feature's
   `delivery.json` and Evidence Bundle.
2. Run `npm run agentic:doctor`.
3. Confirm the release references immutable Feature commits and no Feature remains draft, active,
   failed, or missing evidence.
4. Run `npm run verify:full` and `npm run verify:release -- <feature-id>` for each release Feature
   that carries C2/C3 risk.
5. Confirm:
   - required migrations have a dry run, backup, and rollback proof;
   - real-data checks are read-only unless separately authorized;
   - production credentials are not present in Coding Agent workspaces;
   - C3 production approval is explicit and current;
   - known limitations are visible in the release decision.
6. Report one of: `READY`, `READY WITH EXPLICIT LIMITATIONS`, or `NOT READY`.
7. Stop after the assessment unless the user separately authorizes the exact deployment action.

## Integrity Rules

- A passing Spec Kit workflow is not release evidence.
- A failed deterministic, security, financial, migration, or rollback check cannot be overridden by
  a model evaluator.
- Never mark a release ready when required approval is absent.
- Never commit, push, merge, migrate, deploy, or notify externally without explicit authorization.
