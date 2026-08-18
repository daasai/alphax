# 契约：工作台提交、更新与 Inbox 控制面

## WorkbenchProposal

`POST /api/workbench-proposals`

基于当前用户拥有且状态为 `ready`/`partial` 的 AgentArtifact 和所选可持久化组件创建非权威 Proposal。响应包含名称、目的、上下文、组件依赖/引用模式、更新频率、重要性阈值和授权摘要。

此时不产生任何长期任务。Proposal 必须具备 owner、过期时间、状态和幂等键；取消或过期后不能提交。

## WorkbenchCommit

`POST /api/workbenches`

接受当前用户拥有的 Proposal ID、明确确认 Token 和幂等键。AlphaX 在同一事务中重新校验 Artifact 所有权、组件资格、注册表版本和引用语义，再创建 Workbench、approved WorkbenchVersion、组件引用和 ActivityEvent。

相同幂等键的重试返回同一 Workbench。

## 读取投影

- `GET /api/workbenches`：返回当前用户的渐进导航摘要。
- `GET /api/workbenches/{id}`：返回 current approved Definition 和最近成功 Run。
- `GET /api/inbox`：返回当前用户需要处理的事项。
- `GET /api/inbox/{id}`：返回 Impact、Run、前后值、证据和允许动作。

## SourceEvent 接入

内部 `SourceEventIngestor` 接受规范化 provider/event/entity/as-of 输入，并返回既有或新建事件回执。生产 Transport 不在本 Feature 范围内。

Fixture 验收入口只有在 `MARKET_DATA_PROVIDER=fixture` 且启用测试认证时存在；其他环境必须拒绝。

## 更新语义

1. 去重或识别冲突事件。
2. 按实体、数据和方法依赖解析受影响的 approved live refs。
3. 合并兼容的 AlphaBase 计算请求。
4. 为每个受影响 Workbench/Version 记录一个不可变 WorkbenchRun。
5. 失败/部分成功时保留最近成功投影。
6. 所有结果写 Activity。
7. 只有重要或需要处理的 Impact 才进入最多一条聚合 InboxItem。

## 安全与金融不变量

- 所有读写均从认证 Session 推导 owner。
- 跨用户 ID 使用 not-found 语义，并留下安全审计证据。
- AlphaBase 只接收金融输入，不接收 `userId`、工作台名称、通知策略或产品意图。
- UI 和模型不能绕过 AlphaX 校验直接调用 Commit Service。
- 任何 Route 均不得执行交易或输出个性化买卖建议。
