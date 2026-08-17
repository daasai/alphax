# Feature Specification: Agentic Coding Project Scaffold

**Feature Branch**: `001-agentic-coding-scaffold`
**Created**: 2026-08-17
**Status**: Approved for implementation

## User Scenarios & Testing

### User Story 1 - Start one delivery workflow

As the Alpha product owner, I can describe a development intent once and have the project route it
through specification, implementation, verification, evidence, and the required human gates.

**Acceptance**: The project exposes Spec Kit Skills plus one Alpha delivery entry Skill; internal
commands do not require manual user sequencing.

### User Story 2 - Detect incomplete delivery

As a reviewer, I can distinguish code that merely changed from a Feature that is ready to merge.

**Acceptance**: Missing Spec Kit artifacts, risk state, required checks, approvals, or evidence make
the local close command or CI fail.

### User Story 3 - Reproduce the development environment

As a Coding Agent, I can detect an unsupported runtime, prepare isolated task settings, run stable
verification commands, and produce machine-readable reports.

**Acceptance**: Doctor rejects the current unsupported Node 18 baseline and passes on supported
Node; verification reports include command outcomes and the Feature ID.

## Requirements

- **FR-001**: Initialize Spec Kit with Codex Skills in the Alpha repository.
- **FR-002**: Ratify an Alpha Constitution with testable project principles.
- **FR-003**: Provide machine-readable project, gate, permission, risk, baseline, and evidence policy.
- **FR-004**: Provide stable doctor, context, workspace, risk, verify, evidence, and close commands.
- **FR-005**: Provide `$alpha-deliver-feature` and `$alpha-release-readiness` Skills.
- **FR-006**: Preserve existing lint debt by exact non-growing fingerprint rather than ignoring new debt.
- **FR-007**: Add CI enforcement using a supported Node runtime.
- **FR-008**: Preserve all unrelated user changes.

## Success Criteria

- **SC-001**: Spec Kit reports the repository as initialized and all installed Skills validate.
- **SC-002**: Doctor fails under Node 18 and passes under the bundled Node 24 runtime.
- **SC-003**: A deliberately risky scaffold diff classifies at least C2.
- **SC-004**: Context, workspace assignment, verification report, and evidence manifest can be generated.
- **SC-005**: Existing architecture and unit checks pass on the supported runtime.
- **SC-006**: Existing lint fingerprints pass the baseline while any new fingerprint fails.
