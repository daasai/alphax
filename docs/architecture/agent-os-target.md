# AlphaX Personal Investment Agent OS 目标架构

> **2026-08-19 修订提示：** 本文关于“Managed DSH 是生产 Runtime、Pi 不承担生产 Agent loop”的选择，已被 [ADR 0010](../adr/0010-adopt-pi-agent-core-managed-runtime.md) 取代。当前生产候选为 Pi Agent Core，但仅获准开展独立 Dependency Spike；在新的 Dependency Review 通过并获得根 lockfile 单独批准前，不得把 Pi 写入 Alpha 根依赖或实现正式 Adapter。本文其余 AlphaX 权威控制面、AlphaBase 金融内核与 DSH Companion 不可信客户端边界继续有效。

> 日期：2026-08-14
> 状态：Design Approved，尚未进入实现
> 关联决策：[ADR 0010](../adr/0010-adopt-pi-agent-core-managed-runtime.md)（当前） · [ADR 0006](../adr/0006-alphax-agent-control-plane-dsh-runtime.md)（已取代） · [ADR 0007](../adr/0007-independent-alphax-dsh-companion.md)（已取代）
> 关联研究：[Pi](../research/16-pi-agent-feasibility-2026-08-12.md) · [DeepSeek Harness](../research/17-deepseek-harness-feasibility-2026-08-14.md) · [对比报告](../research/18-agent-harness-comparison-2026-08-14.md)

## 1. 决策摘要

Alpha 的目标产品不再被定义为“金融工作台 + AI 问答”，而是：

> **为每个登录用户提供一个长期存在、能够主动研究和持续学习的专属投资工作台 Agent。**

AlphaX 是可独立使用和部署的产品。AlphaX Web/App 与 DSH Companion 是连接同一个 `UserAgent` 的双入口；Companion 是宿主 DSH 内的薄客户端，不是第二个产品后端或 Runtime Worker。

目标架构由三个权责系统和两个客户端渠道组成：

```text
AlphaX Web/App = 第一方完整客户端
DSH Companion  = 宿主 DSH 内的 scoped remote client
AlphaX         = 用户级 Personal Investment Agent OS
Managed DSH    = AlphaX 托管、可替换的深研究 Runtime Worker
AlphaBase      = 无用户感知的金融数据与确定性计算内核
```

核心权责：

- AlphaX 决定 Agent 是谁、记得什么、为什么工作、何时启动、允许做什么、哪些结果进入产品状态；
- Managed DSH 决定一次深研究运行如何推理、调用工具、管理短期上下文和调度临时子 Agent；
- AlphaBase 决定金融事实、数据口径和确定性计算是否正确。

Public Edge 对双入口执行认证、配对、scope、限流和事件投影。Companion 只提交命令、控制获授权任务并渲染投影；不接收 `RunEnvelope`，不进入 Managed DSH Worker Pool。

Pi 不承担生产 Agent loop。Managed DSH 可通过 `llm-pi-ai` 使用 Pi 的多 Provider 能力；Pi Agent loop 只可用于离线对照与评测，不实现生产 `AgentRuntime`，也不承担生产故障回退。宿主 DSH 与 Managed DSH 是两张隔离的执行图，禁止回调、递归或嵌套 Session。

## 2. 影响面声明

- **触碰的架构敏感面：** AlphaX/AlphaBase 模块边界、Agent 运行时、长期记忆、任务调度、持久化 schema、鉴权、审计、模型治理和外部依赖。
- **ADR 0004：** 当前 Next.js 单体 + SQLite 继续作为 Demo/PoC 运行基线；目标生产形态将由 AlphaX Control Plane、Durable Worker 和生产级持久化组成。新架构被接受并完成迁移前，不修改 ADR 0004 状态。
- **ADR 0005：** 保留并强化。Tushare Key、原始数据适配和确定性金融执行必须真正运行在 AlphaBase 服务端。
- **新增外部依赖：** 设计选择 DeepSeek Harness；具体 package、固定版本和部署形态在 DSH PoC 通过后单独批准。
- **Schema 变更：** 后续需要新增 UserAgent、MemoryRecord、AgentTask、AgentRun、ResearchWorkspace、Judgment/Premise/Review、Evidence/Audit 等持久化对象；本设计不直接创建 migration。
- **合规边界：** 个性化标的、仓位和调仓建议仅作为默认关闭的 Advisory Capability；取得所需资质并完成法务审查前不得启用。
- **产品渠道：** 新增 DSH Companion 与 Public Edge 目标组件；本设计只定义边界和契约，不修改当前 app、schema、依赖或现状 C4。

## 3. 产品与主体模型

### 3.1 Agent 归属

- 每个登录账号拥有一个独立的 `UserAgent`；
- 个人用户和小机构成员都按登录账号隔离；
- V1 不提供机构共享 Agent、共享记忆或多成员协作；
- 未来机构级 Agent 必须新增 `InvestmentPrincipal` / Tenant 模型，不能复用登录账号边界偷渡实现。

### 3.2 一个 Agent，不等于一个长期进程

`UserAgent` 是长期业务实体，由以下内容共同定义：

- 稳定身份和使命；
- 用户权威记忆；
- Agent 派生记忆；
- ResearchWorkspace 和投资对象；
- AgentAgenda 与主动任务；
- Capability、Policy 和 Budget；
- 历史 Artifact、Judgment 和反馈。

DSH Worker 按事件被唤醒并按任务释放。不得为每个用户常驻一个无限运行的 DSH 进程，也不得把用户全部历史塞入一个不断增长的 DSH Session。

### 3.3 自主程度

目标是高度自治的研究与决策支持 Agent：

- 自动维护派生记忆；
- 自动维护研究议程和优先级；
- 自动发起证据补全、反方检查、市场监测和复盘；
- 自动生成研究方法优化和投资建议草案；
- 不自动修改用户授权、风险边界、持仓事实和已采纳判断；
- 不执行交易或账户操作。

## 4. 架构不变量

1. 每个登录用户只有一个产品级 `UserAgent` 身份。
2. 一次任务可产生多个 DSH Run 和临时 Specialist，但它们不拥有独立长期人格。
3. DSH Session 是运行事实，不是用户长期记忆、业务数据库或合规账本。
4. AlphaBase 不接收 `userId`、私有判断、用户记忆或产品业务意图。
5. 金融数值只由版本化确定性代码生成。
6. MarketData provider 不直接暴露给模型。
7. DSH 只能调用 AlphaX 发布且本次授权的 coarse-grained typed tools。
8. 所有 Memory、Judgment、Monitor、Advisory 和通知写入都由 AlphaX 提交。
9. 正式结果只能是通过 Final Answer Gate 的结构化 Artifact / ResultBlock。
10. Advisory Capability 默认关闭；交易执行 Capability 不存在。
11. Pi 只提供 `llm-pi-ai` Provider 能力或离线对照与评测；生产深研究始终由 AlphaX 托管的 DSH Worker 执行。
12. DSH 故障时，AlphaX 快路径和已有产品状态仍可用。
13. Companion 是 scoped remote client：不接收 `RunEnvelope`、不实现 `AgentRuntime`、不成为 Worker。
14. Companion 不直连 AlphaBase，不直接读取权威 Memory，不直接提交任何产品状态。
15. 深研究只在 AlphaX Managed DSH Runtime Plane 执行。
16. 宿主 DSH 与 Managed DSH 不属于同一执行图；任何方向都不得回调、递归或嵌套 Session。
17. Web/App 与 Companion 共享一个 UserAgent 和权威状态，但使用不同的客户端授权与投影策略。
18. 社区插件默认不可信；只有审核并固定版本的 curated profile 可进入 Managed DSH 金融 Session。

## 5. 系统上下文

```mermaid
flowchart LR
    user["个人或小机构成员"]
    web["AlphaX Web/App\nFirst-party Client"]
    host["Host DSH"]
    companion["DSH Companion\nThin Remote Client"]
    edge["AlphaX Public Edge"]
    alphax["AlphaX\nAgent Control Plane"]
    dsh["Managed DSH Runtime Plane"]
    alphabase["AlphaBase\nDeterministic Finance Kernel"]
    models["Approved Model Providers"]
    data["Licensed Data Providers"]
    notify["Email / Push"]

    user --> web
    user --> host
    host --> companion
    web -->|"first-party session"| edge
    companion -->|"scoped commands / projections"| edge
    edge --> alphax
    alphax -->|"RunEnvelope / ControlCommand"| dsh
    dsh -->|"AgentEvent / Proposal"| alphax
    dsh -->|"仅经 Financial Tool Gateway"| alphax
    alphax -->|"认证后的金融工具调用"| alphabase
    alphabase -->|"Fact / Source / Calculation / ResultBlock"| alphax
    dsh -->|"llm-pi-ai"| models
    alphabase -->|"服务端访问"| data
    alphax -->|"受用户偏好控制"| notify

    companion -. "禁止 RunEnvelope / AlphaBase / authoritative stores" .-> dsh
```

图中的 Companion 到 Managed DSH 虚线表示明确禁止的路径，而非可用依赖。宿主 DSH 只把 Companion 当作远程 AlphaX 工具客户端；Managed DSH 永不回调宿主环境。

## 6. 容器架构

```mermaid
flowchart TB
    subgraph Clients["Client Trust Domains"]
        web["First-party Client\nAlphaX Web/App"]
        subgraph Host["Untrusted Host DSH"]
            companion["DSH Companion\nPair / Command / Stream / Render"]
            community["Host Community Plugins"]
        end
    end

    subgraph Edge["AlphaX Public Edge"]
        firstPartyEdge["FirstPartyGateway"]
        pairing["DevicePairing"]
        cap["CapabilityTokenService"]
        companionApi["CompanionAPI"]
        entitlement["EntitlementRateLimit"]
        projection["EventProjection"]
    end

    subgraph AX["AlphaX Agent Control Plane"]
        api["First-party API / Auth"]
        identity["UserAgent Identity & Constitution"]
        memory["Two-tier Memory"]
        agenda["Agenda & Proactive Task Planner"]
        scheduler["Durable Task Scheduler"]
        context["Context Assembler"]
        adapter["AgentRuntime Interface"]
        gateway["Financial Tool Gateway"]
        policy["Policy / Capability / Budget"]
        finalgate["Financial Verifier / Final Answer Gate"]
        commit["Projection & Commit"]
        stores["Product / Memory / Runtime / Evidence Stores"]
    end

    subgraph Runtime["Managed DSH Runtime Plane"]
        profile["Curated Runtime Profile"]
        loop["Agent Loop"]
        tools["Tool Runtime"]
        session["Session / Compaction / Persistence"]
        subagent["Ephemeral Specialists"]
        provider["llm-pi-ai"]
        telemetry["Runtime Telemetry"]
    end

    subgraph AB["AlphaBase Service"]
        service["Authenticated Service Interface"]
        research["ResearchEngine"]
        market["MarketData"]
        analytics["Versioned Analytics"]
        evidence["Fact / Source / Calculation Snapshot"]
    end

    external["Approved Models / Licensed Data / Notifications"]

    web --> firstPartyEdge
    firstPartyEdge --> api
    companion --> pairing
    pairing --> cap
    companion --> companionApi
    cap --> companionApi
    companionApi --> entitlement
    entitlement --> scheduler
    projection --> companion
    api --> identity
    identity --> context
    memory --> context
    stores --> context
    agenda --> scheduler
    scheduler --> context
    context --> adapter
    policy --> adapter
    adapter -->|"RunEnvelope / ControlCommand"| loop
    loop -->|"runtime output"| adapter
    profile --> loop
    loop --> tools
    loop --> session
    loop --> subagent
    loop --> provider
    tools --> gateway
    gateway --> policy
    gateway --> service
    service --> research
    research --> market
    research --> analytics
    research --> evidence
    evidence -->|"ResultBlock"| service
    service -->|"typed result"| gateway
    gateway -->|"tool result"| tools
    adapter -->|"AgentEvent / Proposal"| finalgate
    finalgate --> commit
    commit --> stores
    stores --> projection
    telemetry --> stores
    provider --> external
    market --> external

    community -. "仅能影响宿主 DSH；不得跨越 Public Edge scope" .-> companion
```

部署和信任上，Public Edge、Agent Control Plane、Managed Runtime Plane 与 AlphaBase Service 是四个独立安全区；即使 PoC 共进程部署，也必须保持同样的逻辑端口与禁止路径。

### 6.1 DSH Companion 组件

Companion 在宿主 DSH 的信任域中运行，任何本地上下文、插件输出和工具参数都按不可信输入处理。

| 组件 | 职责 | 允许调用 | 明确禁止 |
|---|---|---|---|
| `PairingClient` | 发起设备配对、展示用户确认码、保存设备级凭据 | `DevicePairing` | 代替用户确认、获取长期全局凭据 |
| `CommandAdapter` | 把宿主工具调用规范化为 `AlphaCommand` / `FeedbackCommand` | `CompanionAPI` | 构造 `RunEnvelope`、写产品数据库 |
| `RemoteToolClient` | 向 AlphaX 创建、查询、控制任务 | `CompanionAPI` | 访问 `AgentRuntime`、AlphaBase 或任意内部工具端口 |
| `EventStreamClient` | 按 cursor 消费可恢复的事件投影 | `EventProjection` | 订阅原始 `AgentEvent`、Runtime telemetry 或其他用户事件 |
| `ArtifactRenderer` | 把安全投影渲染为宿主可展示内容 | `WorkspaceProjection`、`ArtifactProjection` | 把本地渲染结果声明为已提交产品状态 |
| `CompatibilityDiagnostics` | 检查协议版本、scope、功能开关和宿主兼容性 | Public Edge metadata | 自动扩大 scope、绕过升级门禁 |

Companion 必须保持无业务权威：本地缓存只用于断线显示和 cursor 恢复；不能作为 Memory、Workspace、Artifact、Task 或审计的最终副本。

### 6.2 AlphaX Public Edge 组件

| 组件 | 职责 | 输入/输出 | 安全要求 |
|---|---|---|---|
| `FirstPartyGateway` | 终止第一方产品会话并路由 Web/App API | authenticated product request / response | session、CSRF、资源归属与产品授权 |
| `DevicePairing` | 将宿主设备与已登录 AlphaX 用户绑定 | pairing request / `CompanionPairingGrant` | 短时效、一次性确认、防钓鱼展示、可撤销 |
| `CapabilityTokenService` | 签发并轮换 Companion token | pairing grant / `CompanionCapabilityToken` | audience、device、user、scope、expiry 绑定；禁止 bearer token 长期化 |
| `CompanionAPI` | 承接版本化命令和查询 | `AlphaCommand`、`FeedbackCommand` / handles、projections | schema 校验、幂等、资源归属检查 |
| `EntitlementRateLimit` | 校验套餐、功能、并发、预算与滥用规则 | authenticated request / allow-deny | fail closed；拒绝不能创建半成品任务 |
| `EventProjection` | 将内部状态投影为最小客户端事件流 | internal events / `AgentEventProjection` | 字段白名单、cursor 恢复、按 user/device/task 隔离 |

Public Edge 不暴露 Control Plane 的内部存储、`AgentRuntime` 或 AlphaBase 接口。第一方 Client 可以使用更丰富的产品 API，但也不能绕过 Control Plane 的 Policy、Final Answer Gate 和 Commit。

### 6.3 信任边界与禁止路径

| 边界 | 信任变化 | 强制控制 |
|---|---|---|
| 用户 ↔ First-party Client | 已登录产品会话 | 用户认证、CSRF/重放防护、产品授权 |
| Host DSH ↔ Companion | 第三方宿主及社区插件不可信 | 参数净化、最小本地凭据、禁止 secrets 回显 |
| Companion ↔ Public Edge | 互联网客户端进入 AlphaX | mTLS 或等效传输安全、capability token、scope、限流、幂等 |
| Public Edge ↔ Control Plane | 渠道命令进入权威业务域 | typed command、资源归属、policy、审计 |
| Control Plane ↔ Managed Runtime | 权威上下文进入短期推理域 | 不可变 `RunEnvelope`、单 Run grant、出站 allowlist |
| Managed Runtime ↔ Financial Tool Gateway | 不可信模型输出请求确定性工具 | typed tool、purpose、budget、data cutoff、审计 |
| Financial Tool Gateway ↔ AlphaBase | 用户业务域进入无用户金融内核 | PII 最小化、服务身份、版本化 schema |

任何组件都不得形成以下路径：

- Companion → `AgentRuntime` / Managed DSH / AlphaBase / Product Store / Memory Store；
- Host DSH 或社区插件 → Managed Runtime Session、Tool Runtime、Specialist 或 telemetry；
- Managed DSH → Companion、Host DSH、社区插件或 Public Edge 客户端回调；
- AlphaBase → AlphaX 用户状态反查；
- 投影或 Proposal → 产品状态直接提交。

## 7. AlphaX 模块

### 7.1 UserAgent Identity & Constitution

持有每个用户 Agent 的稳定身份：

- `agentId`、`userId`、状态和版本；
- 工作使命和产品允许范围；
- 用户明确目标、研究周期和风险边界的引用；
- 模型策略、数据授权和 Capability；
- 单次、每日和月度预算；
- 当前 Constitution / Policy 版本。

身份和 Constitution 由 AlphaX 创建和版本化。DSH 只接收当前 Run 的不可变快照。

### 7.2 Two-tier Memory

#### 用户权威记忆

包括：

- 投资目标与授权范围；
- 持仓和关注对象；
- 风险边界；
- 用户明确偏好；
- 已采纳判断、判断前提和处置；
- 用户确认的研究方法；
- 外部系统同步的权威事实。

写入来源只能是用户确认或经过认证的外部系统。Agent 可以提出 `MemoryDeltaProposal`，但不能直接覆盖。

#### Agent 派生记忆

包括：

- 用户常关注的指标和研究维度；
- 来源、表达和证据偏好；
- 历史研究中有效或低效的方法；
- 当前研究盲区；
- 主题、对象和任务优先级；
- 从反馈中总结的纠错规则。

Agent 可以自动写入，但每条记录必须带：

- 来源 Artifact / Run / Feedback；
- 置信度；
- 创建模型和 Prompt 版本；
- 生效时间、有效期和衰减规则；
- 与用户权威记忆冲突时的状态；
- 可回滚版本。

#### 工作记忆与运行历史

工作记忆由 ContextAssembler 动态生成；运行历史保存在 DSH Session 与 Alpha Run Store。二者都不是长期记忆的权威来源。

### 7.3 AgentAgenda

AgentAgenda 是用户级主动任务的权威队列，包含：

- 当前研究主题；
- 未完成证据缺口；
- 待检查反方和替代解释；
- 监测命中；
- 到期研究和复盘；
- 用户明确委派；
- Agent 建议的下一项任务。

优先级由价值、时效、与用户目标相关性、证据缺口、成本和风险共同决定。DSH 可以提出新任务，AlphaX 才能提交到 Agenda。

### 7.4 Durable Task Scheduler

触发源：

- 用户输入；
- Market / Disclosure Event；
- 确定性 Monitor 命中；
- 日历和周期任务；
- 数据集更新；
- Judgment Review 到期；
- 失败恢复和人工重试。

Scheduler 负责：

- 任务去重和幂等；
- Lease、超时、取消和重试；
- 每用户公平调度；
- Token / Tool / Data Budget；
- Dead-letter 和人工恢复；
- `taskId → runId → dshSessionId` 映射。

DSH 没有分布式队列、租约和多租户控制平面，因此这些能力不能下沉给 DSH。

### 7.5 ContextAssembler

每次 Run 只组装最小必要 `ContextPack`：

- 当前 Task；
- 相关用户权威记忆；
- 高置信且未过期的派生记忆；
- 当前 Workspace、Judgment 和 Premise；
- 相关 PortfolioSnapshot；
- 可用 Evidence / Artifact 摘要和引用；
- Capability、数据授权和预算；
- data cutoff 和时间视角。

ContextPack 发送前必须可审计。不得让 DSH 自行搜索 AlphaX 数据库或加载用户全部对话。

### 7.6 Policy / Capability / Budget

Policy Engine 决定：

- 用户、任务和数据集访问；
- Tool Allowlist；
- 是否允许生成后台任务；
- 是否允许派生记忆自动提交；
- 子 Agent 类型和最大深度；
- 模型和 Provider；
- Token、时间、并发和数据预算；
- 是否开放 AdvisoryDraft。

DSH Approval 和 Sandbox 只能执行 AlphaX 已作出的政策决策。

### 7.7 Financial Tool Gateway

DSH 不直接连接 AlphaBase。所有 Tool Call 必须包含：

- `agentId`、`taskId`、`runId`；
- authenticated user；
- purpose；
- capability grant；
- tool/schema/version；
- data cutoff；
- idempotency key；
- trace id。

Gateway 负责授权、输入校验、限额、审计、PII 最小化和结果整形。

### 7.8 Final Answer Gate

提交正式结果前检查：

- Schema 和 Artifact 类型；
- 数值、单位、币种和公式；
- Claim → Fact → Source 完整性；
- 来源时间、数据时效和许可；
- 当前与历史时间视角；
- restricted intent；
- PII / secret；
- Capability 和合规文案；
- DSH narrative 是否忠实于确定性结果。

失败时只能降级为 partial / stale / failed 或请求补充信息，不能让 DSH 自由文本绕过。

## 8. Managed DSH Runtime Plane

Managed DSH Runtime Plane 是 AlphaX 唯一深研究执行面。Worker 由 AlphaX 部署、固定版本、注入 curated runtime profile 并置于受控网络；它与用户设备上的 Host DSH 没有进程、Session、工具或回调关系。

### 8.1 DSH 拥有

- turn / step Agent loop；
- streaming；
- Tool schema 验证和 dispatch；
- safe concurrency 和 ordered commit；
- followup、steer、cancel；
- 短期 Session；
- narrative compaction；
- Context overflow recovery；
- 临时子 Agent；
- Provider/model adapter；
- 运行级 telemetry。

### 8.2 DSH 不拥有

- 用户和租户身份；
- Agent 长期身份和 Constitution；
- 用户权威记忆；
- 产品领域状态；
- 全局 Agenda 和 Scheduler；
- 业务权限；
- 金融事实和计算；
- Evidence、Audit 和 Action Ledger；
- Advisory 发布权；
- 通知策略。

### 8.3 Specialist 模型

首批 Specialist：

- Company Researcher；
- Industry / Theme Researcher；
- Portfolio Analyst；
- Contra Evidence Researcher；
- Fact Checker；
- Research Critic。

约束：

- 每次 Run 临时创建；
- 继承最小 ContextPack；
- 使用单独 Tool Allowlist 和预算；
- 无独立长期记忆；
- 不直接写产品状态；
- 所有结果交回用户主 Agent 汇总和验证。

### 8.4 Curated Runtime Profile 与插件治理

Managed Runtime 的每次发布使用版本化 profile，至少固定：

- DSH、Provider adapter、系统提示和 Tool schema 版本；
- 可加载插件的标识、版本、来源、签名或内容 hash；
- 插件可见的工具、网络目的地、文件系统、环境变量和 secret；
- 允许的 Specialist 类型、递归深度、并发和预算；
- sandbox、approval、telemetry 脱敏与数据保留策略；
- profile 生效范围、回滚版本和兼容性测试结果。

插件分为两类：

1. **Host community plugin：** 运行在用户或第三方控制的 Host DSH，只能间接使用 Companion 已获 scope；永不被透传到 Managed Runtime。
2. **AlphaX curated plugin：** 经来源审查、权限审查、固定版本、完整性校验、安全测试和金融回归后，才可进入指定 Managed Runtime profile。

插件升级必须先通过 contract、金融 golden set、prompt-injection、数据泄漏和回滚演练。发现漏洞时，AlphaX 可以撤销 profile、阻止新 Run、隔离存量 Session；不能依赖 Companion 升级完成处置。

## 9. AlphaX 与 DSH 的 Interface

### 9.1 RunEnvelope

AlphaX 创建不可变运行信封：

```text
RunEnvelope
  agentId
  taskId
  objective
  contextPack
  capabilityGrant
  toolCatalogSnapshot
  modelPolicy
  budget
  policyVersion
  memorySnapshotVersion
  traceContext
```

### 9.2 AgentRuntime Interface

Interface 保持窄且可替换：

```text
submit(RunEnvelope) -> RunHandle
control(runId, ControlCommand) -> void
events(runId, cursor?) -> ordered AgentEvent stream
```

`ControlCommand` 只包含 followup、steer、cancel 和 resume。生产实现是 AlphaX 托管的 DSH Worker；Pi 不实现生产 `AgentRuntime`，任何未来 Runtime 替换都必须另行决策。

### 9.3 AgentEvent

DSH 统一输出：

- run / turn / step status；
- model usage；
- tool requested / started / completed / failed；
- subagent status；
- progress；
- ResearchArtifactDraft；
- MemoryDeltaProposal；
- NextTaskProposal；
- MonitorProposal；
- JudgmentProposal；
- AdvisoryDraft；
- completed / failed / waiting-for-user。

只有 AlphaX Projection 和 Commit 模块能把事件转换为产品状态。

### 9.4 Companion Public Contracts

Public contracts 与 `AgentRuntime` contracts 分属两层。Public Edge 不能把客户端结构透传为 `RunEnvelope`，也不能把原始 `AgentEvent` 直接透传给 Companion。

```text
CompanionPairingGrant
  pairingId, userConfirmationCode, devicePublicKey
  requestedScopes, expiresAt

CompanionCapabilityToken
  tokenId, userId, deviceId, audience
  scopes, issuedAt, expiresAt, protocolVersion

AlphaCommand
  commandId, type, objective, workspaceRef?
  clientContext?, idempotencyKey, protocolVersion

AgentTaskHandle
  taskId, agentId, status, createdAt
  eventCursor, allowedControls

AgentEventProjection
  taskId, sequence, type, occurredAt
  safeSummary, progress?, artifactRefs?, resumableCursor

WorkspaceProjection
  workspaceId, version, title, status
  objectRefs, judgmentSummaries, artifactRefs

ArtifactProjection
  artifactId, version, kind, status
  title, safeContent, citations, freshness

FeedbackCommand
  commandId, targetType, targetId
  rating?, correction?, disposition?, idempotencyKey
```

`clientContext` 只能携带本次用户明确提交且经过大小、类型和敏感字段限制的材料；它不是 Memory 写入，也不能夹带 Host DSH 的完整 Session。

### 9.5 V1 Scopes

| Scope | 允许 | 不允许 |
|---|---|---|
| `workspace:read` | 读取获授权 Workspace 与 Artifact 投影 | 读取原始 Memory、Evidence Store、其他用户 Workspace |
| `task:create` | 提交 `AlphaCommand` 创建任务 | 指定 Worker、模型、插件、`RunEnvelope` 或内部 policy |
| `task:read` | 查询任务句柄和事件投影 | 读取原始 Prompt、ContextPack、Runtime Session 或 telemetry |
| `task:control` | 对获授权任务执行 cancel、resume、followup、steer | 控制其他用户/设备无权访问的任务或绕过 policy |
| `feedback:write` | 提交结构化反馈和纠错提议 | 直接覆盖 Memory、Judgment、Artifact 或产品状态 |

V1 不提供 `memory:*`、`alphabase:*`、`runtime:*`、`admin:*` 或任意插件执行 scope。scope 只能由用户在 AlphaX 第一方界面确认，Companion 和 Host DSH 不得自行升级。

### 9.6 命令、事件与提交语义

- 所有写命令必须携带 `commandId` 与 `idempotencyKey`；同一 key 重放返回原结果。
- `AgentTaskHandle` 只代表 AlphaX 已接受产品任务，不代表 DSH Run 已启动。
- Public Edge 使用单调 `sequence` 和 opaque cursor；重连可以 at-least-once 收到投影，客户端按 task + sequence 去重。
- followup / steer 先成为 AlphaX `ControlCommand`，再由 Control Plane 决定作用于当前 Run、新 Run 或拒绝。
- `FeedbackCommand` 只产生待验证输入；Memory、Judgment、Artifact 和 Agenda 的变更仍由 AlphaX 领域规则提交。
- token 撤销后禁止新命令；既有任务是否继续由 AlphaX policy 决定，事件流立即停止直到重新授权。

## 10. AlphaBase 边界

AlphaBase 保留：

- Security / Company / Theme 等公共金融对象；
- QueryPlan 和金融 Tool schema；
- MarketData provider normalization；
- 证券解析、交易日历和 point-in-time；
- ResearchEngine；
- 收益、回撤、Beta、Sharpe、估值等版本化 Analytics；
- Decimal、币种、单位、复权和口径；
- Fact、SourceRef、CalculationSnapshot、ResultBlock；
- 数据许可、时效和访问状态；
- fixture 和 deterministic replay。

必须迁出 AlphaBase：

- 带 `userId` 的 Judgment；
- Premise、Review、Disposition 等用户投资判断状态；
- 用户 Monitor 生命周期；
- 用户 Portfolio / Watchlist 状态；
- Agent Memory 和 Agenda。

AlphaX 可把用户持仓转换为不含用户身份的 `PortfolioSnapshot` 后调用 AlphaBase。AlphaBase 不接受 `portfolioId` 去反查 AlphaX 数据。

## 11. 四类端到端数据流

### 11.1 第一方客户端请求

```mermaid
sequenceDiagram
    participant U as User
    participant W as AlphaX Web/App
    participant E as Public Edge / First-party API
    participant X as Agent Control Plane
    participant A as AgentRuntime Adapter
    participant R as Managed DSH
    participant F as Final Answer Gate

    U->>W: research request / feedback
    W->>E: authenticated product command
    E->>X: typed command + user session
    X->>X: authorize, dedupe, create task, assemble context
    X->>A: RunEnvelope
    A->>R: submit / control
    R-->>A: runtime output
    A-->>X: ordered AgentEvent / Proposal
    X->>F: verify artifact and claims
    F-->>X: accepted / partial / rejected
    X->>X: commit authoritative product state
    X-->>W: first-party projections
    W-->>U: workspace / artifact / status
```

第一方入口可展示更完整的产品能力，但它与 Companion 一样不能绕过 AlphaX 的 policy、验证和 commit。

### 11.2 Companion 请求

```mermaid
sequenceDiagram
    participant U as User
    participant H as Host DSH
    participant C as DSH Companion
    participant E as AlphaX Public Edge
    participant X as Agent Control Plane
    participant A as AgentRuntime Adapter
    participant R as Managed DSH
    participant F as Final Answer Gate

    U->>H: invoke AlphaX remote tool
    H->>C: host tool arguments
    C->>C: normalize and validate
    C->>E: AlphaCommand + capability token
    E->>E: scope, entitlement, rate, idempotency
    E->>X: authorized command
    X-->>E: AgentTaskHandle
    E-->>C: task handle + event cursor
    X->>A: RunEnvelope
    A->>R: submit
    R-->>A: runtime output
    A-->>X: AgentEvent / Proposal
    X->>F: verify artifact and claims
    F-->>X: accepted / partial / rejected
    X->>X: commit authoritative product state
    X-->>E: safe AgentEventProjection
    E-->>C: resumable projection stream
    C-->>H: rendered progress / artifact
```

`RunEnvelope` 只由 Control Plane 创建，并经 `AgentRuntime Adapter` 交给 Managed DSH。Managed DSH 不回调 Companion；Host DSH 的一次工具调用可以在拿到 task handle 后结束，后续状态由 cursor 恢复。

### 11.3 主动任务

```mermaid
sequenceDiagram
    participant T as Event / Schedule / Monitor
    participant X as Agent Control Plane
    participant A as AgentRuntime Adapter
    participant R as Managed DSH
    participant F as Final Answer Gate
    participant P as Product & Memory Stores
    participant N as Notification / Client Projection

    T->>X: trigger
    X->>X: dedupe, prioritize, budget, create task
    X->>A: RunEnvelope
    A->>R: submit
    R-->>A: runtime output
    A-->>X: Artifact / Memory / NextTask proposals
    X->>F: verify and classify
    F-->>X: accepted / partial / rejected
    X->>P: idempotent authoritative commit
    X-->>N: controlled notification / projection
```

主动任务不依赖 Companion 在线。Companion 重连后只能读取授权范围内的最新投影，不补领 `RunEnvelope` 或 Runtime Session。

### 11.4 确定性金融工具调用

```mermaid
sequenceDiagram
    participant R as Managed DSH
    participant G as AlphaX Financial Tool Gateway
    participant P as Policy / Budget
    participant B as AlphaBase
    participant D as Licensed Data Provider
    participant A as AgentRuntime Adapter
    participant X as Agent Control Plane
    participant F as Final Answer Gate

    R->>G: typed tool call + run grant
    G->>P: user/task/purpose/capability check
    P-->>G: allow with constraints
    G->>B: authenticated request without user intent
    B->>D: server-side licensed data access
    D-->>B: provider payload
    B-->>G: Fact / Source / Calculation / ResultBlock
    G-->>R: structured minimal tool result
    R-->>A: runtime output
    A-->>X: AgentEvent / Proposal with deterministic references
    X->>F: candidate artifact / proposal
    F->>F: verify values, citations, freshness, policy
```

Companion、Host DSH 和 Managed DSH 都不能直连 AlphaBase；Managed DSH 的唯一金融调用路径是 AlphaX Financial Tool Gateway。

所有四类流最终都由 AlphaX 形成可审阅 Artifact 或结构化状态变化，不以“后台产生一段聊天文本”作为完成。

## 12. 四类权威存储

### Product Store

用户、Portfolio、Workspace、Judgment、Premise、Review、Monitor、Artifact、Advisory 和通知状态。

### Agent Memory Store

用户权威记忆、Agent 派生记忆、版本、来源、置信度、TTL 和反馈。

### Runtime Store

AgentTask、AgentRun、DSH Session 映射、状态、预算、重试和诊断。

### Evidence / Audit / Eval Stores

- Evidence：来源快照、计算输入、公式和 Artifact Hash；
- Audit：身份、政策、模型、Tool、Memory commit 和展示记录；
- Eval：金融 golden set、准确率、引用、时效、安全、成本和回归结果。

DSH JSONL/SQLite 只能作为 Runtime Store 的一部分，不能替代其他存储。

### 12.1 数据权威矩阵

| 数据/动作 | 权威组件 | Companion 可见性 | Managed DSH 权限 | AlphaBase 权限 |
|---|---|---|---|---|
| Identity / Constitution / Policy | AlphaX Control Plane | 最小投影 | Run 内只读快照 | 无 |
| User authoritative Memory | AlphaX Memory Store | 不直接可见 | ContextPack 最小只读片段 | 无 |
| Agent-derived Memory | AlphaX Memory Store | 可见安全摘要（若产品开放） | 仅 Proposal | 无 |
| Agenda / Task / Run lifecycle | AlphaX Runtime Store / Scheduler | scope 内 handle 与投影 | Run 事件与 Proposal | 无 |
| Workspace / Judgment / Artifact / Advisory | AlphaX Product Store | scope 内投影 | 仅 Proposal / Draft | 无 |
| Runtime Session / compaction | Managed DSH Runtime Store | 不可见 | 运行期读写 | 无 |
| Fact / Source / Calculation / ResultBlock | AlphaBase | 经 AlphaX Artifact 投影 | 经 Gateway 调用并读取结果 | 创建与版本化 |
| Evidence / Audit / Eval | AlphaX stores（引用 AlphaBase 结果） | 产品允许的 citation 投影 | 写运行 telemetry，不能提交账本 | 提供确定性证据对象 |
| 产品状态 commit / final publication | AlphaX Commit / Final Answer Gate | 不可直接执行 | 不可直接执行 | 不可执行 |

## 13. Advisory Capability

研究策略优化与投资决策支持分开处理。

始终允许：

- 研究方法优化；
- 证据标准优化；
- Monitor 和任务优先级优化；
- 反方和风险缺口发现。

默认关闭：

- 个性化标的建议；
- 仓位建议；
- 调仓建议；
- 用户资产配置建议。

开放 Advisory Capability 前必须完成：

- 适用市场的牌照和法务确认；
- 用户适当性和风险披露；
- 模型 Intended Use 和验证；
- 建议证据、限制和版本审计；
- 用户级开关和撤销；
- 禁止任何自动执行。

## 14. 故障与安全边界

### Companion 离线或宿主故障

- AlphaX 的主动任务、Managed DSH Run、第一方客户端和通知继续运行；
- Companion 使用最后成功 cursor 恢复投影；本地缓存只能标记为 stale，不得冒充权威状态；
- 未确认送达的命令使用同一 idempotency key 重试，不能据超时推断命令未执行；
- Host DSH Session 丢失不触发 Managed DSH Session 回调或迁移。

### Token 泄漏、撤销或越权

- capability token 绑定 user、device、audience、scope、expiry 和协议版本；
- 用户可从第一方 AlphaX 界面撤销单设备或全部 Companion；
- Public Edge 对撤销、过期、scope 不足、资源归属失败一律 fail closed 并写审计；
- token 不得进入 Host DSH prompt、模型上下文、插件日志或 Artifact；
- 撤销立即停止命令与事件投影；既有后台任务按 AlphaX policy 继续、取消或等待人工处置。

### Public Edge 不可用或版本不兼容

- Companion 显示可操作诊断，不降级为内部 API、AlphaBase 或 Runtime 直连；
- `CompatibilityDiagnostics` 在配对和每次协议协商时检查最低/最高支持版本与功能开关；
- 服务端可拒绝过旧客户端、禁用有风险的 command type，并提供只读恢复窗口；
- 第一方内部流量与主动任务不依赖 CompanionAPI，但共享基础设施故障必须按部署实际报告。

### 事件中断与恢复

- Public Edge 提供 opaque resumable cursor、单调 task sequence 和有限保留窗口；
- cursor 有效时按 at-least-once 恢复，Companion 以 task + sequence 去重；
- cursor 过期时返回明确的 reset 响应，客户端重新获取 `AgentTaskHandle`、Workspace 与 Artifact 快照；
- 投影重建只读取 AlphaX 权威状态，不向 Managed DSH 索取历史 Session 作为业务真相。

### Managed DSH 不可用

- 快速核查继续走现有确定性 Planner / ResearchEngine；
- 主动任务进入等待队列；
- 不丢失 AgentAgenda 和产品状态；
- 不切换到 Pi 或 Host DSH；深研究等待 Managed DSH 恢复，或由 AlphaX 确定性标记失败。

### Managed DSH 崩溃、超时或重复执行

- 所有 Tool 和 Commit 使用 idempotency key；
- Scheduler 回收 lease，按 policy 从新 Run 恢复或确定性失败，不把 Host DSH 作为备用 Worker；
- 外部副作用由 AlphaX 业务模块负责去重；
- DSH replay 不自动重复 Memory、Notification 或 Advisory commit。
- partial AgentEvent 只能形成运行诊断或 partial Artifact，不能绕过 Final Answer Gate；
- managed profile 被撤销时停止分配新 Run，隔离受影响 Session 并从已批准 profile 回滚。

### Context compaction

- 只压缩 narrative；
- Fact、Evidence、Calculation、Memory 和 Approval 以引用方式重新注入；
- compaction summary 不得成为这些对象的唯一副本。

### 跨用户隔离

- 每个 Run 独立 capability grant；
- 每个 DSH Session 绑定一个 `agentId`；
- Tool Gateway 再次按 authenticated user 检查；
- 共享插件、模型缓存和 telemetry 不得包含用户私有 payload；
- Session、Memory 和 Audit 分级加密。

### Prompt injection

- 外部材料被标记为 untrusted evidence；
- Host DSH 与 Companion 提交的所有文本同样被标记为 untrusted client input；
- 内容不能修改 System、Policy、Tool Allowlist 或 Capability；
- 任意要求启用 Shell、HTTP、MCP、泄露记忆或绕过来源的文本确定性拒绝。

### 两张 DSH 执行图隔离

- trace 必须区分 `hostSessionId`（若客户端自愿提供匿名关联值）与 `managedRunId`，二者不形成可调用句柄；
- Control Plane 不向 Managed DSH 注入 Companion endpoint、Host DSH tool catalog 或宿主 plugin metadata；
- Companion 不返回 Managed DSH Session、Specialist、tool call 或内部 trace 的可控制引用；
- 任一组件检测到递归调用标记、内部 audience token 或反向 endpoint 时立即拒绝并审计。

## 15. 部署演进

### 15.1 Cloud 产品

AlphaX 完整托管 Public Edge、Agent Control Plane、Managed DSH Runtime Plane、权威存储和 AlphaBase Service。Web/App 与可选 Companion 通过互联网访问 Public Edge；Runtime 和 AlphaBase 仅位于私有服务网络。

```text
Internet
  ├─ AlphaX Web/App ─────┐
  └─ DSH Companion ──────┴─> Public Edge
                               └─> Agent Control Plane + Stores
                                      ├─> Managed DSH Worker Pool
                                      └─> Financial Tool Gateway ─> AlphaBase Service
```

Public Edge 可水平扩展；Scheduler、Runtime lease、event cursor 与 idempotency 必须使用 durable state。Managed Worker 运行在无入站公网访问的隔离网络。

### 15.2 Companion 产品渠道

```text
User-controlled device
  Host DSH
    └─ DSH Companion (untrusted client boundary)
          └─ HTTPS / scoped token ─> AlphaX Public Edge
```

Companion 可以独立发布，但协议兼容矩阵、最低安全版本、撤销列表和 staged rollout 由 AlphaX 管理。安装 Companion 不部署 Managed Worker，也不复制 AlphaX Memory 或 AlphaBase。

### 15.3 Local / self-contained 产品变体

Local 变体可以把 First-party Client、Public Edge、Control Plane、Managed Runtime 和 AlphaBase 服务部署在同一受控环境，但逻辑边界不变：

```text
AlphaX Local Distribution
  ├─ First-party Client + loopback Public Edge
  ├─ Agent Control Plane + authoritative stores
  ├─ AlphaX-managed DSH Worker
  └─ AlphaBase Service / approved local adapters

Optional external Host DSH
  └─ Companion ─> loopback or LAN Public Edge
```

这里的“Managed”表示由 AlphaX distribution、profile 和 policy 管理，不等同于必须运行在公有云。即使所有进程在一台机器上，Companion 仍不是 Worker，Host DSH 与 Managed DSH 仍是两张执行图，AlphaBase 仍不感知用户意图。

### 15.4 PoC 到 Beta

PoC 可在现有 Next.js AlphaX 中使用 SQLite、in-process Scheduler、HarnessAdapter 和受控 DSH subprocess，并通过逻辑 Public Edge 验证配对、scope 与投影。AlphaBase 当前 package adapter 仍限制为 approved tools。

Beta 演进到 AlphaX API、Durable Task Queue、Managed DSH Worker Pool、生产关系数据库、AlphaBase internal service 以及 Evidence / Audit / Eval pipelines。具体数据库、Queue、部署平台和进程拆分单独选型，不在 DSH 决策中绑定。

### 15.5 部署与发布门禁

- Public Edge、Control Plane、Managed Runtime、AlphaBase 独立服务身份和最小网络 ACL；
- Companion 与 public contracts 使用独立版本，不随 DSH adapter 内部版本联动；
- Managed runtime profile 先 canary，再按 tenant/run cohort 放量，可一键回滚；
- schema、Queue 或外部依赖变化仍需独立计划和 ADR，不由本文预先批准；
- Cloud、Companion、Local 变体必须通过同一 authority、forbidden-path 和 contract 测试。

## 16. 分阶段实施边界

本目标架构拆成五个可独立验收的子项目：

1. **Agent Foundation：** UserAgent、双层记忆、AgentRuntime Interface、durable Run。
2. **DSH Read-only Research：** DSH Adapter、Tool Gateway、AlphaBase ResearchEngine 和 Final Gate。
3. **Proactive Agent：** Agenda、Scheduler、Monitor Event、后台 Research Artifact。
4. **Judgment Loop：** Workspace、Premise、Evidence、Judgment、Review 和复盘。
5. **Licensed Advisory：** 默认关闭的 Advisory Capability；仅在资质和模型治理完成后实施。

每个子项目单独设计、计划和验收，不以一次“大重构”交付。

## 17. 目标架构验收

### 产品

- 每个登录用户拥有唯一 Agent；
- AlphaX Web/App 在没有 Companion 时可独立完成核心产品闭环；
- Web/App 与 Companion 映射到同一 UserAgent、任务和权威产品状态；
- Companion 只能在 V1 scopes 内提交命令、控制任务、写反馈并读取投影；
- Agent 可跨会话恢复目标、相关记忆、研究议程和 Workspace；
- Agent 可主动生成有来源的研究任务和复盘；
- 用户可以查看、纠正、删除和导出记忆；
- 用户体验始终呈现一个 Agent 身份。

### 金融质量

- 100% 正式数值来自 AlphaBase 确定性结果；
- 100% 重大 Claim 可追踪到 Fact 和 Source；
- stale / partial / conflict 不伪装为 complete；
- 历史视图不被当前信息污染。

### 安全与隔离

- DSH 无 AlphaX 数据库访问；
- DSH 无 MarketData provider、Shell、通用 HTTP 或任意 MCP；
- Companion 永不接收 `RunEnvelope`，不实现 `AgentRuntime`，不进入 Managed Worker Pool；
- Companion 无 AlphaBase、权威 Memory、产品 commit 或原始 Runtime Session 访问；
- Host DSH 与 Managed DSH 无回调、递归、嵌套 Session 或共享 Tool Runtime；
- 社区插件不能进入 Managed Runtime；curated plugin 必须固定版本且通过安全与金融回归门禁；
- 跨用户数据泄漏为 0；
- 未授权 Tool 和 Capability 调用为 0；
- Session compaction 不损失权威 Memory 或 Evidence。

### 运行

- DSH 崩溃后任务可恢复或确定性失败；
- 重放不重复业务写入或通知；
- DSH 升级只影响 Adapter 和 contract tests；
- DSH 不可用时快路径仍可服务。
- Companion 离线不影响主动任务或第一方客户端，重连可按 cursor 恢复；
- token 撤销、过期和 scope 失败均 fail closed 且可审计；
- Public Edge 协议与 `AgentRuntime` 协议可独立升级；
- Cloud、Companion、Local 三种部署形态保持相同 authority 与 forbidden paths。
