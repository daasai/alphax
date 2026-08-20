# Feature 规格：Feature Registry 规范化

**Feature Branch**：`011-feature-registry-normalization`

## 目标

建立全局唯一、可机器校验的 Feature Registry，消除历史编号冲突和自由文本状态，避免后续自动编排选择错误 Feature、复用端口或错误判断完成状态。

## 验收要求

- **FR-001**：Feature 编号和 Feature ID 必须跨主工作区及所有 Git worktree 全局唯一。
- **FR-002**：Registry 状态必须来自有限枚举；阻塞原因与审批状态不得编码进 `status`。
- **FR-003**：`ready-to-merge`、`completed`、`superseded` 必须满足各自时间、审批和引用约束。
- **FR-004**：004 保留给 Managed Runtime；Industry Graph Spike 迁为 010，并登记被 006 取代。
- **FR-005**：001 不伪造历史审批，登记为 `integrated-unreconciled`。
- **FR-006**：编号冲突、非法状态、缺失目标和完成状态缺少 Git 事实时，确定性门禁必须失败。

## 非目标

- 不提交、合并、推送、部署或清理包含用户修改的工作树。
- 不补造历史审批、证据或提交。
- 不改变 AlphaX、AlphaBase 的业务行为或数据库 schema。
