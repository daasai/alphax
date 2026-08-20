# Feature Specification: Agentic Coding 模型路由与受控并行

**Feature Branch**: `005-agentic-orchestration`  
**Created**: 2026-08-19  
**Status**: Approved for implementation

## User Scenarios & Testing

### User Story 1 - 为任务推荐合适模型

作为 Alpha 交付负责人，我可以为 Feature 中的任务生成可审计的模型与推理强度建议，并在偏离建议时记录理由。

**Acceptance**: Sol、Terra、Luna 的路由由机器策略决定；模型选择不改变风险、审批或验证要求。

### User Story 2 - 安全地并行缩短关键路径

作为实现负责人，我可以看到显式依赖图和执行波次，同时确保每个 Feature 只有一个写入所有者。

**Acceptance**: 只读任务可并行，写入任务只能归属单一 writer；依赖环、越权写入和 Feature 编号冲突会失败。

### User Story 3 - 更早发现失败并度量周期

作为评审者，我可以在实现前运行 preflight、按任务运行最小验证，并从 Evidence Bundle 区分执行、验证、审批和外部等待。

**Acceptance**: 新命令提供稳定 JSON 输出；旧版 delivery.json 继续可读；历史不完整数据不会被当作已证明的提效。

## Requirements

- **FR-001**: 提供共享、机器可读的模型路由与并行策略。
- **FR-002**: `agentic:route` 必须生成或校验任务画像、模型和推理强度。
- **FR-003**: `agentic:schedule` 必须校验依赖图、执行波次、单 writer 和只读边界。
- **FR-004**: 新 Feature 编号必须全局唯一；历史冲突必须披露但不得阻断无冲突的新 Feature。
- **FR-005**: `verify:preflight` 必须检查 Doctor、身份、画像、调度、工作树和审批。
- **FR-006**: `verify:task` 必须仅执行任务声明且被允许的最小检查。
- **FR-007**: full 验证必须在 E2E 前准备隔离数据库，且保留全部既有门禁。
- **FR-008**: `agentic:metrics` 必须区分主动执行、验证、审批和外部等待。
- **FR-009**: Evidence Bundle 必须包含路由、调度、指标和模型覆盖信息。
- **FR-010**: 旧版 delivery.json 缺少新字段时必须安全兼容。

## Success Criteria

- **SC-001**: 模型矩阵、风险升级、覆盖理由、依赖环、单 writer 和编号冲突测试通过。
- **SC-002**: Feature 003、Managed DSH 004 和已迁移为 010 的 Industry Graph Spike 形成透明的回溯基线。
- **SC-003**: 新命令输出确定性 JSON，失败时返回非零状态。
- **SC-004**: `verify:changed -- 005-agentic-orchestration` 与 Evidence Bundle 通过。
- **SC-005**: 30% 周期目标保留为三样本试点目标，不在本 Feature 中声称已经达成。

## Non-Goals

- 不调用模型 API，不实现自动派发服务。
- 不允许多个写入 Agent，不自动 commit、merge、deploy。
- 不修改 Alpha 产品运行时、数据库 schema 或金融逻辑。
