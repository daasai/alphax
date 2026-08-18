# AlphaX 对 DeepSeek Harness 插件与动态 UI 的复用评估

> 日期：2026-08-17  
> 对象：DeepSeek Harness（DSH）官方仓库 `deepseek-ai/deepseek-harness`  
> 目的：评估 AlphaX 在 Runtime、插件系统和动态 UI 上可以直接复用、适配复用或仅借鉴哪些成果  
> 说明：本文中的百分比是架构工作量估算，不是已完成 PoC 或 LOC 统计

---

## 1. 执行结论

DeepSeek Harness 与 AlphaX 的关系不应只是“外接一个 Agent Loop”。它可以在三个层面显著加速 AlphaX：

1. **直接复用通用 Agent Runtime：** turn/step loop、streaming、tool pipeline、session event、compaction、恢复、subagent、sandbox、approval、telemetry；
2. **适配复用插件微内核：** Cordis plugin、profile/bundle、typed event、capability seam、可逆注册、配置覆盖；
3. **重点借鉴动态 UI 机制：** durable event → deterministic state fold → keyed renderer → incremental update/replay。

但不建议：

- Fork DSH Web UI 后直接改名为 AlphaX；
- 让 DSH 持有 UserAgent、长期记忆、工作台、Personal Skill、Inbox 或用户权威状态；
- 让生产环境中的 Agent 自主修改并执行 AlphaX 前端代码；
- 让 DSH 插件直接访问 AlphaBase、Prisma、用户数据或通知写接口；
- 用 DSH Conversation Node 替代 AlphaX 的 Generative UI、Artifact 和 Workbench 模型。

建议采用：

> **AlphaX Product Kernel + Managed DSH Plugin Runtime + AlphaX Controlled Generative UI。**

工作量估算：

| 范围 | 可直接复用 | 适配/设计复用 | AlphaX 自建 |
|---|---:|---:|---:|
| 通用 Agent Runtime | 60%–75% | 15%–25% | 10%–20% |
| Runtime 插件与扩展机制 | 40%–60% | 25%–40% | 15%–25% |
| 对话内动态 UI | 10%–20% | 50%–70% | 20%–40% |
| AlphaX 工作台与公共控制面 | 0%–10% | 20%–30% | 60%–80% |
| AlphaBase 金融工程 | 0% | 5%–10% | 90%–95% |
| Alpha v0.5 整体 | 20%–30% | 20%–30% | 40%–60% |

这里的“整体”包括用户产品、业务状态、金融内核和 Runtime；因此比例明显低于只看 Agent Runtime 时的复用率。

---

## 2. 核验状态

### 2.1 已核验事实

- DSH 是 DeepSeek AI 官方公开仓库；
- 官方定位为“Everything is a Plugin”；
- 基于 Cordis，模型适配、工具、Session、Agent Loop 和 UI 都通过插件组合；
- 支持 `web`、`headless` Profile，并允许 Profile、Bundle 和 Patch 叠加；
- 官方仍标记为 Developer Preview，并明确提示存在兼容性破坏；
- 当前仓库根包声明 `0.1.0-rc.5`、MIT、Node `^22.19.0 || >=24.0.0`；
- Web 客户端通过插件 roster 组合 UI，支持 Conversation Node、typed renderer 和 client reload chain；
- SDK 支持其他进程通过 stdio JSON-RPC 驱动 Harness Runtime；
- MIT 允许商业使用、修改、分发和再许可，但复制重要代码时必须保留版权与许可声明。

### 2.2 推断

- DSH 的插件微内核适合成为 AlphaX 的 Managed Runtime，不适合成为 AlphaX 的业务内核；
- DSH 的 Conversation Node 机制与 AlphaX Generative UI 具有高度同构性，但数据权威和产品生命周期不同；
- DSH 的源码可见性、Coding Agent 和前端 reload chain 可以形成“Agent 辅助开发插件”的工作流，但并不等于一个面向普通终端用户的安全 Generative UI Runtime。

### 2.3 需要 PoC 才能确认

- 当前发布包中哪些内部模块具有稳定、可独立消费的公共 API；
- DSH SDK 的控制、取消、恢复和流式事件是否足够承载 AlphaX Run 协议；
- 独立进程与同进程插件两种集成的性能、部署和升级成本；
- UI Conversation Node 包是否值得直接依赖，还是只复刻机制更经济；
- DSH 版本升级是否能被限制在 Adapter 与 Runtime Profile 内。

---

## 3. DSH 真正值得复用的核心

### 3.1 Cordis 插件微内核

DSH 不是一个固定 Agent 应用，而是一棵启动时组合的插件树：

- Plugin 提供服务、监听 typed event、注册工具和 UI；
- Profile 定义运行形态；
- Bundle 打包一组配置与插件；
- Patch 可以替换配置行或插入新插件；
- 注册是可逆 Effect，插件卸载时自动撤销；
- 组件通过 capability seam 连接，不需要修改 Agent Loop。

这与 AlphaX 的需求高度匹配：不同研究任务可以使用不同 Runtime Profile，而不是在一个巨型 Agent 中永久装载所有工具。

建议 AlphaX 定义至少三个 DSH Profile：

```text
alphax-fast-readonly
alphax-deep-research
alphax-offline-evaluation
```

每个 Profile 固定：

- DSH 版本与插件 Hash；
- 可用模型；
- Tool Catalog；
- Sandbox 和网络；
- Token、时间与并发预算；
- Telemetry 与脱敏策略；
- 允许输出的 Proposal 类型。

### 3.2 Agent Runtime

建议直接或通过 Adapter 复用：

- Agent turn/step loop；
- LLM streaming 与 provider adapter；
- guarded tool pipeline；
- append-only session event；
- JSONL/SQLite 单机持久化；
- compaction 与 context overflow recovery；
- followup、steer、cancel 等运行控制；
- 只读 Specialist/subagent；
- workflow engine；
- runtime telemetry；
- sandbox 与一次性 approval 交互。

这些能力正是当前 AlphaX 单轮 `Planner → ResearchEngine` 与内存 RunStore 最薄弱的部分。

### 3.3 Typed extension points

AlphaX 可通过 DSH 原生 Plugin 实现：

- `AlphaRunEnvelopePlugin`：向当前 Run 注入最小 Context Pack；
- `FinancialToolBridgePlugin`：只注册 AlphaX 发布的粗粒度工具；
- `FinancialPolicyPlugin`：在 `tools/pre-execute` 和 step 边界执行运行期限制；
- `ArtifactProposalPlugin`：把最终输出约束为 Artifact/UI Recipe Proposal；
- `AlphaTelemetryPlugin`：映射 DSH session/run 与 Alpha task/artifact；
- `AlphaRedactionPlugin`：在模型、Session、工具和 telemetry 边界脱敏。

这些插件属于 Managed DSH Runtime，不拥有最终业务写权限。

---

## 4. 如何正确理解“Agent 动态定制自身 UI”

DSH 当前呈现的是三种机制的组合：

1. DSH Agent 是 Coding Agent，可以读取和修改工作区源码；
2. Web Surface 会告诉 Agent Harness 源码位置、当前 UI 地址和更新契约；
3. Web Client 使用插件 roster、Conversation Node 和 client reload chain 装配界面。

因此，DSH 可以让自己的 Coding Agent：

```text
理解当前 Web UI
  → 创建或修改 Client Plugin
  → 编译插件
  → 通过 reload chain 更新 UI
```

但这不是“模型在每次回答中即时生成并执行任意 React 代码”。官方 Conversation Node 示例仍要求：

- 先定义 durable typed event；
- 使用稳定业务 ID；
- 确定性地从事件折叠出 State；
- 注册编译好的 keyed React renderer；
- 通过插件加入 Web bundle。

所以它更接近：

> **Agent-assisted plugin development + event-driven pluggable UI**

而不是：

> **End-user runtime arbitrary-code Generative UI**

这一区分对金融产品非常重要。

---

## 5. DSH UI 对 AlphaX 的真正价值

### 5.1 高度值得借鉴：Conversation Node Assembly

DSH Conversation Node 的机制可以直接映射到 AlphaX：

| DSH | AlphaX 建议对象 |
|---|---|
| durable Session event family | `ArtifactEvent` / `ComponentEvent` |
| stable business id | `artifactId` / `componentId` |
| Definition match/start/update | Component Projector |
| deterministic State fold | Component State Reducer |
| keyed renderer | Financial Component Registry |
| incremental event | UI Recipe Delta |
| whole-value checkpoint | Component Snapshot |
| replay from ordered seq | Artifact/Workbench Replay |
| client plugin roster | AlphaX Curated Renderer Registry |

应直接吸收的设计原则：

- 每个动态组件有稳定身份；
- 状态必须由有序事件确定性重建；
- 不依赖“最近一个未完成组件”等隐式 UI 状态；
- 增量事件携带稳定 ID；
- 终态或 Checkpoint 足够独立恢复；
- Renderer 只接收 renderer-ready data；
- 未知组件安全降级，不执行任意代码。

### 5.2 不建议直接复用：DSH Web Shell

DSH Web 的主要对象是 Coding Agent Session，核心导航和状态围绕：

- workspace；
- session/turn/step；
- shell、filesystem、subagent；
- model、permission、plan；
- tool activity 和 trajectory。

AlphaX 的用户对象则是：

- 投资对象和组合；
- 工作台与组件；
- Context Preset；
- Personal Skill；
- Inbox、Briefing、Runs、Activity；
- 来源、计算和判断。

直接复用 DSH Web Shell 会让 AlphaX 退化成“金融版 Coding Agent”，并把 DSH 的 Session 模型错误提升为产品模型。

推荐用途：

- DSH Web 作为内部 Runtime Lab；
- 调试 Plugin Tree、Session Event、Tool Call 和 Runtime Profile；
- 开发和验证 AlphaX curated runtime plugins；
- 不作为 AlphaX 面向用户的正式 UI。

---

## 6. AlphaX 应采用的三种 UI 动态性

### 6.1 运行时 Generative UI：配置，不生成代码

Super Agent 输出受控 `UIRecipe`：

```text
component type
data binding
calculation refs
source refs
interaction schema
layout hints
update policy
```

AlphaX 使用已审核 Renderer 渲染。DSH 只产生 `UIRecipeProposal`，AlphaX Final Gate 验证并提交。

适用：每次问答中即时生成表格、图表、时间线、风险分解和情景组件。

### 6.2 用户级工作台定制：修改 Definition，不修改源代码

用户通过自然语言要求：

- 添加组件；
- 改变布局；
- 绑定新的对象或 Saved Query；
- 修改刷新条件；
- 组合 Personal Skill。

Agent 修改的是版本化 `WorkbenchDefinition`，结构变化以 Diff 让用户确认。

适用：用户长期拥有的 X 个动态工作台。

### 6.3 开发期自扩展：Agent 生成插件代码，经交付门禁发布

当现有 Renderer/Skill/Tool 无法满足需求时：

```text
Agent 提出 Extension Gap
  → 在隔离开发环境生成 Plugin
  → 类型、契约、安全、金融和视觉测试
  → 人工 Review
  → 签名并进入 Curated Registry
  → 后续用户可通过 UIRecipe 调用
```

这才是 AlphaX 可以最大化利用 DSH“自身 Agent 定制自身软件”的方式。

生产用户的即时请求不得直接触发源码修改、编译和加载。

---

## 7. 推荐目标架构

```mermaid
flowchart LR
    User["用户"] --> AXUI["AlphaX Dynamic UI"]
    AXUI --> Kernel["AlphaX Product Kernel"]

    subgraph AX["AlphaX 权威域"]
        Kernel
        State["UserAgent / Memory / Workbench / Skill / Inbox"]
        Registry["Financial Component Registry"]
        Gate["Policy + Financial + UI Final Gate"]
        Gateway["Financial Tool Gateway"]
    end

    subgraph DSH["Managed DSH Runtime"]
        Profile["AlphaX Curated Profile"]
        Loop["Agent Loop / Session / Workflow"]
        Plugins["Policy / Tool Bridge / Artifact Proposal Plugins"]
    end

    subgraph AB["AlphaBase"]
        Finance["Data / ResearchEngine / Analytics / Fact / Calculation"]
    end

    Kernel -->|"RunEnvelope"| Profile
    Profile --> Loop --> Plugins
    Plugins -->|"typed tool call"| Gateway --> Finance
    Plugins -->|"Artifact / UIRecipe Proposal"| Gate
    Gate --> State
    State --> Registry --> AXUI

    DevAgent["Coding Agent"] -. "生成候选插件" .-> Review["Agentic Coding Scaffold + Human Review"]
    Review -. "审核发布" .-> Registry
    Review -. "固定版本" .-> Profile
```

### 7.1 权责边界

DSH 拥有：

- 单次 Run 的推理、工具循环、短期 Session、compaction 和临时 Specialist；
- Runtime Plugin 的执行与 telemetry；
- UI/Artifact Proposal 的生成。

AlphaX 拥有：

- 用户身份、长期记忆、工作台、Skill、Agenda、Inbox 和权限；
- Component/Skill Registry；
- UIRecipe、WorkbenchDefinition 和版本；
- 所有正式写入和最终提交；
- DSH Profile 的批准、固定、撤销和升级。

AlphaBase 拥有：

- 金融数据、确定性计算、Fact、SourceRef 和 CalculationSnapshot；
- 与用户意图零感知的金融执行。

---

## 8. 复用方式比较

### 方案 A：Fork 整个 DSH，改造成 AlphaX

优点：短期可以快速获得 Agent、插件和 Web UI。

问题：

- DSH Developer Preview 的变更将变成长期 Fork 维护成本；
- Coding Agent 的 Session/UI 模型会污染金融产品模型；
- AlphaX Next.js、用户系统、工作台和公共控制面难以自然落入；
- 上游合并与自主产品演进长期冲突。

结论：**不推荐。**

### 方案 B：在 AlphaX Next.js 进程内直接嵌入大量 DSH 包

优点：低延迟、可直接调用 Cordis Service、复用率高。

问题：

- 当前 AlphaX CI 使用 Node 20，DSH 当前声明 Node 22.19+/24；
- RC API 会传播到 AlphaX 多个模块；
- Runtime 故障、内存和依赖与产品 Web 进程耦合；
- 安全边界和版本升级难隔离。

结论：**只适合小型技术 Spike，不作为目标形态。**

### 方案 C：Managed DSH 独立进程 + AlphaX Adapter

优点：

- 可以使用 DSH 要求的独立 Node 版本；
- Cordis 和 RC API 被限制在 Runtime 内；
- AlphaX 只依赖稳定的 `RunEnvelope / ControlCommand / AgentEvent`；
- DSH 故障不拖垮 AlphaX 快路径；
- 可以独立固定、升级、回滚 Runtime Profile。

问题：增加进程管理、序列化、可观测性和部署工作。

结论：**推荐。**

### 方案 D：只借鉴设计，全部自研

优点：完全控制。

问题：重复建设 Agent Loop、Session、工具、恢复、插件和 telemetry，延迟产品验证。

结论：**不推荐作为默认策略；仅对 AlphaX 业务域和 UI Product Kernel 自研。**

---

## 9. MIT 许可与工程治理

MIT 许可支持 AlphaX：

- 商业使用；
- 修改和组合；
- 分发和再许可；
- 作为自有 Agent 产品的一部分。

仍需执行：

- 保留 DSH 代码中的版权和 MIT License；
- 分发包含 DSH 重要代码的制品时附带许可；
- 审查 `THIRD_PARTY_NOTICES.md` 和实际打包依赖；
- 生成 SBOM；
- 不暗示 AlphaX 获得 DeepSeek 官方背书；
- 独立审查 DeepSeek 模型/API 条款，代码 MIT 不等于模型和数据许可；
- 固定 Commit/Package Hash，不跟随 `master` 自动升级。

---

## 10. 建议三个独立 PoC

### PoC A：Runtime Profile 复用

目标：证明 DSH 可以作为 AlphaX 的只读研究 Worker。

范围：

- 独立进程；
- 固定 DSH 版本；
- 一个 `alphax-readonly` Profile；
- 只开放 `plan_query` 和 `execute_research`；
- 一个 ETF 对比任务；
- 映射 Run、Session、Tool、Artifact 和 Trace ID；
- 测试取消、中断、恢复和非法工具调用。

Go 条件：

- DSH 无法直连 AlphaBase、Prisma 和任意网络；
- 100% 工具调用经过 Gateway；
- Adapter 外无 DSH 类型泄漏；
- Runtime 崩溃不影响 AlphaX 快路径；
- 升级回归可在两人日内完成。

### PoC B：Conversation Node 与 AlphaX UIRecipe 对照

目标：判断 DSH UI 包值得直接复用，还是只复用设计。

范围：

- 在 DSH Web 中实现一个 ETF 对比 Conversation Node；
- 使用 start/progress/end durable events；
- 验证 replay、增量更新、HMR 和 renderer key；
- 在 AlphaX 中用相同事件语义实现 3 个受控组件；
- 对比依赖数量、代码量、渲染性能、升级面和产品适配性。

预期：大概率选择“机制复用、Renderer 自建”，但用 PoC 数据确认。

### PoC C：Agent-assisted Plugin Foundry

目标：验证 Agent 能否安全地为 AlphaX 扩展自身能力。

范围：

- 给 Coding Agent 一个受限插件模板；
- 让它生成一个新金融可视化 Renderer 或 DSH Runtime Plugin；
- 自动运行类型、契约、架构、安全、金融 Golden Case、截图和视觉检查；
- 输出权限清单、SBOM、Evidence Bundle 和升级说明；
- 人工批准后才进入 Curated Registry。

Go 条件：

- Agent 不能绕过模板、沙箱和依赖白名单；
- 插件声明最小权限；
- 失败插件无法加载；
- 可以一键撤销、回滚和重放；
- 生成插件的平均交付时间明显低于手工开发。

---

## 11. 对现有 V3 设计的建议修正

V3 的 `1 + X` 产品方向保持不变，但 DSH 的新价值应更明确地进入以下位置：

1. **Managed DSH 不只是 Runtime Worker，也是 Curated Runtime Plugin Host；**
2. **AlphaX Generative UI 采用与 DSH Conversation Node 同构的事件投影机制；**
3. **增加 Extension Foundry：** 由 Coding Agent 生成候选 Component/Skill/Runtime Plugin，经门禁进入 Registry；
4. **区分三种动态性：** UIRecipe、WorkbenchDefinition、编译插件；
5. **禁止生产自修改：** 用户请求不能直接修改、编译或加载 AlphaX 源码；
6. **DSH Web 定位为内部 Runtime Lab，AlphaX Web 继续独立；**
7. **Component Registry 与 DSH Plugin Registry 分离：** 前者是用户产品资产，后者是受控运行依赖。

---

## 12. 最终判断

DSH 对 AlphaX 的最大价值不是“提供另一个聊天 Agent”，而是提供一个已经相当完整的可组合 Agent 执行底座，并展示了一种重要的未来软件模式：

> **Agent 不只使用固定软件功能，也能在插件化、可观察、可回滚的系统中帮助软件持续扩展自身能力。**

AlphaX 应吸收这套思想，但把动态性的权力分级：

- 普通用户可以即时生成受控 UIRecipe；
- 用户可以持续修改版本化 WorkbenchDefinition；
- Coding Agent 可以在隔离环境生成新插件；
- 只有通过机器门禁和人工批准的插件才能进入生产 Registry。

因此推荐结论是：

> **深度复用 DSH Runtime，适配复用 DSH Plugin Kernel，机制借鉴 DSH Dynamic UI；不复用其产品外壳，不让其拥有 AlphaX 的用户、金融和工作台权威状态。**

---

## 一手来源

- [DeepSeek Harness 官方仓库](https://github.com/deepseek-ai/deepseek-harness)
- [DSH Architecture](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/architecture.md)
- [Extension Plugin Cookbook](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/cookbook/extension-cookbook.md)
- [Conversation Node Tutorial](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/cookbook/adding-a-conversation-node.md)
- [DSH Web App Bundle](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/bundle/web-app/README.md)
- [DSH SDK](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/sdk/README.md)
- [MIT License](https://github.com/deepseek-ai/deepseek-harness/blob/master/LICENSE)
- [Third-party Notices](https://github.com/deepseek-ai/deepseek-harness/blob/master/THIRD_PARTY_NOTICES.md)
