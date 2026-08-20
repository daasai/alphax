# Feature Specification: 可见结果验收门禁

**Feature Branch**: `007-visible-outcome-gate`  
**Created**: 2026-08-19  
**Status**: Approved for implementation

## User Scenarios & Testing

### User Story 1 - 阻止元数据冒充产品结果

作为交付负责人，我需要关闭用户可见 Feature 前，机器确认每个关键流程均有真实浏览器测试与用户可见断言。

**Acceptance**: 缺少流程、测试文件或可见断言时，`agentic:feature-integrity` 返回非零；合法流程通过。

### User Story 2 - 阻止伪造的任务与证据引用

作为评审者，我需要已勾选任务和 Evidence Bundle 不能引用不存在的实现或浏览器测试文件。

**Acceptance**: 缺失路径或测试名使完整性检查失败，并阻止 Feature 关闭。

## Requirements

- FR-001: 用户可见 Feature 必须登记路由、E2E、可见断言的 acceptanceFlows。
- FR-002: 已完成任务和证据引用的受控路径必须真实存在。
- FR-003: verify 与 close 必须执行完整性检查。
- FR-004: 旧 Feature 的真实状态可以重开，不得保留错误关闭结论。

## Non-Goals

- 不修复 Feature 003 的工作台结果渲染。
- 不修改产品 schema、金融计算或外部依赖。
