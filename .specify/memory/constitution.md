<!--
Sync Impact Report
- Version change: 1.0.1 -> 1.1.0
- Added principles:
  - I. User-Value Vertical Slices
  - II. Deterministic Financial Authority
  - III. Explicit System and Security Boundaries
  - IV. Specification and Traceability Before Implementation
  - V. Machine Evidence Before Completion Claims
  - VI. Small, Reversible, Observable Change
- Added sections:
  - Architecture and Security Constraints
  - Delivery Workflow and Quality Gates
- Removed sections: none
- Clarified:
  - Generalized the managed research worker from a DSH-specific implementation to a replaceable Managed Agent Runtime.
  - Preserved AlphaX control authority, AlphaBase financial authority, and the Financial Tool Gateway boundary while allowing an approved runtime kernel such as Pi Agent Core.
- Approval:
  - User explicitly approved replacing the Alpha production Agent Runtime candidate from DSH to Pi Agent Core on 2026-08-19; this does not approve root dependency installation, merge, or production deployment.
- Deferred TODOs: none
-->
# Alpha Constitution

## Core Principles

### I. User-Value Vertical Slices

Every Feature MUST deliver an independently observable and testable user or project outcome.
Teams and Coding Agents MUST prefer an end-to-end vertical slice over an unconsumed platform,
framework, or technical layer. A Feature MUST be independently mergeable and reversible; a
release such as v0.5 MUST aggregate multiple bounded Features rather than become one oversized
specification.

### II. Deterministic Financial Authority

AlphaBase MUST remain the authority for formal financial facts, licensed data, point-in-time
records, deterministic calculations, and calculation snapshots. Models MUST NOT invent or
silently recalculate formal financial values. Material claims MUST remain traceable through
`Claim -> Fact -> Source`, and incomplete results MUST preserve visible `partial`, `stale`,
`conflict`, or `failed` state.

### III. Explicit System and Security Boundaries

AlphaX MUST own user identity, user state, workbenches, permissions, policies, notifications, and
final product commits. The Managed Agent Runtime MUST remain a replaceable per-run research worker. AlphaBase
MUST NOT receive user memory, private judgments, or product intent. Credentials, production data,
arbitrary code execution, trading actions, and unauthorized network or cross-user access MUST NOT
enter Coding Agent workspaces or product runtimes.

### IV. Specification and Traceability Before Implementation

Every C1-C3 behavior change MUST have a Spec Kit Feature with explicit scope, non-goals,
acceptance scenarios, plan, and tasks before implementation. C0 documentation-only changes MAY
use the documented lightweight path. Every implementation change MUST be traceable to one Feature
ID, applicable architectural decisions, risk classification, and acceptance evidence. Ambiguous
requirements MUST stop at the appropriate Product or Architecture Gate instead of being guessed.

### V. Machine Evidence Before Completion Claims

No human or Coding Agent MAY mark a Feature delivered solely through a natural-language claim.
Required deterministic checks, affected tests, architecture rules, build checks, and evidence
manifest MUST pass. CI MUST independently re-run non-bypassable gates. Model-based evaluation MAY
supplement subjective review but MUST NOT override a failed deterministic, security, financial, or
permission check.

### VI. Small, Reversible, Observable Change

Changes MUST be kept small enough to review, test, and recover. Schema, dependency, authorization,
external-write, migration, and release changes MUST include explicit risk, rollback, and approval
state. Long-running work MUST persist structured handoff and workflow state outside chat history.
Repeated failures MUST be converted into repository context, tests, rules, fixtures, or tools.

## Architecture and Security Constraints

- `packages/alphabase/src/domain` MUST remain free of market, database, Next.js, Prisma, and model
  SDK dependencies.
- UI components MUST NOT directly access Prisma, market-data providers, or production credentials.
- Managed Agent Runtime financial access MUST pass through an AlphaX Financial Tool Gateway and explicit
  per-run capability policy.
- Generated UI MUST use registered, schema-validated components and MUST NOT execute arbitrary
  generated code.
- User-authoritative writes and structural workbench changes MUST pass through AlphaX commit and
  version boundaries.
- Advisory capability MUST remain disabled until the required product, legal, and compliance
  approvals exist. Trading execution capability MUST NOT exist in v0.5.
- Fixture data MUST be the default for CI. Network and credential access MUST be denied unless the
  task and risk policy explicitly authorize it.

## Delivery Workflow and Quality Gates

- `constitution` is project-level governance. Each independently deliverable Feature MUST execute
  `specify -> clarify -> plan -> checklist -> tasks -> analyze -> implement -> converge` as
  applicable to its risk.
- `$alpha-deliver-feature` MUST be the default entry for implementation, modification, bug fix, and
  refactoring intent. Users MUST NOT need to remember individual internal steps.
- Spec Kit Workflow and `delivery.json` MUST persist stage, risk, artifacts, checks, and approvals.
- C0-C4 classification MUST use the higher of planned risk and actual diff risk. Agents MAY raise
  risk but MUST NOT lower it without human approval.
- C2 changes require plan and merge approval. C3 changes require explicit approval for every
  migration, production write, or release action. C4 actions are prohibited.
- `verify:quick`, `verify:changed`, `verify:full`, and `verify:release` MUST expose stable project
  interfaces backed by deterministic scripts.
- Existing debt MAY be isolated only by an exact, non-growing baseline. Security, cross-user, and
  financial-correctness failures MUST NOT enter a baseline.
- Every completed Feature MUST retain an Evidence Bundle with Feature ID, commit, diff, risk,
  checks, artifacts, limitations, approvals, and rollback guidance.

## Governance

This Constitution is the highest project-level delivery policy. `AGENTS.md` translates it into
repository-specific operating rules; executable scripts and CI enforce those rules. ADRs govern
significant technical decisions without overriding this Constitution.

Amendments require an explicit rationale, impact assessment, semantic version change, and human
approval. MAJOR versions remove or redefine a principle incompatibly; MINOR versions add or
materially expand principles; PATCH versions clarify without changing obligations.

Every Feature plan and review MUST check constitutional compliance. Any justified exception MUST
name the affected principle, have an expiry or remediation plan, and receive the approval required
by its risk class. Unrecorded exceptions are invalid.

**Version**: 1.1.0 | **Ratified**: 2026-08-17 | **Last Amended**: 2026-08-19
