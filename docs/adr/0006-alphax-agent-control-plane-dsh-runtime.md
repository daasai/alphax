# ADR 0006｜采用 AlphaX Agent Control Plane 与 DSH Runtime Worker

日期: 2026-08-14
状态: Superseded by [0010](0010-adopt-pi-agent-core-managed-runtime.md)

## 上下文（Context）

Alpha 的目标产品是为每个登录用户提供一个长期存在、能够主动研究和持续学习的专属投资工作台 Agent。当前 AlphaX 的 Agent 是单轮 `Planner → ResearchEngine` 流水线，Run 只保存在进程内；它没有长期 Agent 身份、双层记忆、主动任务、durable operation、subagent、sandbox 和完整恢复。

Alpha 已拆分为：

- AlphaX：用户交互、用户状态和 Agent 编排；
- AlphaBase：无状态金融数据与确定性计算。

ADR 0004 将 Next.js 单体、Prisma/SQLite 和进程内运行形态记为当前可运行基线。ADR 0005 要求 AlphaBase 成为唯一 Tushare 接入点，并保持对 AlphaX 用户业务意图零感知。

Pi 和 DeepSeek Harness 的固定版本源码评估显示：

- Pi 的 Provider 层和旧 Agent loop 可用，但新 durable `AgentHarness` 执行层尚未完成，核心没有原生 subagent、MCP 和 sandbox；
- DeepSeek Harness 已实现 Agent loop、typed tool pipeline、append-only session、JSONL/SQLite persistence、单机恢复、subagent、approval、sandbox、SDK 和 OTel；
- DSH 仍是 Developer Preview / RC，没有用户长期记忆语义、多租户 Control Plane、分布式任务调度、金融确定性或合规账本。

Alpha 的个性化产品状态和金融真实性不能由通用 Harness 持有。

## 决策（Decision）

我们将采用以下目标架构：

1. **AlphaX 成为每用户 Personal Investment Agent OS。**
   - 每个登录用户拥有一个稳定的 `UserAgent`；
   - AlphaX 持有 Agent Identity、Constitution、双层记忆、Agenda、主动任务、Capability、Budget、产品领域状态和通知；
   - 用户权威记忆只能由用户或认证外部系统确认；Agent 可自动维护带来源、置信度、TTL 和版本的派生记忆。

2. **DeepSeek Harness 作为可替换的 Agent Runtime Worker。**
   - DSH 负责 turn/step loop、streaming、Tool Runtime、短期 Session、compaction、临时 subagent、Provider 调用和运行 telemetry；
   - DSH 不持有用户长期记忆、产品状态、全局 Scheduler、金融事实、业务权限或最终发布权；
   - UserAgent 是逻辑上的长期实体，不对应常驻 DSH 进程。

3. **AlphaX 通过窄 `AgentRuntime` Interface 隔离 DSH。**
   - Interface 只提供 submit、control 和 ordered event stream；
   - AlphaX 以不可变 `RunEnvelope` 向 DSH 提供最小 ContextPack、Capability、Tool Catalog、Model Policy 和 Budget；
   - DSH 只返回 AgentEvent 和 Proposal，所有业务写入由 AlphaX 验证并提交。

4. **所有金融工具调用经过 AlphaX Financial Tool Gateway。**
   - DSH 不直接访问 AlphaBase、Tushare、Prisma、任意 MCP、通用 HTTP 或 Shell；
   - Gateway 按 user、agent、task、purpose、capability、data cutoff、budget 和 idempotency key 鉴权；
   - AlphaBase 继续负责 MarketData、ResearchEngine、Analytics、Fact、SourceRef、CalculationSnapshot 和 ResultBlock。

5. **Pi 不作为第二套 Agent loop。**
   - DSH 可通过 `llm-pi-ai` 复用 Pi 的多 Provider 能力；
   - Pi Agent loop 只可用于离线对照与评测，不实现生产 `AgentRuntime`，也不承担生产故障回退；
   - 生产深研究始终由 AlphaX 托管的 DSH Worker 执行，禁止嵌套 DSH 与 Pi 两套 Session、Tool ordering 和 compaction。

6. **个性化投资建议作为默认关闭的 Capability。**
   - 研究方法、证据标准、监测和任务优化可以自动运行；
   - 个性化标的、仓位和调仓建议只能形成 `AdvisoryDraft`；
   - 在取得所需资质、完成用户适当性、模型验证和法务审查前不得开放；
   - 交易执行不属于本架构能力。

7. **ADR 0004 暂时继续描述当前运行基线。**
   - DSH PoC 在现有单体中通过 Adapter / subprocess 验证；
   - 生产迁移到 Durable Queue、Worker Pool 和生产级数据库时，另以迁移 ADR 修改 ADR 0004 状态；
   - 本决策补充并强化 ADR 0005，不取代其数据许可和服务边界。

## 后果（Consequences）

正面后果：

- AlphaX 可以围绕用户 Agent 身份、记忆、议程和反馈形成真正的产品差异，而不继续自研通用 Harness；
- DSH 提供比当前 Demo 更完整的 Agent loop、Session、subagent、恢复和观测；
- AlphaBase 的金融确定性和数据许可边界不被模型编排侵蚀；
- DSH 可通过窄 Interface 替换，避免 RC API 渗透产品领域；
- 一个用户只面对一个 Agent，内部 Specialist 可以按任务扩展；
- DSH 故障时确定性快路径仍可服务。

负面后果与风险：

- AlphaX 仍需自行建设 DSH 不提供的用户记忆、Agenda、Scheduler、业务权限、Evidence/Audit/Eval 和 Advisory 治理；
- 目标生产形态将超出当前 Next.js + SQLite 单体，需要后续数据库、Queue、Worker 和部署选型；
- 双层记忆引入版本、冲突、TTL、删除、导出和隐私治理成本；
- DSH 是 Developer Preview / RC，必须固定版本、维护 Adapter 和升级回归；
- Runtime Store、Product Store、Memory Store 和 Evidence/Audit Store 分离后，跨存储一致性与可观测性更复杂；
- 当前位于 AlphaBase 的用户 Judgment / Review 类型及位于 AlphaX 的确定性 ResearchEngine 需要重新落层；
- Advisory Capability 可能改变当前产品合规定位，必须保持默认关闭并独立审批。

## 相关

- [目标架构](../architecture/agent-os-target.md)
- [ADR 0004｜Next.js 单体 + SQLite 运行基线](./0004-nextjs-sqlite-tushare-baseline.md)
- [ADR 0005｜V1 数据服务与商业边界](./0005-limit-pre-v1-data-service-boundary.md)
- [Pi Agent 可行性评估](../research/16-pi-agent-feasibility-2026-08-12.md)
- [DeepSeek Harness 可行性评估](../research/17-deepseek-harness-feasibility-2026-08-14.md)
- [Harness 对比与选型](../research/18-agent-harness-comparison-2026-08-14.md)
