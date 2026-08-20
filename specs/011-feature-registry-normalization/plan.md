# 实施计划：Feature Registry 规范化

## 影响面声明

- 触碰的架构敏感面：治理资产、自动编排和 CI 门禁。
- 相关 ADR：不推翻现有 ADR；仅修正 Feature 引用和生命周期登记。
- 新增外部依赖：无。
- schema 变更：无业务数据库变更；新增 Registry JSON schema。

## 方案

以 `.agentic/feature-registry.json` 保存全局身份和生命周期事实，`delivery.json` 继续保存 Feature 内部范围、审批与验证详情。Registry 校验器对齐 specs、worktree、delivery 和状态约束；Feature 创建前必须先通过全局唯一性检查。

## 回滚

迁移前快照位于 `/tmp/alpha-feature-registry-before-9obrC0`。回滚时恢复 Registry 相关文件，并将 010 工作树、分支和规格目录移回原 004 名称；不得覆盖任务开始前已有的其他未提交修改。
