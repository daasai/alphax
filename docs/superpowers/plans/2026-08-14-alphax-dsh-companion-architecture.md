# AlphaX DSH Companion Target Architecture Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Update the approved AlphaX Agent OS target architecture for an independent AlphaX product with a thin-client DSH Companion, and publish a detailed interactive HTML architecture map.

**Architecture:** AlphaX Web/App and the DSH Companion are two clients of one AlphaX Agent Control Plane. The Companion submits commands and renders projections; it never receives `RunEnvelope` and never becomes a worker. Deep research runs only in AlphaX-managed curated DSH workers, while AlphaBase remains the sole deterministic finance kernel.

**Tech Stack:** Markdown, Mermaid, standalone HTML/CSS/JavaScript.

## Global Constraints

- Do not change application code, schema, migrations, or package dependencies.
- Do not overwrite `docs/architecture/c4.md`, which documents the accepted current state.
- DSH Companion is a thin client, not a BYO runtime worker.
- Companion-host DSH and managed DSH do not form one execution graph and cannot callback recursively.
- AlphaX remains authoritative for identity, memory, agenda, product state, policy, audit, and final publication.
- AlphaBase remains unaware of users and product intent and is authoritative for financial facts and deterministic calculations.
- Community plugins are untrusted and cannot enter managed financial sessions without an approved curated profile.
- Do not create a git commit unless the user explicitly requests one.

---

### Task 1: Record the Companion architecture decision

**Files:**
- Create: `docs/adr/0007-independent-alphax-dsh-companion.md`
- Modify: `docs/README.md`

**Interfaces:**
- Consumes: ADR 0006's `AgentRuntime`, `RunEnvelope`, `AgentEvent`, and AlphaX/AlphaBase authority boundaries.
- Produces: the product-channel decision that Companion is a scoped remote client and managed DSH is the only deep-research runtime.

- [ ] **Step 1: Draft ADR 0007 in Nygard format**

Document Context, Decision, Status, Consequences, and Related links. Include:

```text
AlphaX Web/App ─┐
                ├─> AlphaX Public Edge -> Agent Control Plane -> Managed DSH
DSH Companion ──┘
```

State explicitly that Companion cannot receive `RunEnvelope`, access AlphaBase, read authoritative memory directly, or commit product state.

- [ ] **Step 2: Add the ADR and architecture report to the documentation index**

Add rows for ADR 0007 and the detailed architecture HTML without renumbering existing research reports.

- [ ] **Step 3: Validate Markdown**

Run:

```bash
git diff --check -- docs/adr/0007-independent-alphax-dsh-companion.md docs/README.md
```

Expected: exit code 0 with no output.

### Task 2: Expand the target architecture to component level

**Files:**
- Modify: `docs/architecture/agent-os-target.md`

**Interfaces:**
- Consumes: ADR 0006 and ADR 0007.
- Produces: component responsibilities, trust boundaries, contracts, flows, deployment topology, failure modes, and acceptance criteria.

- [ ] **Step 1: Update the decision summary and invariants**

Add the independent product plus Companion channel, managed-worker-only execution, no recursive DSH execution graph, and untrusted-host rules.

- [ ] **Step 2: Replace the target container diagram**

Show these containers:

```text
First-party Client
DSH Companion
AlphaX Public Edge
AlphaX Agent Control Plane
Managed DSH Runtime Plane
AlphaBase Service
External providers
```

- [ ] **Step 3: Define Companion and Public Edge components**

Define:

```text
Companion: PairingClient, CommandAdapter, RemoteToolClient,
EventStreamClient, ArtifactRenderer, CompatibilityDiagnostics

Public Edge: DevicePairing, CompanionAPI, CapabilityTokenService,
EntitlementRateLimit, EventProjection
```

- [ ] **Step 4: Define public contracts and scopes**

Document `CompanionPairingGrant`, `CompanionCapabilityToken`, `AlphaCommand`, `AgentTaskHandle`, `AgentEventProjection`, `WorkspaceProjection`, `ArtifactProjection`, and `FeedbackCommand`.

Limit V1 scopes to:

```text
workspace:read
task:create
task:read
task:control
feedback:write
```

- [ ] **Step 5: Add four end-to-end flows**

Add sequence diagrams for first-party requests, Companion requests, proactive tasks, and deterministic financial tool calls.

- [ ] **Step 6: Add plugin governance, failure handling, and deployment**

Define curated profiles, token revocation, compatibility gates, event resumption, Companion-offline behavior, managed-worker failure, and Cloud/Companion/Local product variants.

- [ ] **Step 7: Validate architecture Markdown**

Run:

```bash
git diff --check -- docs/architecture/agent-os-target.md
```

Expected: exit code 0 with no output.

### Task 3: Build and verify the detailed HTML architecture map

**Files:**
- Create: `docs/research/reports/AlphaX-DSH-Companion详细目标架构.html`

**Interfaces:**
- Consumes: the component names, authority rules, contracts, and flows from `agent-os-target.md`.
- Produces: a standalone responsive architecture artifact requiring no external assets.

- [ ] **Step 1: Build the standalone visual shell**

Include a sticky navigator, responsive layout, print styles, light/dark themes, and no external JavaScript or CSS dependencies.

- [ ] **Step 2: Add architecture views**

Provide switchable views:

```text
L1 Product
L2 Containers
L3 Components
Runtime Flow
Trust & Data
Deployment
```

- [ ] **Step 3: Add detailed component capability maps**

Show every Companion, Public Edge, Agent Control Plane, Managed DSH, and AlphaBase component with concise responsibility labels.

- [ ] **Step 4: Add contracts, authority matrix, and governance**

Visualize command/event contracts, capability scopes, authoritative stores, trust boundaries, plugin gates, and forbidden paths.

- [ ] **Step 5: Validate HTML structure**

Run a Python `html.parser` smoke check and verify balanced `section` and `article` tags.

- [ ] **Step 6: Verify visually**

Serve `docs/research/reports` locally, open the HTML in the Cursor browser, verify the main architecture and interactive view switching, then stop the temporary server.

- [ ] **Step 7: Run repository checks**

Run:

```bash
npm run arch:lint
MARKET_DATA_PROVIDER=fixture npm run lint
MARKET_DATA_PROVIDER=fixture npm run test
```

Expected: all commands exit 0. If a pre-existing unrelated failure occurs, report it with the exact command and error.
