# 黄金路径与回归证据

## V3 黄金路径

- 数据状态：从空 SQLite 文件依次执行 `20260810104805_init_sprint0` 与 `20260818090000_v3_agent_workbench_loop`。
- 执行方式：`v3-golden-path.spec.ts` 与 `v3-update-inbox.spec.ts` 使用 `--repeat-each=2`、单 Worker、零 Retry、Fixture Provider。
- Convergence 定向执行：两条 V3 文件使用 `--repeat-each=2`，共 6/6 通过，耗时 7.5 秒。
- 覆盖：Agent 增量答案、2 秒首反馈/10 秒完成、AlphaBase 正式值、键盘组件选择、Proposal 焦点、显式确认、重新认证恢复、持久工作台、共享计算、失败/重试、Activity-only、乱序拒绝、单条 Inbox、两个 Impact、详情与跨用户拒绝。

## 非视觉全量回归

- 结果：41/41 通过，耗时 44.6 秒。
- 覆盖：既有 A 股筛选、行情、来源、通知、组合、自选、Research、传统路由可直达、V3 渐进导航与两条 V3 黄金路径。
- 修正：测试辅助函数先进入站点再访问 localStorage；固定自选用例在运行前删除目标标的，已额外连续两轮通过。

## 完整研发回归

- 用户于 2026-08-18 明确批准 8 个传统页面的系统字体视觉差异，并允许更新对应 Snapshot；本批准不包含 V3 新页面。
- 更新后单独视觉回归 8/8 通过；视觉批准后的最终 `verify:full` 全量 50/50 通过，耗时 55.1 秒。
- 同轮通过 TypeScript 基线（既有 4 项、预算 4、无增长）、架构约束、62 条 AlphaX 单元测试、3 条 AlphaBase 测试、文案门禁和生产构建。

## 已关闭的人工评审

- 用户已逐页批准当前五个 V3 桌面视觉检查点，包含通用 Agent 与底部固定 Composer；批准不覆盖移动端或未来新增状态。
- 用户已批准 C3 Schema Review；该批准只覆盖 Feature 003 migration/schema，不代表批准合并或生产执行。

## 尚未关闭

- T061–T067 已实现并通过定向复验；第六项 Inbox 投资影响详情视觉基线已获人工批准。
- 合并与生产批准均未开放。
