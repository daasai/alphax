# Contract: Feature 002 Quality Gate

## Invariants

1. Node 运行时满足项目 Doctor；测试使用 Fixture 和测试认证。
2. Playwright `workers=1`、`retries=0`；不得新增 skip 或条件豁免。
3. 视觉差阈值不得高于 `0.005`。
4. 快照更新粒度是一条已批准的 route decision，而不是整个测试集。
5. 产品源代码不在初始 scope；需要修改时必须先更新 Spec、Plan、delivery scope 与 C2 审批。
6. 两次连续 Full Gate 都必须是 47 passed、0 failed、0 skipped。

## Required Evidence

- Investments 目标测试连续两次结果；
- 三条黄金路径各自的 Fixture/入口契约说明与连续两次结果；
- 七个视觉页面的 expected / actual / diff 和审批状态；
- 两次 Full Gate 报告；
- lint/typecheck 非增长结果；
- `verify:changed`、`verify:full` 与 Agentic Evidence Manifest。

## Failure Semantics

- 任一 deterministic、security、financial、cross-user 或 visual approval gate 失败，Feature 状态保持 active/awaiting-decision。
- 不得用模型判断、口头解释或新增 baseline 将失败改写为通过。
- 缺少证据等同于未运行，不等同于通过。
