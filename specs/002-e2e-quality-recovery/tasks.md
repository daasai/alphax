# Tasks: E2E Quality Baseline Recovery

**Input**: Design documents from `/specs/002-e2e-quality-recovery/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/quality-gate.md

**Tests**: Existing failures are the initial red tests. Every repair must run the targeted cluster twice before advancing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel because it touches a different file and has no incomplete dependency.
- **[Story]**: Maps the task to the independently testable user story in spec.md.

## Phase 1: Setup and Approval

**Purpose**: Freeze evidence, boundaries and the C2 responsibility transfer point before code changes.

- [x] T001 Record the 23 failing tests, exact reproduction commands and three root-cause clusters in `specs/002-e2e-quality-recovery/failure-inventory.md` (FR-006, SC-006)
- [x] T002 [P] Create seven proposed page-level decision records with expected/actual/diff paths in `specs/002-e2e-quality-recovery/visual-decisions.md` (FR-007, SC-003)
- [x] T003 Review `specs/002-e2e-quality-recovery/checklists/quality.md` and record C2 implementation approval in `specs/002-e2e-quality-recovery/delivery.json`

**Checkpoint**: No source or snapshot change starts before T003 is approved.

---

## Phase 2: User Story 1 - Deterministic E2E Environment (Priority: P1) 🎯 MVP

**Goal**: Eliminate the common localStorage setup failure and make all Investments scenarios independent and idempotent.

**Independent Test**: Run `e2e/investments.spec.ts` twice from a clean browser context; both runs execute all 13 scenarios without SecurityError or order dependence.

- [ ] T004 [US1] Preserve a focused failing reproduction of storage cleanup before application navigation in `specs/002-e2e-quality-recovery/failure-inventory.md` (FR-001)
- [ ] T005 [US1] Make `resetClientStore` establish a valid AlphaX origin before touching localStorage while preserving authentication cookies in `packages/alphax/e2e/helpers/auth.ts` (FR-001)
- [ ] T006 [US1] Make portfolio and watchlist Fixture preparation idempotent and diagnostically fail on unsuccessful API writes in `packages/alphax/e2e/helpers/auth.ts` (FR-002, FR-003, FR-006)
- [ ] T007 [US1] Adjust Investments setup order to consume the deterministic helper without relying on prior tests in `packages/alphax/e2e/investments.spec.ts` (FR-002)
- [ ] T008 [US1] Run the Investments suite twice and record runtime, counts and artifact paths in `specs/002-e2e-quality-recovery/failure-inventory.md` (SC-001)

**Checkpoint**: US1 is complete when both runs reach business assertions and all 13 tests pass without retry or skip.

---

## Phase 3: User Story 2 - Current Golden-Path Contracts (Priority: P2)

**Goal**: Restore three golden paths with explicit Fixture preconditions and stable, accessible observations of current supported capability.

**Independent Test**: Run the three repaired golden scenarios twice; both runs pass without external data, timeout inflation, retry or skip.

- [ ] T009 [P] [US2] Record the approved search-entry capability and stable observation points in `specs/002-e2e-quality-recovery/research.md` (FR-004, FR-005)
- [ ] T010 [US2] Replace the removed search-entry expectation with the current supported guided-research path in `packages/alphax/e2e/golden-paths.spec.ts` (FR-004, FR-005)
- [ ] T011 [US2] Add deterministic notification preconditions and assert separate read/review states in `packages/alphax/e2e/golden-paths.spec.ts` using helpers from `packages/alphax/e2e/helpers/auth.ts` (FR-003, FR-004)
- [ ] T012 [US2] Add deterministic portfolio/watchlist preconditions before the disclosure research scenario in `packages/alphax/e2e/golden-paths.spec.ts` (FR-003, FR-004)
- [ ] T013 [US2] Stop and amend `specs/002-e2e-quality-recovery/delivery.json` scope plus C2 approval if any of T010–T012 requires product-source changes (FR-012)
- [ ] T014 [US2] Run the three repaired scenarios twice and record command, counts and artifacts in `specs/002-e2e-quality-recovery/failure-inventory.md` (FR-006, SC-002)

**Checkpoint**: US2 is complete only when the tests protect documented capabilities rather than merely matching current strings.

---

## Phase 4: User Story 3 - Reviewed Visual Baselines (Priority: P3)

**Goal**: Resolve every visual difference through an explicit product decision without weakening the regression contract.

**Independent Test**: Each of the seven routes has a decided record; approved snapshots or repaired pages then pass the visual suite twice at `maxDiffPixelRatio <= 0.005`.

- [ ] T015 [P] [US3] Inspect and classify each expected/actual/diff set in `specs/002-e2e-quality-recovery/visual-decisions.md` with an Agent recommendation (FR-006, FR-007)
- [ ] T016 [US3] Obtain and record page-level human decisions in `specs/002-e2e-quality-recovery/visual-decisions.md` and `specs/002-e2e-quality-recovery/delivery.json` (FR-007, FR-008, SC-003)
- [ ] T017 [US3] Update only individually approved files under `packages/alphax/e2e/visual-baselines.spec.ts-snapshots/`; keep rejected/deferred snapshots unchanged (FR-008, FR-009)
- [ ] T018 [US3] For any rejected product regression, stop and amend scope/approval before changing product source in `specs/002-e2e-quality-recovery/delivery.json` (FR-012)
- [ ] T019 [US3] Run visual tests twice with retries, skips and threshold unchanged, then record both results in `specs/002-e2e-quality-recovery/visual-decisions.md` (FR-009, SC-004)

**Checkpoint**: Any deferred visual decision keeps Full Gate red and blocks convergence.

---

## Phase 5: Convergence and Evidence

**Purpose**: Prove stability and preserve machine evidence before any completion claim.

- [ ] T020 Run all 47 E2E twice on the same change set and record 47 passed / 0 failed / 0 skipped for both runs in `specs/002-e2e-quality-recovery/failure-inventory.md` (FR-010, FR-013, SC-004)
- [ ] T021 Run `verify:changed` and `verify:full`, confirming lint 15 and TypeScript 4 exact baselines do not grow, and record results in `artifacts/agentic/002-e2e-quality-recovery/` (FR-011, SC-005)
- [ ] T022 Execute and time every command in `specs/002-e2e-quality-recovery/quickstart.md`, confirming a new developer reaches targeted evidence in at most 10 minutes (SC-006)
- [ ] T023 Generate the Evidence Bundle with `agentic:evidence` and verify it contains failure clusters, visual decisions, limitations and rollback in `artifacts/agentic/002-e2e-quality-recovery/evidence.json` (FR-014)
- [ ] T024 Obtain C2 merge approval and run `agentic:close` only after every gate is green in `specs/002-e2e-quality-recovery/delivery.json` (FR-014)

---

## Dependencies & Execution Order

- Phase 1 blocks every implementation task.
- US1 is first because its shared environment repair enables the Investments scenarios and reliable follow-up diagnosis.
- US2 may begin after T003, but T011–T012 should reuse the validated helper from US1.
- US3 evidence preparation can run after T003; snapshot writes wait for T016.
- Convergence requires US1, US2 and US3 complete with no deferred decision.

## Parallel Opportunities

- T001 and T002 can run in parallel before approval.
- After T003, T009 and T015 can prepare contract/visual evidence while US1 repairs the shared helper.
- No tasks that modify the same E2E file are marked parallel.

## Implementation Strategy

1. Complete T001–T003 and stop at the C2 approval gate.
2. Deliver US1 as the first independently testable increment.
3. Repair and validate each US2 golden path from explicit preconditions.
4. Resolve US3 one page at a time; never batch-approve snapshots.
5. Run convergence twice and generate evidence before requesting merge approval.

## Format Validation

All 24 tasks use the required checkbox, sequential ID, optional parallel marker, story label where applicable, and an exact file path or artifact path.
