# pi-mono 作为金融 Agent 基础 Harness 的可行性评估

**日期：** 2026-08-12  
**研究对象：** `badlogic/pi-mono`（现已迁移并重定向为 [`earendil-works/pi`](https://github.com/earendil-works/pi)）  
**重点包：** `packages/coding-agent`、`packages/agent`、`packages/ai`  
**核验版本：** Git commit [`534bcbf`](https://github.com/earendil-works/pi/commit/534bcbffb7e1e7551d9ee3572dfeb278e203e493)，npm `0.84.1`  
**证据边界：** GitHub 官方仓库源码/README/文档/CHANGELOG、GitHub Releases/API、npm package metadata。本文不把路线图、示例扩展或第三方包当作核心原生能力。

> **结论：有条件采用。** `pi-ai` 是成熟度较高的多 provider LLM 适配层，旧式 `Agent` loop 与 `coding-agent` 的 SDK/RPC、流式事件、工具钩子、JSONL 会话和扩展体系也已经可用；适合做**金融研究/分析 Copilot 的原型与受控内部工具底座**。但它不是开箱即用的金融生产 Harness：没有内建 sandbox、MCP、subagent、权限策略、PII/DLP、合规留痕、审批工作流、精确金融数值类型、行情时效控制或模型风险治理。更重要的是，`packages/agent` 中面向 durable lanes、崩溃恢复和事务式 session 的新 `AgentHarness` 在 `0.84.1` 源码中仍是明确的 **scaffold**，`prompt()`、`resume()`、`createLane()`、hooks/events 等关键路径会抛 `HarnessNotImplemented`，不能把其完整设计文档当作已交付运行能力。

---

## 1. 判定口径

- **原生具备：** 当前发布包与源码已有可调用实现，且有官方文档或测试支撑。
- **可扩展实现：** 有稳定钩子/API/扩展点可以构建，但项目本身不提供生产实现。
- **明显缺失：** 核心没有对应能力，或现有 scaffold/文档不能形成可用闭环。
- “可扩展”不等于“低成本”或“已满足监管要求”；金融生产控制需要单独设计、验证和运营。

---

## 2. 项目身份、许可证、活跃度与发布状态

### 2.1 仓库与包迁移

访问 `https://github.com/badlogic/pi-mono` 会由 GitHub 官方重定向到 [`earendil-works/pi`](https://github.com/earendil-works/pi)。当前三个包名也已从 `@mariozechner/*` 迁到：

- [`@earendil-works/pi-ai`](https://www.npmjs.com/package/@earendil-works/pi-ai)
- [`@earendil-works/pi-agent-core`](https://www.npmjs.com/package/@earendil-works/pi-agent-core)
- [`@earendil-works/pi-coding-agent`](https://www.npmjs.com/package/@earendil-works/pi-coding-agent)

三个 `package.json` 在核验 commit 都声明版本 `0.84.1`、Node `>=22.19.0`，仓库指向 `git+https://github.com/earendil-works/pi.git`：

- [`packages/ai/package.json`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/ai/package.json)
- [`packages/agent/package.json`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/package.json)
- [`packages/coding-agent/package.json`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/package.json)

### 2.2 许可证

**原生具备：MIT。** 根目录 [`LICENSE`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/LICENSE) 允许使用、复制、修改、合并、发布、分发、再许可和销售，要求保留版权与许可文本，并按 “AS IS” 免责。各包 metadata 也声明 `MIT`。

金融采用注意：

- MIT 对商业使用友好；
- 文本没有 Apache-2.0 式明确专利授权条款；
- 依赖项、模型服务条款、数据源许可和第三方扩展仍须独立做 OSS/SBOM/供应链审查。

### 2.3 活跃度与发布

截至 2026-08-12，GitHub 官方 API 返回：

- 仓库创建于 2025-08-09，未归档、未禁用；
- 约 **88,029 stars / 10,934 forks / 297 watchers**；
- `pushed_at = 2026-08-12T07:26:43Z`；
- 最近 30 天约 **737 commits**，约 **11 个 release**；
- `packages/ai`、`packages/agent`、`packages/coding-agent` 最近 30 天分别至少有 100 个触及路径的 commit（单页 API 上限，因此只作“至少”判断）。

官方 API：

- [仓库 metadata](https://api.github.com/repos/badlogic/pi-mono)
- [Releases](https://github.com/earendil-works/pi/releases)
- [最新 release `v0.84.1`](https://github.com/earendil-works/pi/releases/tag/v0.84.1)，发布于 2026-08-07

npm registry 在核验日显示三个当前包均为 `0.84.1`，最后修改时间均为 2026-08-07。对应 metadata 也可由 npm registry 一手接口核对：

- [`pi-ai`](https://registry.npmjs.org/@earendil-works%2Fpi-ai/latest)
- [`pi-agent-core`](https://registry.npmjs.org/@earendil-works%2Fpi-agent-core/latest)
- [`pi-coding-agent`](https://registry.npmjs.org/@earendil-works%2Fpi-coding-agent/latest)

**判断：项目高度活跃且持续发布，但仍处在快速演进和破坏性变更期。** `packages/agent/CHANGELOG.md` 的 `0.84.1` 明确包含 session API 重构、实验入口提升、旧 API 移除等 breaking changes；金融生产应锁定精确版本、维护兼容层，并设置升级验证窗口。来源：[`packages/agent/CHANGELOG.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/CHANGELOG.md)。

---

## 3. 三层架构

```text
应用 / 金融业务编排 / UI
        │
        ├── coding-agent
        │   AgentSession + SDK / RPC / CLI
        │   extensions / skills / prompts / project trust
        │   legacy JSONL session + compaction
        │
        ├── agent
        │   可用：Agent + agentLoop（内存状态、工具循环、事件）
        │   新增：Session/Repo/SQLite、AgentHarness v2 scaffold
        │
        └── ai
            Models / Provider / Model / API adapters
            auth / stream / tool schema / usage / retries / telemetry
```

### 3.1 `packages/ai`

负责统一 provider/model、认证、请求与流式事件、消息转换、工具 schema、token/cost、重试和跨 provider handoff。入口说明：[`packages/ai/README.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/ai/README.md)；核心类型：[`packages/ai/src/types.ts`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/ai/src/types.ts)。

### 3.2 `packages/agent`

存在两套成熟度不同的表面：

1. **可用的旧式 `Agent` / `agentLoop`：** stateful、工具执行、事件流、steering/follow-up、`beforeToolCall` / `afterToolCall`，默认并发工具执行。来源：[`packages/agent/README.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/README.md)、[`src/agent-loop.ts`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/src/agent-loop.ts)。
2. **新 `AgentHarness` + v4 Session：** 设计目标包括 lane、原子事务、durable operation、replay policy、崩溃恢复、usage ledger、JSONL/SQLite backend。Session/repository 部分已有实现和 conformance tests，但 `AgentHarness` 执行层仍不完整。`AgentHarness.create()` 遇到已有记录会抛 `create.restore` 未实现，`prompt/compact/resume/createLane/hooks/events/watch` 等也直接走 `HarnessNotImplemented`。来源：[`src/harness/agent-harness.ts#L305-L451`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/src/harness/agent-harness.ts#L305-L451)、[`CHANGELOG.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/CHANGELOG.md)。

官方 [`docs/harness.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/docs/harness.md) 是很有价值的目标设计，但其中完整 operation state machine、effect sandwich 和恢复行为不能视为 `0.84.1` 已全部可运行。

### 3.3 `packages/coding-agent`

在可用 `Agent` loop 上提供本地 coding harness：CLI/TUI、SDK、JSON/RPC headless、内建文件/shell 工具、extension、skills、prompt templates、project trust、会话树和 compaction。来源：[`packages/coding-agent/README.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/README.md)。

---

## 4. 能力核验矩阵

| 能力 | 判定 | 核验结论与一手来源 |
|---|---|---|
| Provider / model abstraction | **原生具备** | `Models` collection 由 provider 持有 catalog、auth、stream；支持内建 provider factory、动态 catalog、OpenAI-compatible/custom provider。[`ai/README § Providers and Models`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/ai/README.md#providers-and-models) |
| 模型切换 / 跨 provider handoff | **原生具备** | 消息可跨 Anthropic/OpenAI/Google 等转换；异源 thinking 转为 `<thinking>` 文本。不是逐字等价重放。[`ai/README § Cross-Provider Handoffs`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/ai/README.md#cross-provider-handoffs) |
| Tool loop | **原生具备** | `Agent` 在模型返回 tool calls 后验证参数、执行、写 toolResult，再继续下一轮。截断 (`length`) 的 tool calls 会失败而不执行。[`agent/src/agent-loop.ts`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/src/agent-loop.ts) |
| Tool schema / constrained output | **原生具备** | TypeBox 验证；strict JSON Schema `prefer/require` 与部分 provider grammar tools。支持度依模型/adapter。[`ai/README § Constrained Sampling`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/ai/README.md#constrained-sampling-for-tools) |
| Streaming | **原生具备** | text/thinking/toolcall 的 start/delta/end、done/error；不同 block 事件可交错，消费者必须按 `contentIndex` 关联。[`ai/README § Complete Event Reference`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/ai/README.md#complete-event-reference) |
| Tool output streaming | **原生具备** | `tool_execution_update`；SDK/RPC 透出工具进度和最终结果。[`coding-agent/docs/rpc.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/rpc.md) |
| Context transform | **原生具备** | `Agent.transformContext` / `convertToLlm` 可裁剪和注入外部上下文。[`agent/README § Message Flow`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/README.md#message-flow) |
| Compaction | **原生具备，但有损** | 自动/手动摘要、保留近期消息；完整旧历史保留在 JSONL。摘要由模型生成，工具结果序列化会截断到 2000 字符。[`coding-agent/docs/compaction.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/compaction.md) |
| coding-agent session persistence | **原生具备** | 本地 JSONL append tree，`id/parentId`，branch/fork/clone/import/export。包含 prompts、outputs、thinking、tool args/results、usage。[`coding-agent/docs/session-format.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/session-format.md) |
| 新 Session repository | **部分原生** | v4 JSONL repository、内存 backend、单独 SQLite backend、原子 JSONL 发布/尾部修复、SQLite writer lease 已实现；完整 durable `AgentHarness` 未实现。[`agent/src/harness/session`](https://github.com/earendil-works/pi/tree/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/src/harness/session)、[`session-backends/sqlite-node`](https://github.com/earendil-works/pi/tree/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/session-backends/sqlite-node) |
| Extensions/plugins | **原生具备** | TypeScript 扩展可注册工具/命令/provider、拦截 context/provider/tool/session 事件、修改结果、请求 UI。扩展以宿主用户权限执行任意代码。[`coding-agent/docs/extensions.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/extensions.md) |
| Skills / prompts | **原生具备** | Agent Skills 标准 `SKILL.md`、prompt templates、ResourceLoader 的全局/项目发现与 SDK override。[`coding-agent/docs/skills.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/skills.md)、[`docs/sdk.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/sdk.md) |
| Subagents | **明显缺失（核心）** | 官方明确 “No sub-agents”；可通过扩展、tmux、SDK 自建。新 Harness 的 lane 目标适合 subagent，但执行 API 当前未完成。[`coding-agent/README § Philosophy`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/README.md#philosophy) |
| MCP | **明显缺失（核心）** | 官方明确 “No MCP”；只能写扩展/桥接器。仓库中只有测试注释提及 MCP bridge，不是实现。[`coding-agent/README § Philosophy`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/README.md#philosophy)、[`docs/usage.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/usage.md) |
| Tool permission gates | **可扩展实现** | `Agent.beforeToolCall` 可 block；coding extension `tool_call` 可 block，并可 `ctx.ui.confirm()`。没有内建统一 policy engine/审批账本。[`agent/README § Agent Options`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/README.md#agent-options)、[`coding-agent/docs/extensions.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/extensions.md) |
| Project trust | **原生具备，但不是运行权限** | 控制是否加载项目 `.pi` 设置/扩展/skills/packages。官方明确不是 sandbox，也不限制模型启动后的工具行为。[`coding-agent/docs/security.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/security.md) |
| Sandbox | **明显缺失（核心）** | 内建工具和扩展继承进程全部权限。官方建议容器、VM、Gondolin/OpenShell；这些是外部边界或示例集成。[`coding-agent/docs/security.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/security.md)、[`docs/containerization.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/containerization.md) |
| Observability | **原生基础 + 需接后端** | vendor-neutral telemetry contract、typed AI/harness schemas、NOOP/in-memory adapter；无 exporter。可接 OTel/Sentry/log。[`packages/telemetry/README.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/telemetry/README.md)、[`agent/docs/telemetry-schema.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/docs/telemetry-schema.md) |
| Evals | **原生基础** | `packages/evals` 提供 model-backed behavioral eval、对比 harness、重复运行、session artifact；不是完整模型治理平台。[`packages/evals/README.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/evals/README.md) |
| Headless / SDK / embed | **原生具备** | `createAgentSession()` 同进程 SDK；print/JSON；严格 JSONL RPC；RPC 有请求关联、流事件、extension UI 子协议。[`coding-agent/docs/sdk.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/sdk.md)、[`docs/rpc.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/rpc.md) |
| 错误恢复 | **部分原生** | provider/assistant transient retry、指数退避、abort、context overflow 后 compaction/retry、错误消息保留 partial content。旧 loop 不提供崩溃后 operation resume；新 Harness 目标支持但执行层未完成。[`ai/src/utils/retry.ts`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/ai/src/utils/retry.ts)、[`coding-agent/docs/rpc.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/rpc.md) |
| 并发 | **原生具备（单进程内）** | 旧 Agent 默认并行 tool batch；可全局/逐工具强制 sequential，结果消息保持模型源顺序。coding-agent 支持 steering/follow-up queue。新 Session 支持 lanes 和线性化写入，但新 Harness lane runtime 未实现。[`agent/README`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/README.md)、[`agent/src/harness/agent-harness.ts`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/src/harness/agent-harness.ts) |

---

## 5. Provider / model abstraction 细评

### 优点

1. **Provider 是运行单元。** 它持有 model catalog、auth 和 stream behavior；wire API adapter 与 provider 可复用，结构清楚。
2. **覆盖面广。** 官方 README 列出 OpenAI、Azure OpenAI、Anthropic、Google/Vertex、Bedrock、OpenRouter、xAI、Mistral、Groq、DeepSeek、各类 OpenAI-compatible endpoint 等。
3. **可注入持久 credential store。** 默认 in-memory，应用可提供持久实现；OAuth refresh 在 `modify` 锁内，避免同一 credential 双重刷新。来源：[`ai/README § Credential Store`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/ai/README.md#credential-store)。
4. **请求级隔离能力。** `env`、headers、`transformHeaders`、`onPayload`、`onResponse`、timeout、retry、metadata、cache retention 可控。来源：[`ai/src/types.ts`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/ai/src/types.ts)。
5. **能力 metadata。** model 有 context window、max tokens、input modalities、reasoning、cost、compat flags；但这些是 catalog metadata，不是金融模型审批状态。

### 风险

1. provider 兼容层会做消息/工具/思维块转换；切换模型可能改变语义，不适合作为“相同输入必得相同决策”的保证。
2. 动态 catalog refresh 是 best-effort；若金融流程要求固定模型版本，必须禁用自动漂移、持久化实际 provider/model/API/response ID 和模型配置快照。
3. `samplingParams` 可透传任意 OpenAI-compatible 参数，灵活但扩大配置风险；应在业务层用 allowlist 与 schema 固定。
4. API key/OAuth 是 provider 认证，不等于终端用户的数据授权或多租户身份传播。

---

## 6. Tool loop、流式与并发

旧式 Agent loop 的可用路径是：

```text
prompt
  → transformContext / convertToLlm
  → provider stream
  → assistant message
  → validate tool args
  → beforeToolCall（可阻断）
  → execute tools（默认并行，可强制串行）
  → afterToolCall（可改结果）
  → toolResult
  → 下一次 provider call
```

来源：[`packages/agent/src/agent-loop.ts`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/src/agent-loop.ts)、[`packages/agent/src/types.ts`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/src/types.ts)。

金融建议：

- 所有有副作用的订单、调仓、通知、写回工具声明 `executionMode: "sequential"`；
- 在工具层实现 idempotency key、业务事务、状态机与重试判定，不依赖 LLM loop；
- `beforeToolCall` 只作为一道应用内防线，外层执行服务仍需独立鉴权；
- `toolcall_delta` 中是未完成的 partial JSON，绝不可据此提前执行；
- `toolcall_end` 后仍要做业务 schema、账户权限、限额、价格偏离和交易时段校验；
- stream 中不同 block 可能交错，审计采集应按 `contentIndex`/`toolCallId` 重组，以最终 `message_end` 为权威。

---

## 7. Context compaction 与 session persistence

### 7.1 coding-agent 当前可用实现

`coding-agent` 使用本地 JSONL tree：

- header 包含 session id、cwd、时间；
- message entry 保留 user/assistant/toolResult，以及 provider/model/usage/stop reason；
- model/thinking level changes、compaction、branch summary、custom entries也可记录；
- `/tree`、fork、clone 可保留分支。

这是很好的**调试轨迹**，但不是合规审计存储：

- 文件是本地明文，可被同一用户修改/删除；
- 无 hash chain、数字签名、WORM/不可变保留、法律保全、访问审计、tenant partition、KMS encryption；
- session 会含 prompt、thinking、工具参数/结果、base64 图像，天然可能承载 PII/持仓/交易数据；
- compaction 不删除旧历史；摘要又复制旧信息，不能视为数据擦除；
- 摘要有损且由模型生成，不可替代原始证据。

### 7.2 新 Session layer

`packages/agent/src/harness/session` 已提供更适合作为服务端基建的结构：

- immutable entries、lane pointers、records/facts、共享 sequence；
- JSONL append 序列化与 torn-tail 修复；
- SQLite backend 的 migration、查询、FTS 与 fenced writer lease；
- session conformance tests 覆盖 lanes、并发写入线性化、fork 等。

来源：

- [`agent/src/harness/session/session.ts`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/src/harness/session/session.ts)
- [`agent/src/harness/session/jsonl/storage.ts`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/src/harness/session/jsonl/storage.ts)
- [`session-backends/sqlite-node/src/sqlite/storage/writer-leases.ts`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/session-backends/sqlite-node/src/sqlite/storage/writer-leases.ts)

但 `AgentHarness` 尚不能驱动完整 durable run，因此若当前采用，需要自己把可用 Agent loop 与企业 session/event store 连接，不能等待 scaffold 自动提供恢复语义。

---

## 8. Extension、skills、prompts 与供应链风险

### 原生扩展面

`coding-agent` extensions 可以：

- 注册/替换工具；
- 注册 command、shortcut、flag、provider；
- 拦截 input/context/provider headers/request/response；
- 在 `tool_call` 阶段 block；
- 修改 `tool_result`；
- 自定义 compaction/branch summary；
- 用 TUI 或 RPC extension UI 请求人工 confirm/select/input。

来源：[`packages/coding-agent/docs/extensions.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/extensions.md)。

### 风险边界

官方明确说明：**扩展以用户完整系统权限执行任意代码。** Project trust 只阻止未批准项目自动加载本地动态资源，不隔离已加载扩展。Skills/prompts/context files 也可能构成 prompt injection 输入。

金融部署应：

- 禁止运行时从公共 npm/git 任意安装扩展；
- 只加载内部签名/固定 hash 的 extension bundle；
- 禁用项目级 `.pi` 动态资源，或以严格 allowlist 审批；
- 将扩展进程与业务执行服务隔离；
- 对 prompt/skill/version 建登记、评审、回滚和运行时版本留痕。

---

## 9. Permissions、sandbox 与安全

### 已有

- project trust：控制是否加载项目配置/扩展/skills；
- tool allowlist/exclude list；
- `beforeToolCall` / `tool_call` block；
- SDK 可只启用 read-only tools；
- 官方提供 Docker、Gondolin、OpenShell 的部署模式说明。

### 缺失

- 内建 OS sandbox；
- filesystem/network/process/secret 的 capability policy；
- 多租户 RBAC/ABAC；
- per-user/per-account/per-dataset authorization；
- credential broker / secret lease；
- prompt injection 防护与 taint tracking；
- DLP/PII detector/redaction；
- encryption-at-rest / tenant key / data residency controls；
- tool egress allowlist 与网络代理策略。

官方安全文档直接声明 project trust “is not a sandbox”，并承认 repo 文件、注释、文档、上下文和 build output 的 prompt injection 是预期本地 agent 风险。来源：[`packages/coding-agent/docs/security.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/security.md)。

**金融结论：必须把 pi 放进外部最小权限边界。** 推荐业务侧采用“模型编排进程无直接交易权限；工具调用发往独立 policy/enforcement service；执行服务做身份、账户、限额、审批与幂等校验”的架构。

---

## 10. MCP 与 subagents

### MCP

核心明确没有 MCP。可用 extension 注册 MCP bridge，但需要自行承担：

- server registry 与 trust；
- auth/token 生命周期；
- tool schema normalization；
- per-server egress 与权限；
- timeout/retry/circuit breaker；
- MCP output 的 prompt injection 与敏感数据治理；
- 审计和版本固定。

所以 MCP 是**可扩展实现**，不是原生生产能力。

### Subagents

核心也明确没有 subagents。可通过 SDK 启动多个 `AgentSession`、进程/tmux 或扩展编排。`packages/agent` 的新 lane/session 设计理论上可承载共享历史上的并行 subagents，但 `0.84.1` 的 `AgentHarness.createLane()`/`lane()` 等会抛未实现错误。

**当前建议：** 若必须多 Agent，业务编排层显式创建隔离 session，限制工具和上下文，使用消息总线/任务状态机汇总；不要依赖同一内存 Agent 自发递归 spawning。

---

## 11. Observability 与 evals

### Telemetry

`@earendil-works/pi-telemetry` 是显式传播的 vendor-neutral contract：

- spans、attributes、events、status；
- no-op 与 deterministic in-memory reference；
- typed schemas；
- adapter conformance；
- 可接 OTel/Sentry/log，但项目不带 exporter。

Agent schema 覆盖 `pi.ai.request`、provider/model/API、stream chunk/TTFC、usage/cost、HTTP status、error type，以及 harness run/turn/tool/hook/session writes 等。来源：[`agent/docs/telemetry-schema.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/docs/telemetry-schema.md)。

官方 telemetry 文档同时建议默认不要记录 prompts、completions、tool args/output、文件内容、provider payload、headers、credentials 和自由文本错误，除非 schema 与数据政策明确允许。来源：[`telemetry/README § Security and Portability`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/telemetry/README.md#security-and-portability)。

这意味着 telemetry 天生偏诊断，不是完整金融审计轨迹；需把“可观测性”和“监管留痕”分成两个系统。

### Evals

`packages/evals` 能：

- 用真实 `AgentSession` 运行 model-backed behavioral checks；
- 比较 prompts/tools/skills/models；
- 做重复实验与 judge scoring；
- 附带原生 session JSONL artifact；
- 输出 token/latency/cost delta。

来源：[`packages/evals/README.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/evals/README.md)。

缺少完整生产治理：模型/提示注册表、审批状态、数据集 lineage、版本签名、偏差/漂移监控、challenger/shadow、阈值 gate、回滚审批、供应商变更监控等。

---

## 12. Headless、SDK 与嵌入能力

这是 pi 最适合作为基础 Harness 的部分。

### SDK

`createAgentSession()` 可：

- 注入 model、tools、customTools、ResourceLoader、SessionManager、SettingsManager；
- 订阅流式事件；
- 控制 compaction、模型、thinking、steer/followUp；
- 使用 in-memory 或持久 session；
- 加载 extension/skill/prompt/context；
- 直接访问底层 `Agent` state。

来源：[`packages/coding-agent/docs/sdk.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/sdk.md)。

### RPC

`pi --mode rpc` 使用 stdin/stdout 严格 JSONL：

- command response 可带 `id` 关联；
- agent/tool/compaction/retry/session events 持续流出；
- 可 get state/messages/entries/tree/stats；
- 可 prompt/steer/follow-up/abort/compact/switch/fork；
- extension UI 支持 confirm/select/input/editor。

来源：[`packages/coding-agent/docs/rpc.md`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/rpc.md)。

局限：协议名义上叫 RPC，但不是网络服务、租户网关或鉴权协议；进程生命周期、资源配额、backpressure、HA、升级、租户隔离需宿主负责。

---

## 13. 错误恢复与并发细评

### 当前可靠能力

- stream error 不从流函数抛出，最终 `AssistantMessage` 保留 partial content、usage 和 `stopReason`；
- AbortSignal；
- transient provider/assistant errors 的 bounded retry + exponential backoff；
- quota/billing 等非 retryable error 快速失败；
- context overflow 可触发 compaction 后 retry；
- tool throw 转为 `isError: true` 的 tool result；
- 并行工具仍按 assistant source order 写入 toolResult transcript；
- 可用 `continue()` 从 user/toolResult 状态恢复一次逻辑调用。

来源：

- [`ai/README § Error Handling`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/ai/README.md#error-handling)
- [`ai/src/utils/retry.ts`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/ai/src/utils/retry.ts)
- [`agent/README`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/README.md)

### 不能依赖的能力

- 旧 Agent loop 没有 durable program counter，不保证进程崩溃后准确恢复 tool batch；
- 对外部副作用不提供 exactly-once；
- coding-agent 本地 JSONL 不是分布式事务；
- 新 Harness 的 `replay: safe|never`、effect sandwich、suspended operations 是设计方向和部分类型/session 结构，运行执行层未完成；
- 官方 harness 文档也明确 exactly-once external effects、provider stream resume、multiple writers、replication 不在目标内。来源：[`agent/docs/harness.md § Non-goals`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/docs/harness.md#06-non-goals)。

---

## 14. 金融生产要求专项评估

| 要求 | 现状 | 结论 / 必补控制 |
|---|---|---|
| 确定性 | 可设 temperature、max tokens、provider sampling params；strict tool schema 可降低格式漂移。没有跨 provider 的通用 deterministic seed/重放保证，模型和远端服务仍可变化。 | **明显不足。** LLM 只做提议/解释；价格、收益、风险、限额和订单必须由版本化确定性代码计算。固定 provider/model/version/config，保存请求配置与原始响应。 |
| 审计轨迹 | session JSONL 保存丰富消息和工具轨迹；新 session layer 有 append-only entries/usage/sequence；telemetry 有 typed spans。 | **可扩展但不合规现成。** 另建 append-only/WORM 审计库、hash/signature、可信时间、操作者/租户/政策版本、审批与执行回执、访问审计。 |
| 数据权限 | provider credential resolution、project trust、tool allowlist。 | **明显缺失。** 无业务用户、账户、组合、数据集 RBAC/ABAC。每个 tool call 必须带 authenticated principal/tenant/purpose 并由外部 policy service 决策。 |
| PII/敏感数据 | telemetry 文档提醒不要采集敏感 payload；可通过 hooks/context transform 自定义。 | **明显缺失。** 无 DLP、redaction、classification、retention、encryption、residency。发送模型前做字段级策略和脱敏；session/trace 分级加密。 |
| 合规留痕 | session/export/telemetry 可作为素材。 | **明显缺失。** 无 WORM、legal hold、可证明删除、监管报表、政策解释、适当性/披露模板。 |
| 人工审批 | extension UI `confirm` + `tool_call` block；RPC 可承载 extension UI request/response。 | **可扩展。** 需外部 durable approval workflow，绑定 action hash、有效期、角色分离、四眼原则；不能只记录临时 UI yes/no。 |
| 数值精度 | tool schema 支持 JS `number`；无 Decimal/Money/Quantity 类型与舍入制度。 | **明显缺失。** 使用 decimal/bigint/专用金融库，显式币种、单位、as-of、rounding mode；LLM 不做最终算术。 |
| 行情时效 | 可自定义工具/MCP bridge/provider。 | **明显缺失。** 无 market data connector、exchange calendar、as-of/received-at、staleness SLA、source entitlement、corporate-action handling。 |
| 模型风险治理 | provider/model metadata、eval harness、usage/cost、model switch history。 | **基础可扩展。** 缺模型 inventory/owner/intended use/validation/approval、数据 lineage、漂移、champion-challenger、变更 gate、回滚和供应商公告监控。 |
| 交易安全 | 可阻断工具、强制 sequential、abort。 | **明显不足。** 下单服务必须独立实现限额、价格保护、重复单检测、market-hours、pre/post-trade controls、kill switch、回报对账。 |
| 可用性/恢复 | retry/abort/compaction，SQLite writer lease 与 durable Harness 设计。 | **部分。** 当前完整 durable Harness 不可用；需宿主实现 job state、outbox/idempotency、HA、dead-letter、恢复演练。 |

### 14.1 关于“确定性”的严格结论

`StreamOptions` 有 `temperature` 与 provider-specific `samplingParams`，部分 Mistral wire options可透传 `random_seed`，但 pi 没有提供跨所有 provider/model 的统一 deterministic execution contract。来源：[`packages/ai/src/types.ts`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/ai/src/types.ts)、[`packages/ai/src/api/mistral-conversations.ts`](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/ai/src/api/mistral-conversations.ts)。

因此：

- `temperature: 0` 也不能被表述为确定性保证；
- retry 可能得到不同内容；
- cross-provider handoff 会转换 thinking；
- compaction 会引入新的模型摘要；
- 动态 model catalog、别名和 provider 后端版本都可能漂移。

金融“可重复”应定义为：相同的已版本化输入、数据快照、确定性工具代码、政策版本和模型配置可重建决策证据；不是要求 LLM 文本逐 token 相同。

---

## 15. 建议采用方式

### 15.1 适合

- 研究助理、文档问答、证据整理、公司/行业研究草稿；
- 有人工复核的投研 workflow；
- 内部受控环境的多模型评估；
- 作为模型/provider adapter 和流式交互 SDK；
- 低风险、只读工具链。

### 15.2 不应直接承担

- 直接自主下单或资金移动；
- 客户级适当性/投顾建议的唯一决策引擎；
- 合规记录的唯一存储；
- 多租户数据权限边界；
- 未隔离环境中的任意 extension/MCP/tool execution；
- 依赖新 `AgentHarness` scaffold 的 crash-resumable production workflow。

### 15.3 推荐目标架构

```text
API / UI
  │ authenticated principal + tenant + purpose
  ▼
Workflow Orchestrator（durable job / state machine）
  ├─ Policy & Approval Service（RBAC/ABAC、四眼、action hash）
  ├─ Audit Ledger（WORM、hash、可信时间、retention）
  ├─ Data Gateway（entitlement、PII/DLP、as-of/staleness）
  ├─ Deterministic Finance Engine（Decimal、risk、limits）
  └─ pi integration
       ├─ pi-ai：provider/model/stream
       ├─ Agent 或 coding-agent SDK：对话/tool loop
       └─ 只注册受控业务 tools
             ▼
        Sandboxed Tool Workers / Execution Services
```

### 15.4 分阶段决策

**Phase 0：2–3 周技术 spike**

1. 锁 `0.84.1` 精确版本，不使用动态别名。
2. 只用 `pi-ai` + `Agent` 或 `createAgentSession()`，不用未完成 `AgentHarness`。
3. 实现 read-only market-data / document retrieval / decimal calculator 三类工具。
4. 实现外部审计 event envelope：run/turn/tool/request/response/action hash。
5. 用 `packages/evals` 建 30–50 条金融基准：计算正确性、引用、时效拒答、权限拒绝、prompt injection。

**Phase 1：受控内部试点**

1. 容器/微 VM 隔离，默认 deny network/filesystem。
2. 独立 data gateway 做 entitlement、PII、residency 与时效。
3. 所有副作用工具 sequential + idempotency key。
4. 审批服务独立于 extension UI。
5. 记录 provider/model/API、参数、prompt/skill/tool schema version、数据 as-of、政策结果、人工审批。

**Phase 2：生产门槛**

- chaos/recovery、provider failover、duplicate effect、stale market data、partial stream、compaction drift 测试；
- model/prompt/tool changes 进入评估与审批 gate；
- WORM audit、KMS、retention/legal hold、访问审计；
- threat model、penetration test、供应链/SBOM；
- 等新 `AgentHarness` 关键 API 真正实现并通过恢复测试后，再评估是否替换自建 durable orchestrator。

---

## 16. 最终评分

| 维度 | 评分（5 分） | 说明 |
|---|---:|---|
| LLM provider abstraction | 4.5 | 覆盖广、类型化、可扩展、流式/认证/重试完整 |
| 可用 Agent loop | 4.0 | 工具循环、钩子、事件与并发成熟 |
| SDK / headless / embed | 4.5 | SDK + JSON/RPC + ResourceLoader 很强 |
| Session / compaction | 3.5 | coding JSONL 可用；有损摘要；企业存储需外置 |
| Durable recovery | 1.5 | 新设计优秀但核心 `AgentHarness` 仍是 scaffold |
| Extension ecosystem | 4.0 | 能力强，但扩展即任意代码，供应链风险高 |
| Security / permissions | 1.5 | project trust 不等于 sandbox；业务授权缺失 |
| Observability / eval | 3.0 | 良好基础 contract 和 eval harness，无完整治理平台 |
| 金融数值/行情能力 | 1.0 | 需完全由业务工具与数据层补齐 |
| 合规/PII/审批/模型治理 | 1.0 | 仅有扩展点，没有现成生产控制 |

**总体建议：**

- **作为金融研究 Agent 的模型与交互 Harness：推荐进入受控 spike。**
- **作为全栈金融生产 Agent 平台：不建议直接采用。**
- 最合理的定位是：把 `pi-ai` 和已完成的 `Agent`/`coding-agent` SDK 当作上层智能交互组件；把身份、数据、数值、政策、审批、审计、隔离、恢复和执行全部放在独立的金融控制平面。

---

## 17. 关键一手来源索引

### 仓库、许可、发布

- [官方仓库](https://github.com/earendil-works/pi)
- [根 README](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/README.md)
- [MIT LICENSE](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/LICENSE)
- [Releases](https://github.com/earendil-works/pi/releases)
- [`v0.84.1`](https://github.com/earendil-works/pi/releases/tag/v0.84.1)

### `packages/ai`

- [README](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/ai/README.md)
- [package metadata](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/ai/package.json)
- [types](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/ai/src/types.ts)
- [retry](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/ai/src/utils/retry.ts)
- [CHANGELOG](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/ai/CHANGELOG.md)

### `packages/agent`

- [README](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/README.md)
- [agent loop](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/src/agent-loop.ts)
- [new AgentHarness scaffold](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/src/harness/agent-harness.ts)
- [Harness target design](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/docs/harness.md)
- [Session implementation](https://github.com/earendil-works/pi/tree/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/src/harness/session)
- [Telemetry schema](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/docs/telemetry-schema.md)
- [CHANGELOG](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/agent/CHANGELOG.md)

### `packages/coding-agent`

- [README](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/README.md)
- [SDK](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/sdk.md)
- [RPC](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/rpc.md)
- [Extensions](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/extensions.md)
- [Skills](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/skills.md)
- [Session format](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/session-format.md)
- [Compaction](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/compaction.md)
- [Security](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/security.md)
- [Containerization](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/docs/containerization.md)
- [CHANGELOG](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/coding-agent/CHANGELOG.md)

### 相关官方包

- [Telemetry README](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/telemetry/README.md)
- [Evals README](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/evals/README.md)
- [SQLite session backend README](https://github.com/earendil-works/pi/blob/534bcbffb7e1e7551d9ee3572dfeb278e203e493/packages/session-backends/sqlite-node/README.md)
