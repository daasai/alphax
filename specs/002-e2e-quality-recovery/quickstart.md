# Quickstart: Feature 002 Validation

## Prerequisites

```bash
nvm use 22
npm ci
npm run db:generate -w alphax
npm run agentic:doctor
```

所有命令从仓库根目录执行，默认 `MARKET_DATA_PROVIDER=fixture`。不得加载生产凭证。

## Targeted Reproduction

```bash
npm run test:e2e -w alphax -- e2e/investments.spec.ts
npm run test:e2e -w alphax -- e2e/golden-paths.spec.ts
npm run test:e2e -w alphax -- e2e/visual-baselines.spec.ts
```

失败证据位于 `packages/alphax/test-results/`，HTML 报告位于 `packages/alphax/playwright-report/`。

## Visual Review

先运行视觉测试并审阅 expected / actual / diff。没有对应 Visual Baseline Decision 的人工批准时，禁止使用 `--update-snapshots`。

获批后只更新明确页面，例如：

```bash
npm run test:e2e -w alphax -- e2e/visual-baselines.spec.ts --grep "Dashboard layout baseline" --update-snapshots
```

## Convergence

在同一变更集上连续执行两次：

```bash
npm run test:e2e
npm run test:e2e
```

每次预期结果：47 passed、0 failed、0 skipped。

随后运行：

```bash
npm run verify:changed -- 002-e2e-quality-recovery
npm run verify:full -- 002-e2e-quality-recovery
npm run agentic:evidence -- 002-e2e-quality-recovery
```

只有 Full Gate、Evidence、视觉审批和 C2 合并审批齐全后，才能运行 `agentic:close`。
