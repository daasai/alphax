# 契约：Alpha Agent 与受控 Generative UI

## 创建答案

`POST /api/agent/answers`

认证请求体：

```json
{
  "query": "比较沪深300ETF和红利ETF过去三年的收益风险与行业暴露",
  "context": {
    "entities": ["510300.SH", "510880.SH"],
    "period": "3Y",
    "benchmark": "000300.SH"
  }
}
```

服务端从 Session 解析用户，不接受请求体传入 `userId`。

## 有序流事件

```text
answer.started
answer.text.delta*
answer.component*
answer.evidence*
answer.completed | answer.failed
```

每个事件包含 `schemaVersion`、`artifactId`、`sequence`、`occurredAt`。同一 Artifact 的 sequence 严格递增。组件只有通过注册表、schema、权限和金融引用校验后才能发送。

## GenerativeAnswer 不变量

- 节点必须引用已注册的 `type@version`。
- 拒绝未知类型、字段和动作。
- 正式金融值必须引用 AlphaBase Result/Fact/Calculation ID。
- 只允许语义动作：`recompute`、`inspect_evidence`、`select_component`、`propose_workbench`。
- 节点不得包含可执行源码、HTML、网络动作、数据库查询或 Provider Credential。
- Renderer 失败时展示该组件的文字/证据 fallback。

## 重算

`POST /api/agent/answers/{artifactId}/recompute`

只接受白名单上下文变化（`period`、`benchmark`），并创建新的不可变 Artifact/结果版本，不修改历史 Artifact。

## 错误契约

错误包含稳定 Code 和安全信息。P0 Code：`ENTITY_AMBIGUOUS`、`ENTITY_UNSUPPORTED`、`COMPONENT_REJECTED`、`FINANCIAL_REFERENCE_INVALID`、`PERMISSION_DENIED`、`RESULT_PARTIAL`、`RESULT_FAILED`、`STALE_ARTIFACT`。

## 无障碍契约

- 流式状态使用可访问的 `status`/live region，播报阶段和完成/失败结果，不逐 Token 干扰用户。
- 新组件到达不得抢夺焦点；焦点只因用户动作移动。
- 参数、组件选择、证据展开和提交均支持键盘及可见 focus。
- fallback 保留与结构化组件相同的关键数值、证据、状态和限制。

