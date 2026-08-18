# 数据模型：V3 P0 Agent 到工作台黄金路径

## 所有权与权威边界

- AlphaX 持有下列全部用户态实体，并在服务边界强制校验 `userId`。
- AlphaBase 持有正式 Fact、SourceRef、金融方法版本和 CalculationSnapshot；AlphaX 保存稳定引用和获批投影，不建立第二套计算真相。
- 模型输出在通过组件、金融、权限和提交校验前只是 Proposal。

## 实体

### UserAgent

每个认证用户唯一的长期逻辑身份，不是常驻进程。

| 字段 | 约束 |
|---|---|
| `id` | 稳定 ID |
| `userId` | 唯一认证所有者 |
| `status` | `active`、`suspended` |
| `policyVersion` | 必填 |
| `createdAt`、`updatedAt` | 可审计时间 |

### AgentArtifact

不可变的已接受答案快照。

| 字段 | 约束 |
|---|---|
| `id`、`userId`、`userAgentId` | 必填所有权关系 |
| `conversationId` | 可选的既有对话引用 |
| `kind` | P0 为 `etf_comparison` |
| `status` | `streaming`、`ready`、`partial`、`failed`、`superseded` |
| `contextJson` | 实体、周期、基准和 as-of 上下文 |
| `answerJson` | 通过校验的 GenerativeAnswer；完成后不可变 |
| `resultRefsJson` | AlphaBase run/calculation/fact/source 引用 |
| `schemaVersion`、`rendererVersion` | 兼容性标识 |
| `createdAt`、`completedAt` | 生命周期时间 |

### ComponentDefinition

由代码注册表持有，P0 不入库。

| 字段 | 约束 |
|---|---|
| `type`、`version` | 注册表唯一键 |
| `propsSchema` | 闭合 schema，拒绝未知字段 |
| `actions` | 仅允许语义动作白名单 |
| `persistable` | 显式布尔值 |
| `requiredResultRefs` | 正式结果依赖 |
| `fallback` | 可访问的文字/证据降级表达 |

P0 类型：`metric_comparison`、`series_comparison`、`exposure_table`、`evidence_list`、`parameter_controls`，以及不可持久化的布局/文字节点。

### WorkbenchProposal

有时效、非权威的工作台提案。

| 字段 | 约束 |
|---|---|
| `id`、`userId`、`sourceArtifactId` | 必填所有权与来源 |
| `status` | `draft`、`confirmed`、`cancelled`、`expired` |
| `name`、`purpose` | 提议的名称与目的 |
| `contextJson`、`componentsJson` | 待确认上下文、组件与依赖 |
| `updatePolicyJson`、`notificationPolicyJson` | 待确认长期义务 |
| `expiresAt` | 过期后禁止提交 |
| `idempotencyKey` | 用户范围内唯一 |
| `confirmedWorkbenchId` | 仅确认成功后存在 |

取消、过期或未确认的 Proposal 不得创建定期任务。

### Workbench

稳定的用户可见身份。

| 字段 | 约束 |
|---|---|
| `id`、`userId` | 所有者范围内身份 |
| `name` | 规范化后在活跃工作台中唯一 |
| `purpose` | 必填 |
| `status` | `active`、`paused`、`archived` |
| `creationKey` | 用户范围内唯一，保证提交幂等 |
| `currentVersionId` | 只能指向用户批准版本 |
| `lastSuccessfulRunId` | 可空；不得指向失败运行 |
| `createdAt`、`updatedAt` | 必填 |

### WorkbenchVersion

不可变的工作台定义版本。

| 字段 | 约束 |
|---|---|
| `id`、`workbenchId`、`version` | 组合唯一且版本递增 |
| `status` | `proposed`、`approved`、`rejected`、`superseded` |
| `contextJson` | 实体、周期、基准、币种和数据范围 |
| `layoutJson` | 只包含注册 slot |
| `methodRefsJson` | 版本化方法引用 |
| `updatePolicyJson` | P0 的按周/事件更新契约 |
| `notificationPolicyJson` | 重要性阈值与路由语义 |
| `sourceArtifactId` | 来源答案 |
| `approvedAt`、`createdAt` | 审批证据 |

同一工作台只能有一个 current 版本，`proposed` 版本不得调度任务。

### WorkbenchComponentRef

| 字段 | 约束 |
|---|---|
| `id`、`workbenchVersionId`、`slotKey` | 一个版本中的 slot 唯一 |
| `componentType`、`componentVersion` | 已注册定义 |
| `referenceMode` | `live`、`locked`、`fork` |
| `sourceArtifactId`、`sourceComponentId` | 必填来源 |
| `resultRefJson` | 数据、计算、方法引用 |
| `forkedPayloadJson` | 仅 `fork` 可存在 |

### SourceEvent

跨工作台共享的规范触发事件。

| 字段 | 约束 |
|---|---|
| `id` | 内部 ID |
| `provider`、`externalKey` | 去重组合唯一键 |
| `eventType`、`entityRefsJson`、`asOf` | 规范语义 |
| `payloadHash` | 检测相同键的冲突 payload |
| `status` | `accepted`、`processing`、`processed`、`partial`、`failed`、`conflict` |
| `receivedAt`、`processedAt` | 审计时间 |

### WorkbenchRun

不可变执行记录。

| 字段 | 约束 |
|---|---|
| `id`、`userId`、`workbenchId`、`workbenchVersionId` | 必填 |
| `sourceEventId` | P0 中与 workbench/version 组合唯一 |
| `status` | `queued`、`running`、`ready`、`partial`、`failed`、`cancelled` |
| `inputRefsJson`、`calculationRefsJson`、`outputJson` | 不可变证据 |
| `previousSuccessfulRunId` | 降级显示/回滚引用 |
| `startedAt`、`completedAt`、`errorJson` | 可诊断生命周期 |

### InboxItem

需要用户处理的投影，不是未读事件集合。

| 字段 | 约束 |
|---|---|
| `id`、`userId`、`sourceEventId` | 所有者和事件 |
| `decisionContextKey` | P0 为重要更新或可处理失败 |
| `title`、`summary`、`severity` | 非 Advisory 说明 |
| `status` | `open`、`snoozed`、`handled`、`dismissed` |
| `createdAt`、`handledAt`、`snoozedUntil` | 生命周期 |

唯一约束：`userId + sourceEventId + decisionContextKey`。

### WorkbenchImpact

| 字段 | 约束 |
|---|---|
| `id`、`inboxItemId`、`workbenchRunId` | 一条 Item 中每次 Run 一个影响 |
| `workbenchId`、`componentRefId` | 受影响界面 |
| `materiality` | `informational`、`material`、`action_required` |
| `beforeJson`、`afterJson`、`evidenceRefsJson` | 可解释差异 |

### ActivityEvent

追加式审计投影，记录 actor、object、action、source event、version 和时间。ActivityEvent 不得仅因未读自动升级为 InboxItem。

## 状态迁移

```text
AgentArtifact: streaming → ready | partial | failed
WorkbenchProposal: draft → confirmed | cancelled | expired
WorkbenchVersion: proposed → approved | rejected；approved → superseded
Workbench: active ↔ paused → archived
SourceEvent: accepted → processing → processed | partial | failed | conflict
WorkbenchRun: queued → running → ready | partial | failed | cancelled
InboxItem: open ↔ snoozed → handled | dismissed
```

## 幂等与回滚

- 重复的 `provider + externalKey + payloadHash` 返回既有事件结果。
- 相同 externalKey 携带不同 payloadHash 时进入 `conflict`，禁止覆盖。
- `workbenchVersionId + sourceEventId` 防止重复运行。
- `userId + sourceEventId + decisionContextKey` 防止重复 InboxItem。
- `userId + idempotencyKey` 防止重复 Proposal/提交。
- 失败或部分成功 Run 不得替换 `lastSuccessfulRunId`。
- 回滚通过显式提交切换 current approved version，并写 ActivityEvent；历史记录保持不可变。
