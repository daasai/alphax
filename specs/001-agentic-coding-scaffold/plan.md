# Implementation Plan: Agentic Coding Project Scaffold

## Technical Context

- Reuse Spec Kit 0.16.4, npm workspaces, GitHub Actions, Vitest, Playwright, ESLint, and
  dependency-cruiser.
- Add no runtime or application dependency.
- Implement deterministic Control Layer commands as dependency-free Node ESM scripts.
- Store persistent Feature state in `delivery.json`; store generated evidence outside Git.

## Structure

- `.specify/` and `.agents/skills/speckit-*`: upstream Spec Kit assets.
- `.specify/memory/constitution.md`: project governance.
- `.agentic/`: Alpha policies and exact known-debt baselines.
- `scripts/agentic/`: deterministic command implementation.
- `.agents/skills/alpha-*`: intent-level orchestration only.
- `specs/001-agentic-coding-scaffold/`: this Feature's artifacts.

## Risk and Rollback

- Planned risk is C2 because this Feature changes CI, package scripts, governance, and project Skills.
- No application schema or production environment is changed.
- Rollback is removal of the scaffold files plus restoration of package/CI/AGENTS changes.
- Do not delete or rewrite unrelated uncommitted user files.
