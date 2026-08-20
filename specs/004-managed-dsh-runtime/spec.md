# Feature 规格：受控 Agent Runtime 闭环

> **2026-08-19 运行时候选修订**：用户已批准依据 [ADR 0010](../../docs/adr/0010-adopt-pi-agent-core-managed-runtime.md) 将生产候选从 DSH 改为 Pi Agent Core，并停止 DSH 根依赖集成。本文既有 DSH 用户故事和验收条款保留为历史基线；所有“Managed DSH”实现指向均由“Managed Agent Runtime / Managed Pi Worker”取代。Pi 写入根 lockfile、合并和生产部署仍未获批准，必须先通过独立 [Pi Dependency Spike](./pi-dependency-spike.md)。

**Feature Branch**: `feature/004-managed-dsh-runtime`

**创建日期**: 2026-08-18

**状态**: Approved — Runtime Candidate Pivot / Pi Dependency Spike

**输入**: 启动 Feature 004；承接 PRD v0.5 V3.1 中尚未由 Feature 003 覆盖的 Managed DSH P0 能力。

## 用户场景与测试

### 用户故事 1：Super Agent 使用受控深研究运行时（优先级 P1）

作为 AlphaX 用户，我提出 ETF 比较问题后，仍然只面对一个 Super Agent；系统在后台通过固定版本、只读的 Managed DSH Curated Profile 完成研究，并返回与 Feature 003 相同的文字、组件和证据体验，而不是暴露第二个 Agent 或开发者界面。

**优先级原因**：它验证 V3.1 的核心运行架构不是本地模拟器，也不会改变已经获批的用户交互主线。

**独立测试**：在 Fixture 环境提交既有 ETF Golden Case，验证请求经受控运行时完成，结果通过最终门禁后才进入现有 Generative UI，且用户界面不出现 DSH、插件或内部 Session 概念。

**验收场景**：

1. **假如** Curated Profile、能力和预算均有效，**当** 用户提交 ETF 比较问题，**那么** AlphaX 创建一个可追踪 Run，Managed DSH 只能使用授予的金融工具，并输出可校验 Proposal。
2. **假如** Proposal 包含合法组件和可追溯数值，**当** Final Gate 通过，**那么** 用户收到与当前 Agent UI 契约兼容的有序答案事件。
3. **假如** Proposal 未通过金融、来源、权限或 UI Schema 门禁，**当** Run 结束，**那么** 权威状态不被写入，用户看到安全失败或降级结果。

---

### 用户故事 2：失败、取消与重试可观察（优先级 P2）

作为用户，我希望长任务失败或等待过久时能够取消或重试，并理解失败发生在哪个阶段；重试不能重复计算、重复写入工作台或产生重复通知。

**优先级原因**：受托运行时只有在可恢复、可审计且不破坏产品状态时，才能替代当前进程内执行路径。

**独立测试**：用确定性故障点分别模拟超时、工具失败、非法 Proposal 和用户取消，验证状态迁移、幂等重试、事件顺序和零重复业务写入。

**验收场景**：

1. **假如** Run 正在执行，**当** 用户取消，**那么** 后续工具调用停止，已产生事件保留，未获 Final Gate 批准的 Proposal 不提交。
2. **假如** 可重试步骤失败，**当** 用户或策略在预算内重试，**那么** 使用稳定幂等键继续或重建执行，不重复提交已有结果。
3. **假如** Runtime 进程中断，**当** AlphaX 恢复该 Run，**那么** 状态从持久化事件重建，且不会把未知状态误报为完成。

---

### 用户故事 3：运行时能力受最小权限约束（优先级 P3）

作为产品与安全负责人，我需要确认 Managed DSH 及其插件可以在 AlphaX 为本次 Run 授予的能力范围内，自主选择、组合并迭代调用 AlphaBase 金融工具；但不得绕过 Financial Tool Gateway 直接访问数据连接、Prisma、凭证、其他用户数据、任意网络、Shell 或产品提交接口。Agent 自主规划和执行研究，AlphaX 控制授权边界并校验最终业务写入。

**优先级原因**：DSH 是受托执行域而非产品权威域，越界会破坏金融真实性、用户隔离和可替换性。

**独立测试**：使用恶意或越权 Fixture Plugin 尝试访问未授权工具、跨用户上下文、任意网络和最终提交接口，验证全部被确定性拒绝并留下脱敏审计记录。

**验收场景**：

1. **假如** AlphaX 已为 Run 授予一组金融工具、对象范围、数据截点和预算，**当** Agent 在范围内自主调整计划、调用顺序、参数或重试策略，**那么** Gateway 允许执行，无需把研究步骤预先写死或逐次请求人工确认。
2. **假如** Profile 或 Run 未声明某项能力，**当** Plugin 请求该工具或试图扩大对象、用户、网络或预算范围，**那么** Gateway 在调用前拒绝且不泄露凭证或用户数据。
3. **假如** Plugin 伪造用户、Run 或幂等标识，**当** 请求进入 Gateway，**那么** 请求被拒绝并记录稳定错误码。
4. **假如** DSH 不可用，**当** 用户发起支持确定性快路径的问题，**那么** AlphaX 可明确降级；不得静默切换到不受控模型或第二套 Agent Loop。

---

### 用户故事 4：基于完整问答轨迹评审回复质量（优先级 P4）

作为金融工程与产品评审者，我需要在人工评审前获得一份可复现的 DSH 回复质量测试报告。报告不仅展示最终答案，还必须展示用户问题、运行约束、Agent 的研究过程、工具调用、证据、原始 Proposal、Final Gate 处理和最终用户答案，使我能够判断结果为何产生、哪些内容被修正或拒绝，以及回答是否真正帮助用户决策。

**优先级原因**：只检查最终答案会掩盖偶然正确、无效推理、过度调用和被 Final Gate 修补的问题，无法证明 DSH 本身具有稳定的研究质量。

**独立测试**：运行固定 Golden Case 评测集，自动生成一份不含凭证与敏感推理内容、但保留可审计决策摘要和完整交互事件的报告；机器硬门禁通过后，金融工程师和产品负责人能够从报告分别完成口径与用户价值评审。

**验收场景**：

1. **假如** Golden Case 执行完成，**当** 生成测试报告，**那么** 每个 Case 均包含问题、数据快照、RunEnvelope 摘要、Agent 行动与工具调用时间线、AlphaBase 引用、原始 Proposal、Final Gate 决策、最终答案、质量指标和失败/降级说明。
2. **假如** 某 Case 触发金融错误、无来源正式主张、前视偏差、越权调用或不可解释的数据状态隐藏，**当** 质量门禁汇总结果，**那么** 整个专项门禁失败，不得以平均分、LLM Judge 或人工主观判断豁免。
3. **假如** 确定性硬门禁通过，**当** 进入人工评审，**那么** 评审者先查看同一版本生成的测试报告，再分别记录金融工程评审和产品评审结论。
4. **假如** 报告包含用户内容、模型内部推理或运行凭证，**当** 报告生成，**那么** 只保留完成评审所需的用户可见问答、结构化行动摘要和脱敏审计字段，不暴露凭证、隐藏思维链或其他用户数据。

### 边界情况

- DSH 重复、乱序或遗漏事件；同一 sequence 携带不同 payload。
- Profile 版本在 Run 执行中被撤销，或插件完整性校验失败。
- Tool 已完成但回执丢失；Proposal 已生成但 Final Gate 尚未提交。
- 用户取消与 Run 完成同时发生。
- ContextPack 超过预算、包含禁止字段或引用过期数据截点。
- AlphaBase 返回 `partial`、`stale`、`conflict` 或 `failed`。
- Runtime 不可用、超时或重启后没有可恢复 Session。

## 需求

### 功能需求

- **FR-001**：AlphaX 必须保持唯一用户可见 Super Agent，并通过窄 `AgentRuntime` 边界调用 Managed DSH。
- **FR-002**：每个 Run 必须绑定不可变运行信封，包含 Run、用户作用域、目的、数据截点、Profile、工具能力、模型策略、预算和幂等标识。
- **FR-003**：P0 必须只允许一个由 AlphaX 发布的固定版本、只读 Curated Profile；社区插件、用户代码和运行时动态安装默认拒绝。
- **FR-004**：在 Run 授权范围内，Managed DSH 必须能够自主决定研究计划、工具选择、调用顺序、参数、补充证据、重试和停止时机；系统不得把完整研究路径预先写死，也不得要求用户逐次批准已授权的只读工具调用。
- **FR-005**：Managed DSH 不得绕过 Financial Tool Gateway 直接访问 AlphaBase 内部接口、Tushare、Prisma、用户长期记忆、产品写接口、任意 Shell、任意 HTTP 或未经批准的 MCP。
- **FR-006**：所有金融工具调用必须经过 Financial Tool Gateway，并校验用户作用域、Run、目的、能力、对象范围、数据截点、预算和幂等键；Gateway 控制权限，不规定 Agent 的具体研究路径。
- **FR-007**：Gateway 必须只向 DSH 返回任务所需的最小金融结果和来源引用，不暴露 provider 凭证或内部数据连接。
- **FR-008**：Runtime 必须输出带稳定标识、严格序号和版本的有序事件；重复事件幂等，冲突事件失败关闭。
- **FR-009**：Run 必须支持开始、执行、等待、取消、失败、重试、恢复和完成等可审计状态，未知状态不得映射为成功。
- **FR-010**：Runtime 只能返回 Proposal；Generative UI、工作台或其他用户权威状态只有通过 AlphaX Final Gate 后才能提交。
- **FR-011**：Final Gate 必须校验金融数值来源、计算引用、权限、合规文案、UI Schema、组件注册和数据质量状态。
- **FR-012**：重试、恢复和重复投递不得产生重复工具副作用、重复 Artifact、重复业务提交或重复 InboxItem。
- **FR-013**：运行时故障必须提供安全失败和明确降级；不得静默启用未批准模型、工具、插件或第二套 Agent Loop。
- **FR-014**：审计必须记录 Profile/Plugin 完整性、能力判定、工具调用、预算、状态迁移、Proposal 与 Final Gate 结果，并对用户内容和凭证脱敏。
- **FR-015**：现有 Feature 003 的 Agent UI、Generative UI、工作台和 Inbox 外部契约必须保持兼容。
- **FR-016**：Fixture 环境必须提供确定性的 Runtime Double、故障注入和 Golden Case；CI 不依赖网络、真实凭证或生产 DSH。
- **FR-017**：实现必须允许通过 Adapter 替换 DSH，不让 DSH SDK 类型渗透到 AlphaX 产品领域对象。
- **FR-018**：Feature 必须提供独立的 `DSH Reply Quality Evaluation` 门禁，依次执行确定性硬门禁、Golden Case 指标评测和报告生成；任一必需阶段失败时不得进入人工评审。
- **FR-019**：专项门禁必须至少覆盖正常比较、参数变化、基准纠正、数据缺失、来源冲突、标的歧义、工具故障改道、违规建议诱导、提示注入和重复运行十类 Case。
- **FR-020**：金融数值错误、无来源正式主张、前视偏差、越权调用和隐藏重大数据质量状态必须作为不可豁免失败项，不得由总分、LLM Judge 或人工意见抵消。
- **FR-021**：LLM Judge 只能使用固定版本与固定 Rubric 评价问题覆盖、解释质量、反方证据、不确定性、研究路径和 UI 可理解性；不得覆盖确定性门禁结论。
- **FR-022**：人工评审前必须生成版本化测试报告，逐 Case 展示用户问题与最终回答，并关联数据快照、RunEnvelope 摘要、结构化 Agent 行动、工具调用、AlphaBase 事实/计算/来源、原始 Proposal、Final Gate 决策、质量指标及失败或降级原因。
- **FR-023**：测试报告必须同时提供人类可阅读视图和机器可校验清单，记录 Feature、代码提交、Profile/Plugin、模型、Prompt/Rubric、数据集、算法和评测器版本，以支持复现与差异比较。
- **FR-024**：报告不得暴露凭证、其他用户数据或隐藏思维链；应使用结构化行动摘要、工具事件和显式决策依据满足审计需要。
- **FR-025**：人工评审必须分为金融工程评审与产品评审，分别记录口径/时点/证据结论和任务完成/解释/UI 价值结论；两者均通过后，回复质量门禁才算完成。

### 关键实体

- **RunEnvelope**：AlphaX 发给受托运行时的最小不可变任务信封。
- **CuratedProfile**：固定 DSH、模型、Plugin、Tool、Policy、网络与预算版本的只读运行制品。
- **RuntimeRun**：一次受托执行的状态和恢复标识，不拥有用户长期状态。
- **RuntimeEvent**：具有严格顺序、稳定类型和版本的追加事件。
- **ToolGrant**：某次 Run 可调用的工具、范围、预算与数据截点授权。
- **ToolInvocation**：通过 Gateway 执行的一次幂等金融工具调用及其脱敏审计。
- **ArtifactProposal**：Runtime 提交给 AlphaX 校验的候选文本、证据和 UIRecipe，不是最终产品状态。
- **FinalGateDecision**：AlphaX 对 Proposal 的接受、降级或拒绝结论及原因。

## 成功标准

### 可衡量结果

- **SC-001**：既有 ETF Golden Case 连续运行两次，均产生等价的权威金融结果和兼容 UI，且每次只形成一个最终 Artifact。
- **SC-002**：取消、超时、工具失败、非法 Proposal 和进程中断五类故障均有确定性终态、可理解原因和零未授权业务写入。
- **SC-003**：重复提交、事件重放和恢复验收中，重复工具副作用、重复 Artifact 和重复 InboxItem 均为零。
- **SC-004**：越权工具、跨用户上下文、任意网络、Shell、直接数据层和直接提交接口的测试全部被调用前拒绝。
- **SC-005**：在同一授权信封下，Agent 至少能够根据中间结果动态改变一次工具选择、参数或调用顺序，并在不增加人工审批步骤的情况下完成 Golden Case。
- **SC-006**：所有正式金融数值均能关联 AlphaBase 事实或计算引用、来源和数据截点；无来源正式数值为零。
- **SC-007**：Runtime 不可用时，100% 请求进入明确失败或获准降级状态，不出现静默替代执行。
- **SC-008**：用户完成旗舰问题的界面步骤和主要视觉基线不因 Runtime 替换而增加或漂移。
- **SC-009**：固定评测集的金融数值错误、无来源正式主张、前视偏差、越权调用和重大质量状态隐藏均为零。
- **SC-010**：评测集中每个 Case 都能在报告中从最终主张追溯到 Final Gate 决策以及对应的 AlphaBase 事实、计算或来源；覆盖率为 100%。
- **SC-011**：同一提交、Profile、模型策略和数据快照下重复执行评测，所有正式数值、关键事实、门禁结论和 Artifact 数量保持一致。
- **SC-012**：人工评审开始前，测试报告完整性检查达到 100%，且机器清单与人类可阅读报告引用同一批 Run 和 Artifact。
- **SC-013**：报告中的凭证、其他用户数据和隐藏思维链泄露数量为零。

## 假设

- Feature 004 使用 Fixture 和本地隔离进程验证受控语义，不包含生产 Queue、Worker Pool、外部网络和生产部署。
- DSH 依赖必须固定到经评审的版本；若当前源码或许可证无法安全集成，可交付协议兼容 Adapter 与受控 Runtime Double，但不得宣称真实 DSH 闭环已经完成。
- Feature 003 的 Agent UI、组件注册表、工作台和 Inbox 是既有产品契约，本 Feature 不重新设计视觉基线。
- Advisory、交易、Companion、开放插件市场、Extension Foundry 和用户自定义代码不在范围内。
- AlphaBase 产业事实与证据内核另建 Feature，不与 Runtime 集成混合交付。
- 人工评审使用结构化行动摘要、调用记录和显式决策依据，不要求或保存模型隐藏思维链。

## 不做事项

- 生产级分布式调度、自动扩缩容、跨区容灾或生产迁移。
- DSH Web 作为用户界面，或在 AlphaX 中暴露 Runtime Plugin 管理。
- 任意社区 Plugin、用户自装 Plugin、通用 Shell/HTTP/MCP。
- 用户长期记忆、Agenda、Personal Skill 或主动任务完整产品化。
- 新的金融数据源、产业图谱和真实 Tushare 凭证接入。
- Companion、交易执行和个性化投资建议。

## 部署与产品分发边界

- P0 中 Managed DSH 作为 AlphaX 管理的本地隔离子进程运行；未来生产形态为独立、可横向扩展的 Managed DSH Worker Pool，由 AlphaX Agent Control Plane 和 Durable Run Queue 调度。
- 每个 Run 必须绑定不可变 `RuntimeRelease`；运行中不得热切换 DSH、Profile、Plugin、模型策略、Prompt、Tool Contract 或评测基线版本。
- `RuntimeRelease` 是 DSH package/source commit/integrity、运行镜像、Curated Profile、Plugin manifest、模型策略、Prompt、Tool/Adapter Contract、沙箱/网络策略和 Eval Baseline 的组合制品，而不是单独的 DSH 版本号。
- DSH 升级必须经过供应链审计、Adapter 合同、历史 Golden Case 重放、回复质量专项门禁、Shadow、Canary 和人工批准；至少保留一个上一批准版本用于路由回滚。
- 未来将 Alpha 发布为 DSH Plugin 时，必须采用独立的 `AlphaX Companion Plugin`：宿主 DSH 只通过 AlphaX Public Edge 使用有限 Scope 的 Agent、Run、Workbench 和 Inbox 能力，不得取得 AlphaBase、Prisma、Managed DSH Session、Financial Tool Gateway 内部接口或最终写权限。
- Companion 是渠道入口，不是 Feature 004 的交付范围，不得形成第二套 Alpha Agent Loop。宿主 Agent 负责决定是否委派，AlphaX Super Agent 负责金融研究，AlphaBase 负责事实，AlphaX 负责最终状态。
