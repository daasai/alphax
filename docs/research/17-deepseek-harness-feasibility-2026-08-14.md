# DeepSeek Harness 作为 Alphax 金融 Agent Harness 基础的可行性研究

> 核验日期：2026-08-14
> 上游仓库：<https://github.com/deepseek-ai/deepseek-harness>
> 固定核验提交：[`47f943859bef60e4160492346772ded9b24f765a`](https://github.com/deepseek-ai/deepseek-harness/tree/47f943859bef60e4160492346772ded9b24f765a)
> 提交时间：2026-08-13 19:38:46 +08:00
> 研究范围：固定提交的 README、架构文档、源码、测试、工作流、包元数据，以及 GitHub Actions、npm、PyPI 官方元数据。未使用二手文章。

## 1. 执行摘要

### 1.1 结论

**有条件采用，且只能作为“通用 Agent 运行时/编排层”，不能作为“金融可信执行内核”。**

DeepSeek Harness（下称 DSH）的强项是真实存在于源码中的模块化 Agent 基础设施：可替换的 agent loop、provider/model adapter、严格的 tool pipeline、流式事件、append-only session log、上下文压缩、JSONL/SQLite 持久化、恢复、子代理、MCP tool bridge、skills、hooks bridge、审批、跨平台进程沙箱、Web/headless/SDK/ACP、OTel telemetry 和有序并发工具调度。这些能力适合作为 Alphax 的会话运行时和研究编排外壳。

但 DSH **没有金融语义和金融控制平面**：没有 Decimal/定点金额合同、数据时效 SLA、point-in-time 数据语义、事实—来源—声明的强引用完整性、引用覆盖验证、模型/提示/数据版本治理、金融 golden set/eval gate、四眼审批、RBAC/租户隔离、PII 分类与内置 DLP、不可篡改审计或副作用幂等账本。通用 JSON 数据面还明确拒绝 `bigint`，JavaScript `number` 不能作为金额与份额的生产级精确表示。[`packages/workflow/workflow-worker-thread/src/realm.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/workflow/workflow-worker-thread/src/realm.ts)

因此建议：

1. **保留** Alphax 的 `QueryPlanner` 合同、`MarketData`、确定性计算、`Fact` / `SourceRef` / `ResultBlock`、grounding verifier 和结果状态语义；
2. **以 DSH 承载** 会话、turn/step、模型路由、tool 调度、上下文、持久化、子代理和运行时观测；
3. **新增金融控制插件层**，把 Alphax 现有边界暴露成少量 typed tools，并在 `agent/pre-step`、`tools/pre-execute`、`tools/post-execute`、`agent/turn-stopping`、`session-telemetry/record` 上实施金融政策；
4. 第一阶段只做**只读研究 PoC**，禁用 shell、通用文件写入、任意 MCP 和任意 HTTP；未通过数值、证据、时效、许可验证的回答不能成为最终结果；
5. 在 DSH API 稳定、固定提交 CI 全绿、完成供应链与沙箱复核之前，不直接进入生产。

### 1.2 建议评分

| 维度 | 结论 | 说明 |
|---|---|---|
| 通用 Agent runtime | 强 | 关键抽象和实现均存在，测试面广 |
| 模块化与可替换性 | 强 | Cordis plugin tree、service seam、typed events |
| 会话持久化与恢复 | 较强 | append-only log + JSONL/SQLite + crash-tail recovery |
| 工具与并发 | 强 | schema、guard、timeout、ordered bounded concurrency |
| headless/embed | 较强 | TS/Python JSON-RPC SDK、ACP、Web；协议仍 pre-release |
| 安全基础 | 中等 | fail-closed approval、文件/进程沙箱；不是完整业务授权系统 |
| 金融确定性与证据 | 弱 | 必须复用 Alphax 并新增金融控制层 |
| PII/DLP/合规审计 | 弱 | 只有 redaction 扩展点，无默认规则、WORM、RBAC |
| 成熟度 | 低到中 | `developer preview`、RC、破坏性变更承诺、固定提交 CI 非绿 |
| 生产直接采用 | 不建议 | 适合受控 PoC，不适合无改造替换 Alphax |

## 2. 研究方法与判定口径

### 2.1 状态定义

- **原生具备**：固定提交中有接口、实现和/或针对性测试，可直接组合使用。
- **可扩展**：存在稳定 seam/event/plugin 点，但目标能力需 Alphax 自行实现。
- **明显缺失**：仓库中无对应产品合同或实现，不能靠配置获得。
- **文档宣称但源码未完成**：文档明确列为 limitation、deferred work 或 TODO，或固定提交的发布/CI 证据不闭合。

### 2.2 证据限制

- 所有上游源码链接固定到 commit，避免 `master` 漂移。
- 活跃度使用 Git 完整历史和 GitHub 官方元数据；发布使用 npm/PyPI 官方注册表。
- 未把 README 的能力声明单独当作完成证据；尽量交叉核对接口、provider、测试或工作流。
- 本研究未执行全仓安装与测试。固定提交的 GitHub Actions 是更接近上游发布环境的官方运行证据；其状态并非全绿，详见第 3 节。

## 3. 项目基本面：许可证、活跃度、成熟度、运行环境

### 3.1 许可证

**状态：原生具备。**

- 根项目与 CLI 均声明 MIT；许可证正文允许使用、复制、修改、合并、发布、分发、再许可和销售，但无担保、责任受限。[`LICENSE`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/LICENSE)；[`package.json`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/package.json)；[`apps/cli/package.json`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/apps/cli/package.json)
- 仓库提供第三方依赖许可证清单，适合继续纳入 Alphax 的 SBOM/notice 流程，但 MIT 不替代模型、行情、公告正文等数据许可审查。[`THIRD_PARTY_NOTICES.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/THIRD_PARTY_NOTICES.md)

### 3.2 活跃度

**状态：活跃，但公开成熟期极短。**

- 完整 Git 历史的首个提交为 2026-06-10，固定提交前约两个月；历史包含 12,293 个提交、约 37 个 distinct author names。提交频率极高，说明投入强，也意味着接口快速漂移。
- GitHub 官方仓库元数据在核验日显示仓库创建于 2026-08-12，说明公开时间只有约两天；不能用内部历史长度替代公开用户验证时间。[GitHub repository API](https://api.github.com/repos/deepseek-ai/deepseek-harness)
- 固定提交是合并 PR `#2519` 的 merge commit；可通过官方 commit 页面追踪。[commit](https://github.com/deepseek-ai/deepseek-harness/commit/47f943859bef60e4160492346772ded9b24f765a)

### 3.3 版本与成熟度

**状态：明确为 pre-release，不满足生产稳定性假设。**

- README 明示 `Developer preview`、快速迭代且会发生 compatibility-breaking changes。[`README.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/README.md#developer-preview)
- 固定提交源码版本是 `0.1.0-rc.5`，但同日 npm 与 PyPI 已发布 `0.1.0-rc.6`，说明源码核验点与最新制品存在一个 RC 差异。[npm `@deepseek-ai/dsh` metadata](https://registry.npmjs.org/@deepseek-ai%2Fdsh/latest)；[PyPI `deepseek-harness-sdk` metadata](https://pypi.org/pypi/deepseek-harness-sdk/json)
- 固定提交不属于任何 Git tag，根目录没有 CHANGELOG；GitHub Releases 也不是该项目当前的版本事实来源。版本演进主要体现为包发布和高频提交，升级审计成本较高。[repository tree](https://github.com/deepseek-ai/deepseek-harness/tree/47f943859bef60e4160492346772ded9b24f765a)

### 3.4 CI 与发布证据

**状态：测试工程丰富，但固定提交不是全绿基线。**

- 根脚本包含 build、typecheck、lint、unit、coverage、E2E、snapshot、Web、stress、package invariant、license、文档和跨平台 gates；测试使用 Vitest，属性测试依赖 fast-check。[`package.json`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/package.json)
- CI 覆盖 Node 24、coverage、消费者/制品、Node 兼容、Python SDK/runtime、Windows 与沙箱矩阵；但三个 hosted serial reference jobs 在固定提交中明确 TODO 为“release 前重新启用”。[` .github/workflows/ci.yml`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/.github/workflows/ci.yml)
- 固定提交的 Sandbox workflow 在 bwrap、Landlock x64/ARM、macOS Seatbelt 上成功。[Sandbox run](https://github.com/deepseek-ai/deepseek-harness/actions/runs/31701562202)
- 固定提交的主 CI workflow 因 workflow-file issue 失败，未形成完整质量结论。[CI run](https://github.com/deepseek-ai/deepseek-harness/actions/runs/31701568000)
- 真实 DeepSeek API E2E 失败的直接原因是 `DEEPSEEK_API_KEY_EXTERNAL` 未配置；这不是产品断言失败，但意味着该提交没有真实模型 green evidence。[E2E run](https://github.com/deepseek-ai/deepseek-harness/actions/runs/31701562200)
- npm/PyPI RC6 制品已发布，说明打包链能工作；但不能反推固定 rc5 提交全套测试通过。[Release (dsh) run](https://github.com/deepseek-ai/deepseek-harness/actions/runs/31701562303)

### 3.5 语言与运行环境

**状态：原生具备。**

- 主体是 TypeScript ESM monorepo，pnpm 11.7，Node `^22.19.0 || >=24.0.0`；包含 React Web、少量原生沙箱组件和 Python SDK。[`package.json`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/package.json)
- Python SDK 要求 Python >=3.10，经 stdio JSON-RPC 驱动打包 runtime；固定源码 pyproject 使用开发占位版本，发布流程替换为 RC 版本。[`python/sdk/pyproject.toml`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/python/sdk/pyproject.toml)；[PyPI metadata](https://pypi.org/pypi/deepseek-harness-sdk/json)

## 4. 架构与运行时逐项核验

### 4.1 模块架构

**状态：原生具备，核心优势。**

Cordis context 将 service、typed event、waterfall 和可逆 effect 组合成 plugin tree。model adapter、tool registry、session log、agent loop 都是插件；profile/bundle/patch 负责部署组合，`dsh-base` 提供基础层，`web` 与 `headless` 是模板。[`docs/architecture.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/architecture.md)

价值：

- Alphax 可把金融工具、政策、审计、verifier 做成独立插件，而不 fork loop；
- agent scope 支持按会话/agent 配置不同能力；
- HMR/effect 卸载语义利于开发，但生产应禁用未经审核的动态插件变更；
- “everything is a plugin”增加组合错误风险，需要 Alpha 自己冻结批准的 profile、依赖图和配置 hash。

### 4.2 Agent loop

**状态：原生具备。**

默认 `ReactLoopAgent` 实现 turn/step 状态机：claim inbox → prompt/tool assembly → `agent/pre-step` → LLM stream → assistant events → tool pipeline → next step/turn end。所有关键可重放事实落入 session event；live policy 用 waterfall/serial event 拦截。[`packages/core/agent-loop/src/agent.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/core/agent-loop/src/agent.ts)；[`docs/architecture.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/architecture.md#turn-flow)

`Agent` 支持 `send/followup/steer/inject/cancel/whenIdle/runMaintenance`，适合多轮研究和外部调度；取消、队列竞争、scope disposal 有大量针对性测试。[`docs/subsystems/core.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/subsystems/core.md)；[`packages/core/agent-loop/tests/cancel.spec.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/core/agent-loop/tests/cancel.spec.ts)

限制：它保证运行时事件顺序，不保证 LLM 推理确定性或金融结果正确性。

### 4.3 Provider/model 抽象

**状态：原生具备。**

`LlmAdapter` 抽象 provider metadata、model discovery/resolution、retry policy 和 streaming；注册与 route replacement 是原子操作，prepared call 将 capability resolution 与一次 dispatch 绑定，避免 HMR 时 adapter 混配。[`packages/llm/llm/src/index.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/llm/llm/src/index.ts)

内置：

- 直接 DeepSeek adapter，支持 per-request credential/endpoint snapshot、reasoning effort、context window、idle timeout 和 retry policy。[`packages/llm/llm-deepseek/src/index.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/llm/llm-deepseek/src/index.ts)
- `llm-pi-ai` 提供 Anthropic、OpenAI、Bedrock、Vertex、Azure、Codex 及自定义兼容路由的目录/适配层。[`docs/user/guide/providers.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/user/guide/providers.md)

金融要求仍需扩展：记录 provider/model snapshot 不等于 model approval inventory、模型卡、验证周期、fallback 白名单和变更审批。

### 4.4 Tool schema、执行和并发

**状态：原生具备。**

`ToolDefinition` 同时定义输入 schema、输出、`execute`、timeout、并发安全判定、finalize 和 UI presentation；工具执行经过 `tools/pre-execute → execute → post-execute`，支持 guard、deny/ask、结构化失败和额外上下文。[`docs/subsystems/tools.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/subsystems/tools.md)

同一步中的工具调用由有界 rolling pool 调度：明确标记 concurrency-safe 的调用可以并行，exclusive 调用形成 barrier；dispatch 可重叠，但结果按模型调用顺序提交；取消时为未启动调用写入 synthetic result，保持 replay 合法。[`packages/core/agent-loop/src/tool-calls.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/core/agent-loop/src/tool-calls.ts)；[`packages/core/agent-loop/tests/tool-calls.spec.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/core/agent-loop/tests/tool-calls.spec.ts)

对 Alpha 的约束：行情读取可声明并发安全；组合计算、缓存刷新和未来交易副作用默认 exclusive。DSH 没有跨进程分布式锁、幂等 key 或事务 outbox。

### 4.5 Streaming

**状态：原生具备。**

标准块包括 text、reasoning、image、tool-call、tool-result；原始 stream protocol 包含 block start/delta/end、usage、finish，`BlockAssembler` 负责重组，adapter failure 被规范化为 terminal finish chunk。[`docs/subsystems/llm-streaming.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/subsystems/llm-streaming.md)；[`packages/llm/llm/src/index.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/llm/llm/src/index.ts)

对金融 UI：流式 narrative 只能是“草稿展示”，最终 `ResultBlock` 必须等待 deterministic execution 与 verifier commit；不能让未验证 token 成为可引用的最终答案。

### 4.6 Session、context 与 compaction

**状态：原生具备；金融证据保真需扩展。**

append-only `SessionEvent` 是模型历史、UI、fork、resume、telemetry 和 persistence 的单一事实源；`deriveMessages()` 从日志投影模型上下文，并有“model-visible means logged” invariant。[`docs/subsystems/session.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/subsystems/session.md)；[`docs/architecture.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/architecture.md#session-log)

Basic compaction：

- 按 token pressure 或 context overflow 触发；
- 可先 prune tool result，再调用 LLM 总结选定区域；
- compaction 结果以 durable events 表达，并保留引用的 source event seq；
- overflow recovery 有重试上限。[`packages/compaction/compaction-basic/src/index.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/compaction/compaction-basic/src/index.ts)；[`docs/subsystems/compaction.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/subsystems/compaction.md)

金融风险：LLM summary 不能成为 Fact、SourceRef、计算参数或审批证据的唯一存储。Alpha 应将金融 ledger 作为不可压缩的 typed events/外部记录，只允许压缩 narrative 与冗长工具展示。

### 4.7 Durable recovery

**状态：原生具备，单机持久化较强；企业级耐久性缺失。**

- `SessionPersistence` 定义 create/append/prepare/load/inspect/readFrom/list/fork 相关持久化 seam，并在 `session/flush` 做 checkpoint。[`docs/subsystems/persistence.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/subsystems/persistence.md)
- JSONL 后端为每 session append-only 文件，默认 checksummed Zstandard frames，支持 chunk packing、revision identity 和 torn-tail recovery。[`packages/session/session-persistence-jsonl/src/index.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/session/session-persistence-jsonl/src/index.ts)
- SQLite 后端支持 WAL/rollback journal、seek-capable suffix read、owner-only 新文件权限和 crash-tail cleanup。[`packages/session/session-persistence-sqlite/src/index.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/session/session-persistence-sqlite/src/index.ts)

缺失：

- 多节点一致性、HA、跨区域复制、备份恢复目标；
- 加密-at-rest、KMS、记录级租户隔离；
- WORM、签名/hash-chain、防管理员篡改；
- 业务副作用 exactly-once、outbox/saga。

### 4.8 Subagent / multi-agent

**状态：原生具备。**

`SubagentProvider` 支持 one-shot 与 continuable child、followup、interrupt、report delivery、parent/child metadata 和 delegation depth。实现覆盖 in-process spawn/fork、ACP、Codex、Claude Code 和 DSH SDK 等后端。[`docs/subsystems/subagent.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/subsystems/subagent.md)；[`packages/subagent/`](https://github.com/deepseek-ai/deepseek-harness/tree/47f943859bef60e4160492346772ded9b24f765a/packages/subagent)

金融建议：PoC 不启用自治 subagent 写操作；只允许 coordinator 创建预定义的只读 specialist，限制 delegation depth、tool allowlist、token/时间预算，所有事实回到同一 Evidence Ledger 验证。

### 4.9 MCP

**状态：工具桥原生具备；完整 MCP 文档宣称但源码明确未完成。**

MCP client 支持 stdio 与 Streamable HTTP、tool discovery/re-sync、稳定 server-qualified 名称、timeout/abort、指数退避和 outage budget；输出 schema 在支持的 JSON Schema 子集内验证。[`packages/mcp/mcp-client/README.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/mcp/mcp-client/README.md)；[`packages/mcp/mcp-client/src/connection.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/mcp/mcp-client/src/connection.ts)

明确限制：

- 只桥接 Tools，不支持 MCP Resources/Prompts；
- startup/discovery timeout 未暴露；
- Streamable HTTP 断网主要按调用失败，不完全走 supervisor respawn；
- 非文本 block 在模型上下文中降级为 placeholder；
- 超出支持子集的 MCP output schema 不验证。[`packages/mcp/mcp-client/README.md#known-limitations-and-deferred-work`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/mcp/mcp-client/README.md#known-limitations-and-deferred-work)

金融结论：不能直接信任任意 MCP server。必须有 server allowlist、制品 pin、schema pin、出站网络策略、credential scope、数据许可和结果再验证。

### 4.10 Skills、extensions、hooks

**状态：Skills/typed extension 原生具备；外部 hooks bridge 部分完成。**

- Skills 有 layered registry、filesystem discovery、source、invocation policy、catalog snapshot 和运行时注册接口。[`docs/subsystems/skills.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/subsystems/skills.md)
- 原生扩展首选 Cordis typed interception；仓库还提供 Claude Code/Codex shell hook compatibility bridge。[`packages/hooks/README.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/hooks/README.md)
- Claude Code bridge 仅支持当前 30 个事件中的 7 个；`SessionStart` 可能错过首请求，`updatedInput` 不生效，`continue:false` 不停止运行，Stop 无连续阻断上限，且只运行 command handler。[`packages/hooks/hooks-claude-code/README.md#known-limitations-and-deferred-work`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/hooks/hooks-claude-code/README.md#known-limitations-and-deferred-work)

Alpha 应写原生 typed policy plugins，不应把关键合规控制放在兼容 hooks 上。

### 4.11 Permissions 与 sandbox

**状态：原生具备基础控制；业务授权明显缺失。**

- `ApprovalService` 的 `ask` 无 answerer 时返回 `unavailable`，`never` 确定性拒绝；每次 ask/decision 形成 durable audit pair，grant 只适用于该次请求。[`packages/interaction/user-approval/src/index.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/interaction/user-approval/src/index.ts)
- `SandboxMode` 为 `read-only / workspace-write / danger-full-access`，默认 policy 是 `read-only`，会话 override 和 cwd 进入可重放 policy snapshot。[`packages/sandbox/sandbox-policy/src/index.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/sandbox/sandbox-policy/src/index.ts)
- permission preset 把 sandbox mode 与 approval policy 打包，并拒绝挂在不受约束 shell executor 上。[`packages/interaction/permission-presets/src/index.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/interaction/permission-presets/src/index.ts)

重要边界：

- approval 只有 `allowed-once/rejected/cancelled/unavailable`，没有角色、金额阈值、双人复核、职责分离、审批有效期；
- sandbox 主要是文件/进程副作用控制，不是数据库/API/交易业务授权；
- HTTP fetch 源码明确写明未实现 private-network/SSRF protection，不能在可访问敏感内网的部署中直接启用。[`packages/web/web-fetch-http/src/provider.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/web/web-fetch-http/src/provider.ts)

### 4.12 Headless、SDK、RPC、embed

**状态：原生具备；协议仍不稳定。**

- profile 有 `web` 和无服务器的 `headless` 模板。[`docs/architecture.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/architecture.md#profiles-and-bundles)
- TS SDK client 与 server 通过 newline-delimited JSON-RPC 2.0 over stdio；Python SDK 管理 runtime subprocess 并提供 `run/start_session`。[`packages/sdk/README.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/sdk/README.md)；[`python/sdk/src/deepseek_harness/harness.py`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/python/sdk/src/deepseek_harness/harness.py)
- SDK protocol 没有版本协商、cancel、session-close；server→client approval request 尚未使用。[`packages/sdk/protocol/README.md#known-limitations-and-deferred-work`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/sdk/protocol/README.md#known-limitations-and-deferred-work)
- ACP server 支持多 session、prompt、cancel 和一次性 permission；但只能 fresh session，不支持 load/list/resume/delete/fork，且只返回 committed answers、无 live tool/reasoning/progress。[`packages/acp/acp/README.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/acp/acp/README.md)
- Web API 有 typed unary Typert RPC 与既有 connection carrier，但 stream/pagination/incremental data 另走协议；不等于稳定的公共服务 API。[`docs/api-gateway.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/api-gateway.md)

PoC 首选同 Node 进程原生插件或单独 runtime + SDK stdio；生产服务化前应自建稳定的 Alpha-facing API，不直接把 pre-release SDK wire 暴露给产品客户端。

### 4.13 Telemetry 与 evals

**状态：Telemetry 原生具备；金融 evals 明显缺失。**

- session telemetry 区分 ledger/ops，记录 session/event/seq、severity 和完整 event body；backend 要求 non-blocking enqueue、shutdown drain。[`packages/session/session-telemetry/src/index.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/session/session-telemetry/src/index.ts)
- OTel backend 支持 FULL、FEEDBACK_ONLY、DISABLED，默认 DISABLED；使用 OTLP/HTTP logs 与 batch processor，并设置 shutdown deadline。[`packages/session/session-telemetry-otel/src/index.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/session/session-telemetry-otel/src/index.ts)
- `session-telemetry/record` 是 redaction waterfall，但源码明确说明**不附带任何规则**；无 listener 时完整记录原样导出，canonical session log 也不会被脱敏。[`packages/session/session-telemetry/src/index.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/session/session-telemetry/src/index.ts)
- 仓库有 deterministic mock/replay test infrastructure，但没有金融任务 golden set、citation coverage、numeric faithfulness、freshness、restricted-intent 等评测框架。[`packages/test-support/README.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/test-support/README.md)

### 4.14 错误恢复

**状态：原生具备通用机制。**

- LLM failure 统一为 provider-neutral code/status/retry-after/request-id；adapter 创建、选择、迭代错误转成 terminal `finish`，middleware/consumer 错误不被误吞。[`packages/llm/llm/src/index.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/llm/llm/src/index.ts)
- provider retry policy、MCP reconnect、compaction overflow retry、tool timeout/abort、agent cancel 与 crash-tail persistence 都有明确边界。
- 缺少金融 provider 的 circuit breaker、stale cache policy、跨 provider reconciliation、data-quality quarantine 和业务级 compensating action。

### 4.15 部署模式

**状态：原生具备多种单机/子进程模式；分布式生产模式缺失。**

可核验模式：

1. `npx @deepseek-ai/dsh web`：本地 Web Host/UI。[`README.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/README.md#run)
2. headless profile：一次性、无 server。
3. SDK runtime subprocess：TS/Python 通过 stdio JSON-RPC。
4. ACP automation server：供其他 agent/client 调用。
5. 自定义 Cordis profile/bundle：嵌入同一 Node 进程或定制应用。

未看到原生 Kubernetes controller、distributed queue、worker lease、remote session store、horizontal sharding、多租户 control plane。Alpha 生产化应把 DSH runtime 当有状态 worker，由 Alpha API/orchestrator 管理身份、租户、配额、任务租约和 durable business records。

## 5. 能力状态总表

| 检查项 | 判定 | 关键说明 |
|---|---|---|
| License | 原生具备 | MIT + third-party notices |
| 活跃度 | 原生具备但历史短 | 高频开发；公开验证窗口约两天 |
| 成熟度 | 不足 | developer preview、RC、破坏性变更、固定提交 CI 非绿 |
| 模块架构 | 原生具备 | Cordis plugin/service/event/effect |
| Agent loop | 原生具备 | durable turn/step + interception |
| Provider/model | 原生具备 | adapter、catalog、custom route、retry |
| Tool schema/execution | 原生具备 | schema、guard、timeout、presentation |
| Streaming | 原生具备 | raw deltas + committed message |
| Session/context | 原生具备 | append-only source of truth |
| Compaction | 原生具备 | pressure/overflow、prune、LLM summary |
| Durable recovery | 原生具备（单机） | JSONL/SQLite、torn-tail recovery |
| Subagent | 原生具备 | one-shot/continuable、多 backend |
| MCP | 部分原生 | Tools 完整度高；Resources/Prompts 缺失 |
| Skills | 原生具备 | registry、discovery、invocation policy |
| Hooks | 文档宣称但部分完成 | CC 仅 7/30 events，多字段/TODO |
| Approval | 原生具备基础 | fail-closed、one-shot、audit pair |
| Sandbox | 原生具备基础 | read-only/workspace/full，跨平台 matrix |
| Headless/SDK | 原生具备 | stdio JSON-RPC；协议无协商/cancel |
| Telemetry | 原生具备 | OTel + redaction seam；无默认 DLP |
| Evals | 明显缺失 | 无金融或产品质量 eval harness |
| 并发 | 原生具备 | bounded safe parallel + ordered commit |
| 分布式部署 | 明显缺失 | 无 HA/queue/lease/sharding control plane |

## 6. 金融生产要求专项

### 6.1 确定性

**DSH：可扩展，不原生保证。**

有利基础：

- 工具定义与模型历史顺序稳定；
- tool result 按模型调用顺序 commit；
- append-only log 可重放；
- mock server/replay 适合固定外部不确定性。

不足：

- LLM 输出本身非确定；
- compaction summary 由 LLM 生成；
- 没有 deterministic plan compiler、金融函数版本、数据 snapshot id；
- session replay 是“重建上下文”，不是“重算得到相同金融结果”。

Alpha 要求：LLM 只能选择经过 schema 验证的 `QueryPlan` 或调用 typed read tools；筛选、收益、分位、回撤、beta、Sharpe 等由版本化确定性函数计算；最终 narrative 必须由 facts 生成或验证。

### 6.2 证据引用

**DSH：通用 web citation shape 原生具备；金融证据合同缺失。**

Web search 归一化 `sources[]`，每项有 URL，title/snippet/publishedAt 可选；这适合通用检索，但没有 capture time、provider dataset、object coverage、access state、license、content hash 或 claim linkage。[`packages/web/web/src/types.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/web/web/src/types.ts)

Alphax 已有 `Fact.sourceIds`、`SourceRef`、`ResearchResult.claims[].factIds` 和 `verifyClaims`，这比 DSH 的通用消息/来源更接近金融合同，应保留：

- `alpha/packages/alphabase/src/domain/types.ts`
- `alpha/packages/alphax/lib/ai/grounding.ts`

新增：source content hash、capturedAt、publishedAt、effectiveAt、provider request id、license/access status、line/page locator、claim citation coverage gate。

### 6.3 精确数值

**DSH：明显缺失。**

工具和 session 的通用 wire 以 JSON value 为准；workflow realm 明确拒绝 `bigint`，`number` 只校验 finite。DSH 没有 Decimal、currency、scale、rounding mode、unit algebra 或 accounting convention。[`packages/workflow/workflow-worker-thread/src/realm.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/workflow/workflow-worker-thread/src/realm.ts)

Alpha 应在金融工具 schema 中使用：

- decimal string 或 `{ coefficient: string, scale: number }`，而非裸 JS number；
- 显式 currency/unit/adjustment/rounding；
- 计算版本、输入 dataset snapshot、公式 id；
- 到 ResultBlock/UI 边界才格式化。

现有 Alphax 也大量使用 `number`，PoC 前应把“展示可接受”与“账务/交易精度”分层，不能因 DSH 接入而忽略这一现存风险。

### 6.4 数据时效

**DSH：仅有字段基础，可扩展。**

Web source 的 `publishedAt` 可选，fetch result 无 capturedAt；没有 freshness SLA、market calendar、交易时段、复权版本、延迟行情标签或 stale rejection。[`packages/web/web/src/types.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/web/web/src/types.ts)

Alphax 已有 `AccessStatus`、Fact/Source `asOf`、block `stale/partial` 状态，应保留并扩充：

- `publishedAt / effectiveAt / observedAt / capturedAt / expiresAt`；
- provider SLA 与最大允许 age；
- 每个 ResultBlock 的 freshness，而非只给回答一个全局时间；
- point-in-time 查询强制 `dataCutoff`。

### 6.5 权限、只读研究与未来副作用

**DSH：文件/进程策略原生具备；业务权限需新增。**

只读 PoC：

- profile 只挂 Alpha typed read tools；
- sandbox 固定 `read-only`，approval policy 固定 `never`；
- 不挂 bash、persistent bash、terminal、filesystem write、generic workflow、任意 MCP；
- 网络 egress 仅允许 MarketData/公告/批准的模型 endpoint；
- `tools/pre-execute` 二次检查 capability label 与用户/租户 policy。

未来副作用必须新增 `ActionIntent → PolicyDecision → Approval → Execute → Reconcile` 边界。模型永远不能直接得到券商/订单工具；审批内容必须绑定规范化参数 hash、账户、金额、有效期、幂等 key，执行后进入不可变 action ledger。DSH 的 `allowed-once` 只能作为交互机制之一，不能充当交易授权模型。

### 6.6 PII/DLP

**DSH：只有扩展点，默认明显不足。**

- credential UI 为 write-only，客户端只收到 redacted descriptor，是良好基础。[`docs/user/guide/providers.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/user/guide/providers.md)
- telemetry redaction seam 没有内置规则；session canonical log 保存完整 payload。

Alpha 必须在进入 session、模型、tool、telemetry、持久化五个边界分别定义分类/脱敏，不应只在 telemetry 出口做 regex。需要 field-level policy、secret scanner、账户/身份证/手机号规则、tenant encryption key、retention/deletion、模型供应商 data-use policy 和拒绝原因审计。

### 6.7 人工审批

**DSH：基础原生，金融审批缺失。**

优点是 fail-closed、每问一次只授权一次、asked/decided 可追踪。缺少多角色、多级、四眼、额度、超时升级、审批者身份与签名。Alpha 应实现独立 Approval Service，DSH adapter 只负责发起/等待并把结果写回 session；权威审批记录在业务库。

### 6.8 审计

**DSH：运行审计原生，合规审计缺失。**

session log 能解释“模型看了什么、调用了什么、得到什么”，telemetry 能外送 ledger/ops。仍缺：

- immutable/WORM 与 hash-chain；
- actor、tenant、policy/model/prompt/tool/data版本全量快照；
- 展示结果与证据 bundle hash；
- 管理员读取审计与数据导出审计；
- 审计保留期、legal hold、可验证删除。

建议把 DSH session id 映射到 Alpha run id，关键 event 同步到独立 Audit Ledger；DSH SQLite/JSONL 不作为唯一合规记录。

### 6.9 模型风险治理

**DSH：明显缺失，需 Alpha 自建。**

至少新增：

- approved provider/model registry 与模型卡；
- prompt/system/tool schema 版本和 config hash；
- 变更审批、shadow/canary、fallback 条件；
- 中文金融 golden set；
- plan validity、numeric faithfulness、citation coverage、freshness、restricted intent、PII leakage gates；
- 每次运行记录模型、provider、reasoning setting、token、retry、compaction、policy version。

这些要求与 Alpha 产品 Spec 的 grounding/observability 方向一致，应以 Alpha spec 为权威：

- `alpha/docs/spec/A股版-Magnifi-Founder-Alpha-产品Spec-v1.0.md`

## 7. 与 Alphax 当前架构的整合建议

### 7.1 当前边界评价

当前 `QueryPlanner → ResearchEngine → MarketData → ResultBlock` 方向是正确的深模块边界：

- `QueryPlanner` 输出 Zod 可验证的 discriminated union，而不是任意 tool plan；
- `ResearchEngine` 执行确定性查询/计算，生成 Fact/Source/Block；
- `MarketData` 隐藏 provider；
- `ResultBlock` 约束 UI 和 grounding；
- `verifyClaims` 阻断 claim 中不存在于 facts 的数字。

来源：

- `alpha/packages/alphabase/src/domain/contracts.ts`
- `alpha/packages/alphabase/src/domain/types.ts`
- `alpha/packages/alphax/lib/engine/researchEngine.ts`
- `alpha/packages/alphax/lib/ai/grounding.ts`

DSH 不应取代这些领域边界。

### 7.2 保留 / 替换 / 新增

| Alphax 边界 | 决策 | 具体建议 |
|---|---|---|
| `QueryPlanner` | 保留并收紧 | 可让 DSH model turn 调用 planner tool；最终仍过 `queryPlanSchema` 和 restricted-intent policy |
| `ResearchEngine` | 保留 | 暴露成一个或少数 coarse-grained typed read tools，避免模型编排底层细粒度计算 |
| `MarketData` | 保留 | 不直接暴露给模型；ResearchEngine/financial tools 内部调用 |
| `Fact` / `SourceRef` | 保留并扩展 | 增加时间四元组、content hash、locator、license/access、dataset snapshot |
| `ResultBlock` | 保留 | 作为产品最终输出合同；不让 DSH assistant text 代替 |
| grounding verifier | 保留并升级 | 增加 claim citation coverage、单位/精度、freshness、interpretation label |
| 当前内存 RunStore | 替换 | 改 durable DB；关联 DSH session、policy/model/config/evidence/result hashes |
| 对话/turn/step/stream | 用 DSH 替换自研 | 复用 AgentLoop、Session、LLM、ToolRuntime |
| context/compaction | 用 DSH，但加保护 | Fact/Evidence/Audit 不压缩，仅 narrative 可压缩 |
| 子代理 | 后置启用 | 先单 agent；之后只读 specialist + 同一 verifier |

### 7.3 建议目标架构

```text
Alpha API / Auth / Tenant / Rate Limit
        |
        v
Alpha Run Coordinator --------------------> Audit Ledger / Eval Store
        |                                          ^
        v                                          |
DSH Agent Runtime (Session + Loop + LLM + Tools + Compaction)
        |
        +--> FinancialPolicyPlugin
        |      - pre-step intent gate
        |      - tool allow/deny/approval
        |      - final-answer gate
        |      - telemetry redaction
        |
        +--> plan_query(input, context) -> QueryPlan
        |
        +--> execute_research(plan, cutoff) -> ResearchResult draft
                    |
                    v
              ResearchEngine
                    |
                    v
                MarketData
                    |
                    v
          Fact + SourceRef + ResultBlock
                    |
                    v
       Financial Verifier / Evidence Ledger
                    |
             verified ResultBlock
```

关键原则：DSH session log 是**运行时事实源**；Evidence Ledger 是**金融事实源**；Audit Ledger 是**合规事实源**。三者用稳定 id/hash 关联，但不相互替代。

## 8. 建议 PoC

### 8.1 目标

验证 DSH 是否能在不破坏 Alphax 金融合同的前提下，承载：

1. 多轮澄清；
2. typed QueryPlan；
3. 只读 ResearchEngine 调用；
4. streaming progress；
5. session resume/crash recovery；
6. evidence/grounding final gate；
7. provider 故障和 context overflow；
8. 完整可审计 run bundle。

### 8.2 范围

只支持现有五类 `QueryPlan`：screen、metric、disclosure、portfolioReplay、clarify。不启用 shell、文件写、终端、通用 web fetch、任意 MCP、子代理和交易副作用。

### 8.3 最小实现

1. 固定 DSH commit 或内部镜像包；生成 SBOM 与 config lock。
2. 自定义 `alpha-readonly` profile，只装：
   - agent/session/loop/LLM；
   - SQLite persistence；
   - compaction；
   - `plan_query`、`execute_research` 两个 Alpha tools；
   - FinancialPolicy、FinalAnswerGate、TelemetryRedactor。
3. `execute_research` 返回 JSON-safe `ResearchResult`；金额字段逐步改 decimal string。
4. 把 `ResultBlock` 作为 concluding tool result；assistant 只解释已验证 blocks。
5. final gate 在 turn stopping 前检查：
   - schema valid；
   - 所有 claim 有 factIds；
   - 所有 fact sourceIds 存在；
   - 数值与单位可追溯；
   - source freshness/access 合格；
   - 无 restricted intent / PII leakage。
6. RunStore 持久化：DSH session id、plan、result hash、evidence bundle hash、model/prompt/tool/policy/data versions、timings/retries/status。

### 8.4 故障注入

必须覆盖：

- provider 429/5xx/timeout/stream truncation；
- MarketData timeout、stale、partial、单位错误；
- tool 重复调用和并发乱序；
- runtime 在 tool/call 后、tool/result 前崩溃；
- SQLite/JSONL torn tail；
- compaction 前后事实引用不丢失；
- prompt injection 要求启用 shell/MCP/忽略来源；
- unsupported numeric claim、伪造 sourceId、过期数据；
- approval 无 answerer 时 fail closed。

### 8.5 验收门

建议至少：

- 100% plan schema validity；
- 100% narrative numeric faithfulness；
- 100% material claim citation coverage；
- 100% stale/partial 正确降级，绝不伪装 complete；
- 0 次未批准工具或网络目标调用；
- crash replay 不重复外部副作用；
- PII/secret golden set 0 泄漏；
- 固定依赖、固定配置下全套 Alpha gates 与选定 DSH upstream gates 全绿；
- 运行结果可由 run id 导出完整 evidence/audit bundle。

## 9. 主要风险与缓解

| 风险 | 严重度 | 证据 | 缓解 |
|---|---|---|---|
| API/配置破坏性变更 | 高 | 官方 developer preview | 固定 commit、内部适配层、升级回归 |
| 固定提交 CI 非绿 | 高 | CI/E2E runs | 不以该 commit 进生产；重跑内部镜像 gates |
| 通用 JSON 数值不精确 | 高 | bigint rejected、JS number | decimal string/定点金融合同 |
| compaction 损失证据语义 | 高 | LLM summary | Evidence Ledger 不参与压缩 |
| telemetry/session 泄露 PII | 高 | redaction 无默认规则 | 五边界 DLP、加密、retention |
| approval 被误当业务授权 | 高 | one-shot generic outcome | 独立金融 Approval Service |
| SSRF/内网访问 | 高 | HTTP provider 明示未防护 | 不启用或置于 egress proxy/network sandbox |
| 任意 MCP 供应链风险 | 高 | 动态 tool discovery | allowlist、pin、schema snapshot、隔离 |
| 单机 persistence 非合规账本 | 中高 | 本地 JSONL/SQLite | 外部 Audit/Evidence DB、WORM/hash |
| SDK wire 变化/缺 cancel | 中 | protocol limitations | Alpha-facing stable adapter API |
| hooks 兼容性不完整 | 中 | 7/30、多个 TODO | 合规控制写原生 plugin |
| 子代理放大成本/权限 | 中 | 多 backend/depth | PoC 禁用；后续预算/深度/tool policy |

## 10. 最终决策建议

### Go

- 允许启动 2–4 周只读 PoC；
- DSH 定位为会话和 Agent runtime；
- 保留 Alphax 金融领域内核；
- 用自定义 profile 严格缩小工具和网络能力；
- 固定 commit/包与配置，建立内部升级 gate。

### No-Go

以下任一做法不建议：

- 直接用 DSH assistant text 取代 `ResearchResult/ResultBlock`；
- 让模型直接访问 MarketData 原始 provider、shell、数据库或券商 API；
- 把 DSH approval 当交易审批；
- 把 JSONL/SQLite session 当唯一合规审计；
- 在未实现 DLP 时启用 FULL telemetry；
- 在敏感内网启用当前通用 HTTP fetch；
- 在固定提交 CI 非绿、无 Alpha 金融 eval 的情况下直接生产发布。

### 一句话结论

**DSH 值得作为 Alphax 的“可替换 Agent 运行时底座”做受控 PoC；金融真实性、精度、证据、时效、权限和治理必须继续由 Alphax 的领域边界主导，并新增独立的 Financial Control Plane。**

## 11. 一手来源索引

### 上游总览与元数据

- [Repository](https://github.com/deepseek-ai/deepseek-harness)
- [Fixed commit](https://github.com/deepseek-ai/deepseek-harness/commit/47f943859bef60e4160492346772ded9b24f765a)
- [`README.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/README.md)
- [`LICENSE`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/LICENSE)
- [`package.json`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/package.json)
- [npm package metadata](https://registry.npmjs.org/@deepseek-ai%2Fdsh/latest)
- [PyPI package metadata](https://pypi.org/pypi/deepseek-harness-sdk/json)
- [GitHub repository API](https://api.github.com/repos/deepseek-ai/deepseek-harness)

### 架构与核心

- [`docs/architecture.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/architecture.md)
- [`docs/subsystems/core.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/subsystems/core.md)
- [`packages/core/agent-loop/src/agent.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/core/agent-loop/src/agent.ts)
- [`packages/core/agent-loop/src/tool-calls.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/core/agent-loop/src/tool-calls.ts)
- [`docs/subsystems/tools.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/subsystems/tools.md)
- [`docs/subsystems/llm-streaming.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/subsystems/llm-streaming.md)
- [`packages/llm/llm/src/index.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/llm/llm/src/index.ts)

### Session、持久化、压缩

- [`docs/subsystems/session.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/subsystems/session.md)
- [`docs/subsystems/persistence.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/subsystems/persistence.md)
- [`packages/session/session-persistence-jsonl/src/index.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/session/session-persistence-jsonl/src/index.ts)
- [`packages/session/session-persistence-sqlite/src/index.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/session/session-persistence-sqlite/src/index.ts)
- [`packages/compaction/compaction-basic/src/index.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/compaction/compaction-basic/src/index.ts)

### 扩展、安全、协议

- [`packages/mcp/mcp-client/README.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/mcp/mcp-client/README.md)
- [`docs/subsystems/subagent.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/subsystems/subagent.md)
- [`docs/subsystems/skills.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/docs/subsystems/skills.md)
- [`packages/hooks/hooks-claude-code/README.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/hooks/hooks-claude-code/README.md)
- [`packages/interaction/user-approval/src/index.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/interaction/user-approval/src/index.ts)
- [`packages/sandbox/sandbox-policy/src/index.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/sandbox/sandbox-policy/src/index.ts)
- [`packages/web/web-fetch-http/src/provider.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/web/web-fetch-http/src/provider.ts)
- [`packages/sdk/protocol/README.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/sdk/protocol/README.md)
- [`packages/acp/acp/README.md`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/acp/acp/README.md)
- [`packages/session/session-telemetry/src/index.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/session/session-telemetry/src/index.ts)
- [`packages/session/session-telemetry-otel/src/index.ts`](https://github.com/deepseek-ai/deepseek-harness/blob/47f943859bef60e4160492346772ded9b24f765a/packages/session/session-telemetry-otel/src/index.ts)

### 官方运行证据

- [Main CI run 31701568000](https://github.com/deepseek-ai/deepseek-harness/actions/runs/31701568000)
- [Sandbox run 31701562202](https://github.com/deepseek-ai/deepseek-harness/actions/runs/31701562202)
- [Real API E2E run 31701562200](https://github.com/deepseek-ai/deepseek-harness/actions/runs/31701562200)
- [Release run 31701562303](https://github.com/deepseek-ai/deepseek-harness/actions/runs/31701562303)
