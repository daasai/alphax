# 合同：AgentRuntime 与 Financial Tool Gateway

```ts
interface AgentRuntime {
  submit(envelope: RunEnvelope, input: RuntimeInput): Promise<RuntimeHandle>;
  events(handle: RuntimeHandle, afterSequence?: number): AsyncIterable<RuntimeEvent>;
  cancel(handle: RuntimeHandle, reason: string): Promise<ControlReceipt>;
  recover(runId: string): Promise<RuntimeHandle>;
}
```

事件：`run.started/plan.updated/tool.requested/tool.accepted/tool.denied/tool.completed/proposal.created/run.waiting/run.cancelled/run.interrupted/run.failed/run.completed`。均包含 schema、run/event ID、sequence、时间和 payloadHash。

Gateway 请求包含 `runId/toolId/entityScope/dataCutoff/normalizedInput/idempotencyKey`，权限从服务端 Grant 获取。拒绝码：`CAPABILITY_DENIED/SCOPE_DENIED/BUDGET_EXCEEDED/DATA_CUTOFF_INVALID/IDEMPOTENCY_CONFLICT`。

Runtime 只返回事件和 Proposal。Final Gate 校验金融引用、来源、权限、合规、UI Schema、组件、质量与序列，输出 `accepted|degraded|rejected`；DSH 无提交接口。
