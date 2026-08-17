# Data Model: E2E Quality Baseline Recovery

本 Feature 不新增产品数据库实体。以下对象是交付证据模型，存放在 Feature 文档和 Evidence Bundle 中。

## Failure Cluster

| Field | Meaning |
|---|---|
| id | 稳定编号，例如 FC-LOCALSTORAGE |
| affectedTests | 受影响测试名称列表 |
| reproduction | 最小复现命令 |
| rootCause | 有证据支持的根因 |
| resolution | 修复或契约调整说明 |
| status | observed / diagnosed / fixed / verified |

状态流：`observed → diagnosed → fixed → verified`。若根因证据不足，不能进入 fixed。

## Accepted Behavior

| Field | Meaning |
|---|---|
| capability | 被保护的用户能力 |
| authority | PRD、明确产品决策或当前受支持契约 |
| preconditions | Fixture、认证和业务对象条件 |
| observation | 稳定且可访问的验证点 |
| exclusions | 不应由该场景推断的行为 |

## Visual Baseline Decision

| Field | Meaning |
|---|---|
| route | 页面路径 |
| expected | 原快照证据路径 |
| actual | 当前渲染证据路径 |
| diff | 差异图路径与比例 |
| recommendation | Agent 的建议：accept / repair / defer |
| decision | proposed / approved / rejected / deferred |
| rationale | 人工决定理由 |
| approvedBy / approvedAt | 审批者与时间 |

状态流：`proposed → approved | rejected | deferred`。只有 approved 可以更新对应快照。

## Quality Run Evidence

| Field | Meaning |
|---|---|
| featureId | `002-e2e-quality-recovery` |
| commit / changedPaths | 被验证的精确变更 |
| runtime | Node、浏览器与环境模式 |
| command | 实际执行命令 |
| total / passed / failed / skipped | 测试计数 |
| artifacts | 报告、截图、Trace 和日志 |
| sequence | 连续验证的第 1 或第 2 次 |

两次 Full Gate 必须指向同一变更集且 skipped 为 0。
