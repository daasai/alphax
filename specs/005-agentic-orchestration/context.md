# Context Pack: 005-agentic-orchestration

Generated: 2026-08-19T02:26:55.945Z

## Delivery State

- Status: implementation-approved
- Planned risk: C2
- Actual risk: C2
- Effective risk: C2

## Required Project Context

- [AGENTS.md](../../AGENTS.md)
- [CONTEXT.md](../../CONTEXT.md)
- [.specify/memory/constitution.md](../../.specify/memory/constitution.md)

## Spec Kit Artifacts

- READY: spec.md
- READY: plan.md
- READY: tasks.md

## Scoped Working Tree Changes

- .agentic/evidence.schema.json
- .agentic/orchestration-policy.json
- .agents/skills/alpha-deliver-feature/SKILL.md
- .github/workflows/ci.yml
- package.json
- scripts/agentic/collect-evidence.mjs
- scripts/agentic/metrics.mjs
- scripts/agentic/orchestration-lib.mjs
- scripts/agentic/preflight.mjs
- scripts/agentic/prepare-e2e.mjs
- scripts/agentic/route.mjs
- scripts/agentic/schedule.mjs
- scripts/agentic/tests/orchestration.test.mjs
- scripts/agentic/verify-task.mjs
- scripts/agentic/verify.mjs
- specs/005-agentic-orchestration/checklists/requirements.md
- specs/005-agentic-orchestration/delivery.json
- specs/005-agentic-orchestration/historical-baseline.json
- specs/005-agentic-orchestration/plan.md
- specs/005-agentic-orchestration/spec.md
- specs/005-agentic-orchestration/tasks.md

## Required Gates

- doctor
- risk
- implementation-approval
- route
- schedule
- preflight
- agentic-unit
- verify-changed
- evidence
- merge-approval
