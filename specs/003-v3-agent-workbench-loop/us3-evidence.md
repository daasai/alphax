# US3 证据（隔离工作区）

- 单元测试覆盖：相同 `userId + provider + externalKey + payloadHash` 幂等、冲突/乱序 payload、Activity-only、两个工作台两个 Run、一条 InboxItem 两个 Impact。
- 浏览器：`v3-update-inbox.spec.ts` 连续两轮通过，验证两个持久化工作台、共享计算引用、失败/重试与最近成功引用、Activity-only、乱序拒绝、一条 InboxItem、两个 WorkbenchImpact、详情投影和跨用户读取拒绝。
- 事件入口仅在 `MARKET_DATA_PROVIDER=fixture` 且认证后开放；生产 Queue/Scheduler/Transport 不在本 Feature。
- 限制：生产 Queue/Scheduler/Transport 与生产失败恢复演练不属于本 Feature；不得把 Fixture 控制面结果表述为生产运行能力。
