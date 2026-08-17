# Context Pack: 001-agentic-coding-scaffold

Generated: 2026-08-17T08:05:32.902Z

## Delivery State

- Status: active
- Planned risk: C2
- Actual risk: C2
- Effective risk: C2

## Required Project Context

- [AGENTS.md](../../AGENTS.md)
- [CONTEXT.md](../../CONTEXT.md)
- [.specify/memory/constitution.md](../../.specify/memory/constitution.md)
- [docs/prd/v0.5-agentic-coding-项目脚手架.md](../../docs/prd/v0.5-agentic-coding-项目脚手架.md)
- [docs/prd/v0.5-agent-os-概要-v3.md](../../docs/prd/v0.5-agent-os-概要-v3.md)
- [docs/architecture/agent-os-target.md](../../docs/architecture/agent-os-target.md)

## Spec Kit Artifacts

- READY: spec.md
- READY: plan.md
- READY: tasks.md

## Scoped Working Tree Changes

- .agentic/baselines/known-lint.json
- .agentic/evidence.schema.json
- .agentic/gates.json
- .agentic/permissions.json
- .agentic/project.json
- .agentic/risk-policy.json
- .agents/skills/alpha-deliver-feature/SKILL.md
- .agents/skills/alpha-deliver-feature/agents/openai.yaml
- .agents/skills/alpha-release-readiness/SKILL.md
- .agents/skills/alpha-release-readiness/agents/openai.yaml
- .agents/skills/speckit-analyze/SKILL.md
- .agents/skills/speckit-checklist/SKILL.md
- .agents/skills/speckit-clarify/SKILL.md
- .agents/skills/speckit-constitution/SKILL.md
- .agents/skills/speckit-converge/SKILL.md
- .agents/skills/speckit-implement/SKILL.md
- .agents/skills/speckit-plan/SKILL.md
- .agents/skills/speckit-specify/SKILL.md
- .agents/skills/speckit-tasks/SKILL.md
- .agents/skills/speckit-taskstoissues/SKILL.md
- .github/workflows/ci.yml
- .gitignore
- .nvmrc
- .specify/.gitignore
- .specify/init-options.json
- .specify/integration.json
- .specify/integrations/codex.manifest.json
- .specify/integrations/speckit.manifest.json
- .specify/memory/.constitution-template.json
- .specify/memory/constitution.md
- .specify/scripts/bash/check-prerequisites.sh
- .specify/scripts/bash/common.sh
- .specify/scripts/bash/create-new-feature.sh
- .specify/scripts/bash/resolve-template.sh
- .specify/scripts/bash/setup-plan.sh
- .specify/scripts/bash/setup-tasks.sh
- .specify/templates/checklist-template.md
- .specify/templates/constitution-template.md
- .specify/templates/plan-template.md
- .specify/templates/spec-template.md
- .specify/templates/tasks-template.md
- .specify/workflows/speckit/workflow.yml
- .specify/workflows/workflow-registry.json
- AGENTS.md
- docs/development/agentic-delivery.md
- docs/prd/v0.5-agentic-coding-项目脚手架.md
- package-lock.json
- package.json
- packages/alphabase/package.json
- packages/alphax/package.json
- scripts/agentic/build-context.mjs
- scripts/agentic/classify-change.mjs
- scripts/agentic/close-feature.mjs
- scripts/agentic/collect-evidence.mjs
- scripts/agentic/create-workspace.mjs
- scripts/agentic/doctor.mjs
- scripts/agentic/lib.mjs
- scripts/agentic/lint-baseline.mjs
- scripts/agentic/verify.mjs
- specs/001-agentic-coding-scaffold/delivery.json
- specs/001-agentic-coding-scaffold/plan.md
- specs/001-agentic-coding-scaffold/spec.md
- specs/001-agentic-coding-scaffold/tasks.md

## Required Gates

- doctor
- risk
- typecheck
- architecture
- unit
- copy
- lint-baseline
- skill-validation
