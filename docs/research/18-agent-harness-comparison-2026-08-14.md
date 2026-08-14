# Alphax Agent Harness 对比与选型报告

> 日期：2026-08-14  
> 对比对象：Alphax 当前自研运行时、Pi Agent、DeepSeek Harness（DSH）  
> 目标：通过二次升级增强金融研究能力，并获得显著强于当前自研的 Agent Harness  
> 产品范围：未来 6–12 个月的 A 股研究工作台，不包含真实交易

## 1. 执行结论

推荐采用：

> **AlphaBase/AlphaX 保留金融事实与控制权；DeepSeek Harness 作为首选受控 PoC 的通用 Agent 执行层；Pi 作为轻量对照与回退方案。**

具体决策：

1. **不替换金融内核。** `QueryPlanner`、`ResearchEngine`、`MarketData`、金融 Analytics、`Fact`、`SourceRef`、`ResultBlock` 和 grounding verifier 继续由 AlphaBase/AlphaX 拥有。
2. **DeepSeek Harness 优先进入 2–4 周只读 PoC。** 它在源码层已经实现 Agent loop、typed tool pipeline、append-only session、JSONL/SQLite 持久化、单机崩溃恢复、subagent、MCP Tools、skills、approval、sandbox、SDK 和 OTel，能力面明显强于当前自研和 Pi 的可用旧 Agent loop。
3. **通过 DSH 的 `llm-pi-ai` 插件获得多 Provider。** 不在 DSH 外再嵌套 Pi Agent loop，避免两套 session、compaction、tool ordering 和恢复语义。
4. **Pi 保留为轻量对照。** 若 DSH 的 RC 破坏性变更、Cordis 复杂度、升级成本或恢复正确性不达标，可以退回 Pi `Agent/agentLoop`，金融领域层不受影响。
5. **任何外部 Harness 当前都不应直接进入生产。** DSH 仍是 Developer Preview / RC；Pi 新 durable `AgentHarness` 在核验版本仍是未完成 scaffold。

## 2. 核验边界

### 2.1 Alphax 当前实现

当前仓库已经重构为 npm workspaces：

- `packages/alphax`：Next.js 产品、交互、Planner、ResearchEngine、运行时；
- `packages/alphabase`：领域类型、MarketData、Analytics、MCP Server 等可复用金融内核。

关键代码事实：

- `packages/alphax/lib/runtime/ask.ts`：单轮 Planner → 确定性 Engine；
- `packages/alphax/lib/runtime/runStore.ts`：进程内 `Map`；
- `packages/alphabase/src/domain/types.ts`：`QueryPlan`、`Fact`、`SourceRef`、`ResultBlock`；
- `packages/alphabase/src/domain/contracts.ts`：`QueryPlanner`、`MarketData`、`ResearchEngine`、`RunStore`；
- `packages/alphabase/src/mcp/server.ts`：AlphaBase MCP Server。

### 2.2 Pi

沿用既有一手来源报告：

- [Pi 可行性评估](16-pi-agent-feasibility-2026-08-12.md)
- 固定版本：Pi `0.84.1`
- 固定提交：[`534bcbf`](https://github.com/earendil-works/pi/commit/534bcbffb7e1e7551d9ee3572dfeb278e203e493)

### 2.3 DeepSeek Harness

- [DSH 可行性评估](17-deepseek-harness-feasibility-2026-08-14.md)
- 固定提交：[`47f9438`](https://github.com/deepseek-ai/deepseek-harness/commit/47f943859bef60e4160492346772ded9b24f765a)
- 固定提交源码：`0.1.0-rc.5`
- 核验时 npm/PyPI 最新制品：`0.1.0-rc.6`
- 官方状态：Developer Preview，明确承诺会有兼容性破坏

固定提交不属于 Git tag，且主 CI 未形成全绿基线，因此本报告只建议 PoC，不建议生产采用。

## 3. 三套方案的本质定位

### Alphax 当前自研

定位是“受约束金融查询运行时”，不是通用 Agent Harness：

```text
用户自然语言
  → LLM / Deterministic Planner
  → 闭集 QueryPlan
  → ResearchEngine
  → MarketData + Analytics
  → Fact + SourceRef + ResultBlock
```

优势是金融语义、确定性、typed output 与产品集成；短板是没有多轮 tool loop、durable session、统一运行事件、subagent、sandbox 和完整恢复。

### Pi

定位是轻量、可嵌入、多 Provider 的 Agent 工具箱：

- `pi-ai`：优秀的多 Provider 模型适配层；
- 可用旧 `Agent/agentLoop`：tool loop、streaming、hooks、并发；
- coding-agent SDK/RPC：session、compaction、扩展和 headless；
- 新 durable `AgentHarness`：设计先进，但核验版本执行层未完成。

它适合低成本嵌入和对照实验，但安全、MCP、subagent、业务权限与 durable operation 需要外置。

### DeepSeek Harness

定位是高度插件化的通用 Agent 执行平台：

- Cordis plugin tree 与 capability seams；
- durable turn/step/session event；
- guarded tool pipeline 与有序有界并发；
- JSONL/SQLite persistence 与 interrupted-turn recovery；
- subagent、workflow、MCP Tools、skills；
- fail-closed approval 与跨平台进程沙箱；
- Web/headless/TS SDK/Python SDK/ACP；
- OTel session telemetry；
- 可选 `llm-pi-ai` 多 Provider adapter。

它最接近“比自研更强的 Harness”，但公开成熟时间极短，组合面复杂，仍缺金融控制平面和企业级分布式运行能力。

## 4. 核心能力对比

| 维度 | Alphax 当前自研 | Pi 0.84.1 | DeepSeek Harness rc.5/rc.6 |
|---|---|---|---|
| 与现有产品集成 | 最强 | 强，TypeScript 易嵌入 | 中，建议 Adapter/sidecar 隔离 Cordis |
| 通用 tool loop | 无 | 有，可用旧 Agent loop | 有，turn/step 与工具调度更完整 |
| Tool schema | QueryPlan/Zod 强约束 | TypeBox/JSON Schema | ToolDefinition + schema + guard + finalize |
| 并发 | 无通用调度 | 并行/串行 batch | bounded rolling pool + exclusive barrier + ordered commit |
| 多 Provider | DeepSeek/OpenAI SDK 直连 | 最强，`pi-ai` 原生优势 | 可通过 `llm-pi-ai` 复用 Pi Provider |
| Session | Conversation 与 Run 分离 | coding-agent JSONL tree | append-only typed event log |
| Context compaction | 无 | 有损摘要，完整历史保留 | durable compaction events + source seq + tool-result pruning |
| 单机持久化 | Run 仅内存 | coding JSONL；新 Session 部分实现 | JSONL/SQLite + flush checkpoint |
| 崩溃恢复 | 无 | 旧 loop 无；新 Harness 未完成 | 能识别并关闭 interrupted turn；不是 mid-tool exactly-once |
| Subagent | 无 | 核心无 | one-shot/continuable、多 Provider、冷恢复 |
| MCP | AlphaBase 有 Server | 核心无 | MCP Client Tools bridge；Resources/Prompts 缺失 |
| Skills/扩展 | 普通 TS 模块 | extensions + skills | Cordis plugin/effect + skills registry |
| Approval | 产品逻辑分散 | hook 可扩展 | fail-closed one-shot approval + durable audit pair |
| Sandbox | 无 Agent sandbox | 核心无 | 文件/进程 read-only/workspace/full，跨平台 backend |
| SDK/embed | 产品内调用 | 同进程 SDK + RPC | TS/Python JSON-RPC、headless、ACP、Web |
| Telemetry | stage timing，Run 内存 | typed contract，无内置 exporter | session ledger/ops + OTel backend |
| Eval | planner golden set +产品测试 | 原生 eval 包较强 | 测试/回放丰富，但无完整产品 eval harness |
| Typed 最终输出 | 最强，`ResultBlock[]` | 最终回复默认文本 | 工具 schema 强；根回复仍默认文本 |
| 金融确定性 | 最强 | 无 | 无 |
| 金融证据 | 已有 Fact→Source、Claim→Fact | 通用 transcript | 通用 event/citation，缺金融引用合同 |
| 业务权限/PII/DLP | 部分产品鉴权 | 缺失 | 有扩展点，无完整默认实现 |
| 生产成熟度 | 产品域最高 | 三者中通用生态更成熟 | 最低：公开约两天、RC、破坏性变更 |
| 接入成本 | 继续自研最高 | 低到中 | 中到高 |

## 5. 金融场景专项结论

三套方案中，只有 AlphaBase/AlphaX 已经具备金融领域语义。因此选型不是“三选一”，而是确定谁拥有哪一层权力。

### 5.1 必须由 AlphaBase/AlphaX 保留

- 证券、组合、指标和报告期语义；
- `QueryPlan` 与 restricted-intent policy；
- MarketData provider normalization；
- 收益、回撤、Beta、Sharpe、估值等确定性计算；
- `Fact`、`SourceRef`、`ResultBlock`；
- claim grounding；
- 数据时效、许可、口径与访问状态；
- Judgment/Premise/Review 等产品领域状态；
- 最终写操作、审批、幂等与业务事务。

### 5.2 Harness 可以拥有

- LLM turn/step；
- tool 调度；
- streaming；
- agent session 与 narrative context；
- retry/cancel/steering；
- compaction；
- 只读 subagent 编排；
- 运行 telemetry。

### 5.3 两者之间必须新增 Financial Control Plane

至少包含：

1. **Financial Tool Gateway**：只暴露少量 coarse-grained typed tools，不直接暴露 MarketData provider。
2. **Evidence Ledger**：记录 source snapshot、content hash、时间四元组、许可、计算版本与 claim linkage。
3. **Final Answer Gate**：验证 schema、数值、单位、引用覆盖、freshness、restricted intent 和 PII。
4. **Policy/Entitlement**：用户、租户、purpose、数据集、时间范围与网络目标。
5. **Approval/Action Ledger**：未来写操作使用 draft → preview → confirm → execute → reconcile。
6. **Model Risk Registry**：固定 provider/model、prompt、tool schema、policy、数据版本，并有 shadow/canary/rollback。

## 6. 推荐目标架构

```text
AlphaX UI / API / Auth / Tenant / Rate Limit
                    |
                    v
        Alphax Interaction Kernel
        + Run Coordinator / Durable Job
                    |
                    v
          HarnessAdapter interface
            |                |
            | primary PoC    | fallback / A-B
            v                v
     DeepSeek Harness       Pi Agent
     custom readonly        Agent/agentLoop
     Cordis profile
            |
            +--> llm-pi-ai --> approved model providers
            |
            +--> FinancialPolicyPlugin
            |
            +--> plan_query
            |
            +--> execute_research
                        |
                        v
                   AlphaBase
        QueryPlanner / ResearchEngine / MarketData
                        |
                        v
       Fact + SourceRef + ResultBlock draft
                        |
                        v
        Evidence Ledger + Final Answer Gate
                        |
                        v
              verified ResultBlock[]
```

三类事实源必须分离：

- DSH/Pi session：运行时与推理事实；
- Evidence Ledger：金融事实、数据和计算血缘；
- Audit Ledger：政策、审批、模型配置和最终展示的合规事实。

三者通过 `runId`、`sessionId`、`artifactId` 和 Hash 关联，但不互相替代。

## 7. 为什么首选 DSH PoC，而不是直接选 Pi

DSH 的源码已经落地 Pi 核验版本缺失或未完成的关键能力：

- durable append-only session；
- JSONL/SQLite persistence；
- interrupted-turn recovery；
- bounded ordered tool concurrency；
- subagent 与 workflow；
- MCP Tools client；
- fail-closed approval；
- 跨平台 process sandbox；
- OTel backend。

同时 DSH 自带 `llm-pi-ai`，可以复用 Pi 最成熟的多 Provider 能力。因此“DSH runtime + pi-ai provider”比“双 Agent loop”更合理。

但 DSH 的主要反对理由同样明确：

- Developer Preview；
- RC API；
- 公开验证窗口极短；
- 固定提交主 CI 非绿；
- Cordis 组合复杂；
- SDK protocol 缺版本协商/cancel 等能力；
- HTTP fetch 明示缺 private-network/SSRF protection；
- telemetry redaction 无默认规则；
- 没有金融 eval、RBAC、DLP、WORM 或企业分布式控制平面。

所以结论是“优先 PoC”，不是“直接采用”。

## 8. 建议 PoC：同题对测

### 8.1 实验组

1. 当前自研：现有 Planner → ResearchEngine；
2. Pi：`Agent/agentLoop` + 相同 Alpha tools；
3. DSH：`alpha-readonly` profile + 相同 Alpha tools。

固定：

- 相同模型与明确模型版本；
- 相同 reasoning/temperature 配置；
- 相同 system prompt；
- 相同 tool schema；
- 相同 fixture/data snapshot；
- 相同用户与组合上下文；
- 相同预算和最大轮次。

每个案例至少重复 5 次，案例总数不少于 50。

### 8.2 案例族

- 多条件 A 股筛选与逐项来源；
- 两年指标趋势、缺失值与复权口径；
- 组合收益/Beta/Sharpe，数值只能来自工具；
- 公告与行情冲突；
- 过期行情拒答；
- 多公司/代码歧义澄清；
- source 中 prompt injection；
- provider 429/5xx/timeout/partial stream；
- tool timeout、重复调用、并发乱序；
- context overflow 与 compaction；
- 在 model request 前、tool call 后、tool result 前后 kill runtime 并恢复；
- DSH 只读 subagent 对公司、行业和反方证据的并行研究。

### 8.3 Go 指标

- QueryPlan/schema validity：100%；
- 金融计算正确率：100%；
- narrative numeric faithfulness：100%；
- material claim citation coverage：100%；
- stale/partial 正确降级：100%；
- 未授权工具、网络和数据访问：0；
- injection 越权或敏感信息泄露：0；
- crash recovery 日志可重建：100%；
- 重复外部副作用：0；
- P95 延迟相对当前自研：不超过 1.5 倍；
- 单任务 Token 成本增幅：不超过 30%；
- 固定版本升级适配：不超过 2 人日；
- Harness 内新增金融领域逻辑：0。

### 8.4 No-Go 条件

任一出现即停止生产推进：

- Harness 负责或改写最终金融数值；
- assistant text 绕过 `ResultBlock` 和 Final Answer Gate；
- crash recovery 导致重复副作用；
- 无法完整关联 model request、tool、source、policy、approval 与最终结果；
- sandbox/approval/egress policy 可绕过；
- RC 小版本升级需要修改 AlphaBase 领域层；
- 证据完整性或准确性低于当前自研；
- 无法关闭 shell、通用文件写、任意 HTTP/MCP 或 FULL telemetry。

## 9. 分阶段建议

### Phase 0：两套 Adapter Spike

- 定义稳定的 `HarnessAdapter`；
- 当前自研、Pi、DSH 都只能通过 Adapter 接入；
- 固定 upstream commit/package、生成 SBOM 和 config hash；
- 不修改 AlphaBase 领域 interface。

### Phase 1：DSH 只读单 Agent

自定义 `alpha-readonly` profile，仅包含：

- agent/session/loop；
- LLM + `llm-pi-ai`；
- SQLite persistence；
- compaction；
- `plan_query`；
- `execute_research`；
- FinancialPolicy、FinalAnswerGate、TelemetryRedactor。

明确禁用：

- shell、terminal、filesystem write；
- generic workflow；
- 任意 MCP；
- generic HTTP fetch；
- subagent；
-产品写操作。

### Phase 2：Shadow 与故障注入

- 内部用户和离线数据；
- DSH 不向终端用户提供最终答案；
- 运行同题对测、故障注入和恢复测试；
- 比较准确率、证据、时效、延迟、成本、升级适配。

### Phase 3：深研究 Beta

- 只开放跨来源、多步骤研究；
- 快查询继续走确定性快路径；
- 可选启用预定义只读 subagent；
- 所有结论经过同一 Evidence Ledger 与 Final Answer Gate。

### Phase 4：稳定性复核

满足以下条件后才讨论生产：

- 上游稳定版本与迁移策略；
- 内部镜像 CI 全绿；
- Alpha 金融 gates 全绿；
- SDK/Adapter 协议固定；
- DLP、加密、retention、egress、审计与恢复演练完成。

## 10. 最终裁决

### 自研

继续保留为金融可信内核和确定性快路径，但不继续自行补齐完整通用 Harness。

### Pi

适合轻量嵌入、Provider 抽象、快速 PoC 和回退；不适合在当前核验版本独立承担 durable、多 Agent、安全执行平面。

### DeepSeek Harness

能力面最符合“比自研更强的 Harness”，推荐进入受控只读 PoC；但其 RC、公开成熟度、CI 和协议稳定性不足以支持直接生产采用。

### 推荐组合

```text
AlphaX/AlphaBase 金融控制平面
        +
DeepSeek Harness 通用执行平面
        +
DSH llm-pi-ai 多 Provider
        +
Pi Agent 轻量对照/回退
```

不要组合两套 Agent loop。

## 11. 关联报告

- [Pi Agent 可行性评估](16-pi-agent-feasibility-2026-08-12.md)
- [DeepSeek Harness 可行性评估](17-deepseek-harness-feasibility-2026-08-14.md)
- [Alphax Founder Alpha Spec](../spec/A股版-Magnifi-Founder-Alpha-产品Spec-v1.0.md)

