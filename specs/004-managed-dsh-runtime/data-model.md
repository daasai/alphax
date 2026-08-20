# 数据模型：Managed DSH 受控运行时

- **RunEnvelope**：`runId/userScopeHash/purpose/dataCutoff/profileRef/modelPolicyRef/toolGrants/budget/idempotencyRoot/expiresAt/schemaVersion`；不可变且不含凭证或完整长期记忆。
- **CuratedProfile**：package、commit、integrity、Plugin/Tool manifest、网络/沙箱策略和 `active|revoked` 状态；Run 中引用不可变。
- **RuntimeRun**：Runtime 类型、Session、Profile、状态、lastSequence、checkpoint、时间与失败码。
- **RuntimeEvent**：`runId+sequence` 唯一；同 hash 重放幂等，不同 hash 冲突失败关闭。
- **ToolGrant/Invocation**：工具、对象、截点、调用/成本上限、规范输入 hash、幂等键、AlphaBase 引用和脱敏审计。
- **ArtifactProposal/FinalGateDecision**：候选文字/UI/证据/数值与逐规则 `accepted|degraded|rejected` 决策。
- **EvalCase/EvalRun/QualityReport**：固定输入、必需事实、禁止主张、故障；绑定 commit/Profile/model/Prompt/Rubric/data/evaluator 版本与报告 hash。

状态机：`created → running ↔ waiting → completed`；`running|waiting → cancelling → cancelled`；非终态可进入 `interrupted|failed`；满足策略时 `interrupted|failed → retrying → running`。终态不可反向修改。

所有权：DSH 持短期 Session；AlphaBase 持金融事实；AlphaX 持授权、审计、Final Gate 和用户 Artifact；Evidence 只引用版本/hash。
