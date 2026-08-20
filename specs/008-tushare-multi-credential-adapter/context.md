# Context Pack: 008-tushare-multi-credential-adapter

Generated: 2026-08-20T04:32:30.994Z

## Delivery State

- Status: verifying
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

- docs/adr/0012-tushare-multi-credential-gateway.md
- package-lock.json
- packages/alphabase/.env.example
- packages/alphabase/package.json
- packages/alphabase/src/domain/contracts.ts
- packages/alphabase/src/market/fixtureAdapter.ts
- packages/alphabase/src/market/index.ts
- packages/alphabase/src/market/tushareAdapter.ts
- packages/alphabase/src/market/tushareClient.ts
- packages/alphabase/src/market/tushareHelpers.ts
- packages/alphabase/src/mcp/server.ts
- packages/alphabase/src/tushare/catalog.ts
- packages/alphabase/src/tushare/config.ts
- packages/alphabase/src/tushare/errors.ts
- packages/alphabase/src/tushare/gateway.ts
- packages/alphabase/src/tushare/index.ts
- packages/alphabase/src/tushare/probe.ts
- packages/alphabase/src/tushare/transports/fetchTls.ts
- packages/alphabase/src/tushare/transports/normalize.ts
- packages/alphabase/src/tushare/transports/officialPro.ts
- packages/alphabase/src/tushare/transports/promax.ts
- packages/alphabase/src/tushare/transports/rateLimit.ts
- packages/alphabase/src/tushare/transports/sdkCompat.ts
- packages/alphabase/src/tushare/types.ts
- packages/alphax/scripts/probe-tushare.ts
- packages/alphax/scripts/sync.ts
- packages/alphax/tests/tushare-gateway.test.ts
- specs/008-tushare-multi-credential-adapter/delivery.json

## Required Gates

- doctor
- risk
- implementation-approval
- task-tests
- verify-changed
- verify-full
- evidence
- merge-approval
