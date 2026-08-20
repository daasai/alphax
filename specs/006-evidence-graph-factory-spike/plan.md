# Implementation Plan: 证据图谱工厂 Spike

## Technical Context

- 在隔离 Worktree 的 `experiments/evidence-graph-factory-spike/` 中使用 Python 标准库和现有测试环境；不修改 monorepo 依赖清单。
- 以版本化 fixture 验证 12 条产业骨架、公司覆盖、关系状态和重放；fixture 不是供应商数据，也不声称为真实 PDB/SDB 结果。
- 可选实时 Tushare 探针通过环境中既有凭证运行，严格低频、只读、最小字段、无原始响应留存。无凭证或权限时仍完成离线验证，但结论为 `unverified`。

## Structure

- `experiments/evidence-graph-factory-spike/src/`：纯规范化、覆盖计算、关系准入、审计和决策逻辑。
- `experiments/evidence-graph-factory-spike/tests/fixtures/`：12 条主题骨架与脱敏关系样本。
- `experiments/evidence-graph-factory-spike/tests/`：单位与重放测试。
- `experiments/evidence-graph-factory-spike/live_probe.py`：可选实时只读 Tushare 探针；不得写出 token 或原始响应。
- `experiments/evidence-graph-factory-spike/SPIKE_REPORT.md`：实验结论与限制。

## Risk and Rollback

- 计划风险为 C2：新增外部数据访问实验与数据契约，但不触及生产包、生产数据、schema、依赖或发布。
- 外部访问只在显式存在凭证时发生；不可用时安全降级为 `unverified`。
- 回滚为删除该隔离实验目录和 Feature 规格；不影响正式 AlphaBase。

## Constitutional Compliance

- 事实、来源、状态和可重放哈希分离，满足确定性金融权威原则。
- fixture 为默认输入；网络与凭证是显式、低频的可选验证路径。
- 实验输出不包含用户状态、密钥或可再分发原始数据。
