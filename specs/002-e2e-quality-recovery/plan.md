# Implementation Plan: E2E Quality Baseline Recovery

**Branch**: `002-e2e-quality-recovery` *(planned; current checkout remains `main`)* | **Date**: 2026-08-17 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-e2e-quality-recovery/spec.md`

## Summary

恢复 AlphaX 的全量 E2E 质量门禁：先修复测试前置条件，使 13 条 Investments 场景真正执行；再把 3 条黄金路径改造成由 Fixture 明确准备、保护当前有效产品契约的稳定场景；最后对 7 个视觉差异逐页生成证据并等待产品审批。全过程禁止扩大豁免、降低断言或未经确认覆盖快照，目标是在受支持运行时连续两次达到 47/47。

## Technical Context

**Language/Version**: TypeScript 5.9；Node >=20.12，CI Node 22

**Primary Dependencies**: Playwright 1.58、Next.js 16、NextAuth 测试登录、现有 AlphaX Fixture API

**Storage**: 测试专用 SQLite `packages/alphax/prisma/alphax.db`；浏览器 localStorage；不新增 Schema

**Testing**: Playwright Chromium；现有 Vitest、dependency-cruiser、copy check 与 Agentic verification gates

**Target Platform**: 本地 macOS 与 GitHub Actions Ubuntu；Chromium；仅 Fixture 数据

**Project Type**: Next.js Web application in npm monorepo

**Performance Goals**: 单一失败场景在既有超时内快速给出可诊断结果；不以增加超时换取通过

**Constraints**: workers=1、retries=0、视觉差阈值 <=0.005；禁止生产数据、外部网络和真实凭证；快照逐页审批

**Scale/Scope**: 47 条现有 E2E；13 条初始化失败、3 条黄金路径失配、7 条视觉差异；初始代码范围限 `packages/alphax/e2e/` 与 `playwright.config.ts`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

| Principle | Result | Evidence / Constraint |
|---|---|---|
| I. User-Value Vertical Slices | PASS | 三类 Failure Cluster 分别可独立验证，最终共同恢复 Full Gate |
| II. Deterministic Financial Authority | PASS | 只使用现有 Fixture 与 AlphaBase/AlphaX 测试接口，不生成金融事实 |
| III. Explicit System and Security Boundaries | PASS | AUTH_TEST_MODE + Fixture；无生产凭证、外部网络、真实用户数据 |
| IV. Specification and Traceability | PASS | Feature 002 具备 Spec、Plan、Tasks、delivery.json 和逐项验收 |
| V. Machine Evidence Before Completion Claims | PASS | 要求目标测试及 Full Gate 连续两次通过；失败不得豁免 |
| VI. Small, Reversible, Observable Change | PASS | 初始只修改测试基础设施/契约；产品代码变更需扩大 scope 并重新审批 |

**Risk Gate**: C2。原因不是业务复杂度，而是该 Feature 修改全仓合并门禁所依赖的测试基础设施和视觉基线。实施前需要批准；每个视觉快照还需要独立产品确认。

## Project Structure

### Documentation (this feature)

```text
specs/002-e2e-quality-recovery/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── quality-gate.md
├── checklists/
│   ├── requirements.md
│   └── quality.md
├── tasks.md
└── delivery.json
```

### Source Code (repository root)

```text
packages/alphax/
├── playwright.config.ts
└── e2e/
    ├── helpers/auth.ts
    ├── investments.spec.ts
    ├── golden-paths.spec.ts
    ├── visual-baselines.spec.ts
    └── visual-baselines.spec.ts-snapshots/
```

**Structure Decision**: 不引入新测试框架或共享层。复用现有 Playwright helper 与测试 API，把环境准备集中在 `e2e/helpers/auth.ts`，业务契约保留在相应 spec，视觉基线保持逐页文件。

## Delivery Phases

### Phase 0 - Failure Inventory and Decision Records

- 以已有 Full Gate 报告建立 23 条失败到 3 个根因簇的映射。
- 固化禁止性策略：不增加 retry/skip、不过度延时、不扩大视觉阈值、不批量覆盖快照。
- 为 7 个视觉页面建立 proposed 决策记录和证据槽位。

### Phase 1 - Deterministic Browser and Fixture Setup

- 让 localStorage 清理始终发生在 AlphaX 应用来源下，并验证不会清除认证 Cookie。
- 使测试用户、组合和自选 Fixture 幂等；清理测试之间的客户端状态泄漏。
- 连续两次运行 Investments 测试集，确认 13 条场景进入真实业务断言。

### Phase 2 - Current Golden-Path Contracts

- 搜索引导：基于当前已确认入口验证“进入对话 → 澄清 → 跟进筛选”，不绑定已移除的旧入口。
- 通知：在检查前确定性准备可触发提醒的条件与事实，分别验证已读和已处理。
- 披露：确定性准备与测试用户组合/自选关联的公司，再验证披露进入研究对话。
- 每项预期调整必须在 `research.md` 记录契约依据；发现产品回归则停止并提出 scope amendment。

### Phase 3 - Page-Level Visual Review

- 对 7 个失败页面整理 expected / actual / diff。
- 给出建议结论，但不自行批准。
- 对 approved 页面逐项更新快照；rejected 页面修复产品前先扩大 scope；deferred 页面保持 Full Gate 红灯。

### Phase 4 - Convergence and Evidence

- 连续两次执行全量 47 条 E2E。
- 执行 `verify:changed`、`verify:full`，确认 lint/typecheck 精确基线不增长。
- 生成 Evidence Bundle；在 Full Gate、视觉审批或 C2 合并审批缺失时拒绝 close。

## Post-Design Constitution Check

PASS。设计没有新增依赖、Schema、生产权限或金融计算路径；视觉决策和产品源代码变更均保留显式人工责任转移点。

## Complexity Tracking

无 Constitution 例外。C2 是既定审批等级，不是对原则的豁免。
