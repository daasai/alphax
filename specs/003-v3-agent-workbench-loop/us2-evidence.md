# US2 证据（隔离工作区）

- 单元测试覆盖：未确认不创建、确认 Token、幂等重试、`live` 引用、空选择、伪造 Artifact/组件与跨用户确认拒绝。
- 页面/API 使用 Worktree 本地 SQLite/Prisma 持久化 AgentArtifact、Proposal、Workbench、版本与组件引用；浏览器黄金路径已验证跨请求恢复。
- Prisma Client 生成通过；两套 migration 已从零完整执行；`prisma migrate diff --from-migrations ... --to-schema-datamodel ... --exit-code` 返回 `No difference detected`。首次从零验证发现历史迁移缺失 SavedSearch、MonitorCondition、NotifyPreference，现已在本 Feature migration 中补齐。
- 视觉 `/workbenches/[id]` 尚未逐页批准。
