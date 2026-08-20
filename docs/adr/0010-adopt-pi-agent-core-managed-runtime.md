# 0010. 采用 Pi Agent Core 作为 Alpha 托管 Agent Runtime 候选

日期: 2026-08-19
状态: Accepted

## 上下文（Context）

ADR 0006 选择 DeepSeek Harness（DSH）作为 AlphaX 托管 Agent Runtime，并把 Pi 限制为 Provider 或离线对照。该决策基于 2026-08-14 的固定版本评估：当时 Pi 的 durable Agent Harness 执行层尚未完成，而 DSH 已提供较完整的 Agent loop、Session、恢复、Subagent、Approval、Sandbox 和 Telemetry。

Feature 004 随后完成了独立 DSH rc.7 Dependency Spike：最小闭包、运行时 Attestation、协议、生命周期、安全隔离、自主工具路径、两次干净复现和一个真实 DeepSeek 问答闭环均通过。Spike 同时确认 DSH rc.7 仍是 Pre-release，最小闭包包含 25 个 DSH 包，SDK 没有 wire-level cancel 和协议版本协商，Alpha 需要 one-run-per-process、OS 沙箱、进程关闭取消和独立 RuntimeRelease 补偿。

2026-08-19 重新核验 Pi 官方主线和 npm `0.84.2` 制品后，原决策的关键事实已经变化：Pi Agent Core 已提供完整工具循环、并行或顺序执行、工具前后拦截、停止控制、取消、可等待事件屏障、Telemetry 和 SQLite Session backend；Pi Coding Agent SDK 已提供持久 Session、树形分支、Compaction、Skills、扩展和 JSON-RPC。

AlphaX 已自行建设并持有 Agent Control Plane、`RunEnvelope`、Financial Tool Gateway、Run Store、Evidence、Final Gate、评测和权威提交。AlphaBase 继续持有金融事实、来源与确定性计算。生产 Runtime 只需要可替换的 Agent Kernel，不需要再引入一套拥有重叠控制语义的通用 Agent 平台。

用户于 2026-08-19 明确批准将 Alpha 生产 Agent Runtime 候选由 DSH 改为 Pi Agent Core、停止 DSH 根依赖集成并启动独立 Pi Dependency Spike；该批准不包含 Pi 写入 Alpha 根 lockfile、合并或生产部署。

本 ADR 取代 [ADR 0006](./0006-alphax-agent-control-plane-dsh-runtime.md) 和 [ADR 0007](./0007-independent-alphax-dsh-companion.md)。ADR 0007 的核心渠道边界继续保留：可选 DSH Companion 仍是不可信宿主中的薄远程客户端，但不再暗示 Alpha 托管 DSH Worker。

## 决策（Decision）

我们将采用以下决策：

1. **Pi Agent Core 成为生产 Agent Runtime 的首选候选。**
   - 候选基线为精确固定的 `@earendil-works/pi-agent-core@0.84.2` 及同版本 `pi-ai`；
   - 在独立 Pi Dependency Spike 通过并获得新的 Dependency Review 批准以前，不写入 Alpha 根 `package.json` 或 lockfile；
   - P0 不引入 `pi-coding-agent`、默认文件/Shell 工具、用户级扩展发现或任意 Skills 加载。

2. **AlphaX 继续通过窄 `AgentRuntime` Interface 隔离具体内核。**
   - AlphaX 创建不可变 `RunEnvelope`、Capability、Budget、Tool Catalog 和 Model Policy；
   - Managed Pi Worker 只产生运行事件、工具请求和 Proposal；
   - Pi 类型、Provider 类型、Session 格式和升级语义不得泄漏到 AlphaX 产品合同。

3. **金融与产品权威边界保持不变。**
   - Pi 不直接访问 AlphaBase、Tushare、Prisma、用户长期记忆、任意 HTTP、Shell、MCP 或产品写接口；
   - 所有金融访问继续经过 AlphaX Financial Tool Gateway；
   - 所有最终输出和持久化继续经过 Evidence、Final Gate 与 AlphaX authoritative commit。

4. **运行时隔离继续由 AlphaX 部署边界负责。**
   - Pi 官方不提供内置文件、进程、网络或凭证权限系统，因此 P0 保留 one-run-per-process、OS 沙箱、环境 allowlist、制品 Attestation、超时和进程级取消；
   - Pi Session 只能保存运行期 narrative/context，不成为用户长期记忆、金融证据、产品状态或合规账本；
   - Pi 不可用时不自动切换到 DSH；AlphaX 确定性快路径继续可用，深研究任务等待恢复或确定性失败。

5. **DSH 不进入 Alpha 生产依赖图。**
   - 已完成的 DSH rc.7 Spike 作为研究证据、对照评测和未来备选保留；
   - 不继续 T002/T017–T021 中 DSH 特定的根依赖与正式 Adapter 实施；
   - DSH Companion 如未来发布，只能作为调用 AlphaX Public Edge 的不可信薄客户端，不能成为 Runtime Worker 或取得内部 Tool/Session 句柄。

## 后果（Consequences）

正面后果：

- 生产 Runtime 与 AlphaX 既有 Control Plane 的职责重叠更少，架构链路更短；
- Pi Agent Core 可以作为小型 TypeScript 内核被精确组装，减少 Cordis Profile 与 25 包 DSH 闭包的升级面；
- `pi-ai` 直接提供多 Provider 能力，不再通过 DSH 的二次适配层；
- `AgentRuntime` 继续隔离具体实现，未来替换内核不迁移 Alpha 产品领域状态；
- DSH Spike 没有浪费：其安全、生命周期和真实模型门禁可直接作为 Pi Spike 的对称基线。

负面后果与风险：

- Pi 尚未经过与 DSH 同等级的本地 Dependency Spike，当前只能确定架构候选，不能批准依赖准入；
- Pi 不内置权限系统，Alpha 必须持续维护 OS 沙箱、环境白名单和进程级安全边界；
- Pi 仍是 `0.x` 快速发布项目，内部依赖使用版本范围，必须由 Alpha lockfile 和 Attestation 阻止静默漂移；
- DSH 更成熟的 Subagent、MCP、Workflow 和插件编排能力不会进入 P0，未来需要时应以独立 Feature 验证，而不是放宽 Pi 权限面；
- Feature 004 的历史名称、部分文档和已实现 Runtime Double 仍包含 DSH 术语，需要在 Pi Spike 通过后分阶段收敛，不能把文档重命名误认为真实集成完成。

## 相关

- [Pi vs DSH 最终选型报告](../research/20-pi-vs-dsh-final-decision-2026-08-19.html)
- [ADR 0006｜AlphaX Agent Control Plane 与 DSH Runtime](./0006-alphax-agent-control-plane-dsh-runtime.md)
- [ADR 0007｜独立 AlphaX 与 DSH Companion](./0007-independent-alphax-dsh-companion.md)
- [ADR 0008｜受控 Generative UI 合同](./0008-controlled-generative-ui-contract.md)
- [DSH Dependency Review](../../specs/004-managed-dsh-runtime/dependency-review.md)

