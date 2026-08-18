# 技术研究：V3 P0 Agent 到工作台黄金路径

## R1：先交付纵向切片，而不是完整 V3 平台

**决策**：先贯通 ETF 比较、受控 Generative UI、工作台持久化、事件刷新和聚合 Inbox。为后续模板预留边界，但不在本 Feature 实现全部 16 个模板、Personal Skill、Managed DSH 或生产调度。

**理由**：Constitution 要求每个 Feature 产生可独立观察的用户价值；只有完整黄金路径能够验证 V3，单独建设平台层会形成未被消费的基础设施。

**未选方案**：

- 先建组件注册表、以后再做用户流程：缺少独立用户价值。
- 一次重构全部传统页面：规模过大且难以回滚。
- 把现有截图当作 V3：固定页面不符合新的产品模型。

## R2：由 Alpha 持有类型化组件契约

**决策**：定义 Alpha 自有、Zod 校验的 `GenerativeAnswer` 和 `ComponentDefinition` 注册表。模型/Runtime 只能提出候选结果；AlphaX 在渲染和持久化前校验组件类型、props、动作、金融引用、用户所有权和 renderer 版本。禁止生成任意 HTML、CSS、JavaScript 或网络动作。

**理由**：OpenUI 官方当前采用组件库、schema 校验、流式解析和渐进渲染，符合交互方向；但其能力面也允许更宽泛的生成体验。Alpha 不能把外部框架能力直接纳入金融信任边界。Alpha 自有协议可让 OpenUI 保持为可替换 Adapter 候选。

**未选方案**：

- 由 OpenUI Cloud 持有权威对话和 Artifact：违反 AlphaX 用户状态与提交权边界。
- 立即安装并持久化 OpenUI 原生 payload：尚未完成依赖、安全、异常流和版本迁移 PoC。
- 模型返回自由 React/HTML：违反 Constitution。

**一手资料**：[OpenUI Generative UI](https://www.openui.com/docs/agent/core-concepts/generative-ui)、[OpenUI Lang](https://www.openui.com/docs/openui-lang/overview)、[OpenUI 仓库](https://github.com/thesysdev/openui)。

## R3：扩展 ResultBlock，不复制金融真相

**决策**：在 AlphaBase 增加 ETF 比较请求/结果能力，再把版本化的 Fact、SourceRef、CalculationSnapshot 和 ResultBlock 映射为 AlphaX 组件。组件只引用正式结果，不在 React 中重新计算收益、波动率、回撤或暴露。

**理由**：现有 AlphaBase 契约已经表达事实、来源、warning 和结果块，扩展它可以避免 AlphaX 形成第二套计算权威。

## R4：沿用 NDJSON，流式输出语义事件

**决策**：把现有 Ask Stream 扩展为有序事件：`answer.started`、`answer.text.delta`、`answer.component`、`answer.evidence`、`answer.completed`、`answer.failed`。完整组件通过独立校验后才发送；不执行半成品语法，并保留非流式文字/证据降级。

**理由**：现有仓库已使用 NDJSON 返回阶段和结果。扩展既有模式更小、更可逆，也不需要在首个切片增加协议依赖。

## R5：持久化不可变版本和显式引用

**决策**：保存不可变 AgentArtifact、WorkbenchVersion 和 WorkbenchRun。Workbench 只指向当前批准版本和最近成功运行。每个 slot 明确记录 `live`、`locked` 或 `fork`，结构变化生成 Proposal 并需用户确认。

**理由**：这能同时提供稳定布局、重放、依赖分析和回滚；一个可变 JSON 大对象无法安全解释历史与升级影响。

## R6：用本地事件适配器证明自动更新

**决策**：实现 AlphaX `SourceEvent` 接入边界和本地执行适配器。Fixture 验收可通过仅测试环境开放的入口注入规范事件；生产级 Queue、Scheduler、Webhook 和部署另建 Feature。

**理由**：P0 需要证明自动更新的产品语义与幂等性，而不是提前锁定生产运维技术。

## R7：一个事件回执、多个影响、最多一条 InboxItem

**决策**：以 provider/event key 去重事件，解析所有受影响的 `live` 引用，合并兼容计算，为每个工作台记录 Run，再把需要处理的影响聚合到一条 `user + event + decisionContext` InboxItem。无需处理的变化只进入 Activity。

**理由**：去重必须由数据模型和控制面保证，不能等重复提醒产生后再由 UI 视觉分组。

## R8：保留传统路由，但不让其占据 V3 冷启动

**决策**：新增 `/agent`、`/workbenches/[id]`、`/inbox`。新用户进入 `/agent`，渐进式左栏不展示空的传统产品栏目；传统路由在迁移期间仍可直接访问并保留技术回归测试。

**理由**：这样可以先验证 V3 主干，又不需要大爆炸式迁移或静默删除现有能力。
