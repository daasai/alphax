# 0007. 采用独立 AlphaX 与薄客户端 DSH Companion

日期: 2026-08-14
状态: Superseded by [0010](0010-adopt-pi-agent-core-managed-runtime.md)

## 上下文（Context）

ADR 0006 已将 AlphaX 定义为每用户 Personal Investment Agent OS，将 DeepSeek Harness（DSH）定义为可替换的通用 Agent Runtime Worker，并要求 AlphaX 通过 `AgentRuntime`、`RunEnvelope` 和 `AgentEvent` 隔离运行时。AlphaX 持有身份、长期记忆、议程、产品状态、政策、审计和最终发布权；AlphaBase 持有金融事实、数据口径和确定性计算。

AlphaX 需要作为可独立使用和部署的产品存在，同时允许用户从宿主 DSH 环境进入同一个 AlphaX Agent。宿主环境可能安装社区插件、使用不同模型和工具、由用户或第三方控制，并不具备 AlphaX 托管运行环境的信任等级。若把宿主 DSH 纳入 AlphaX 的运行图，宿主插件将可能接触运行信封、用户上下文、金融工具或产品提交接口，也会形成两个 DSH Agent loop 之间的回调、递归和会话归属歧义。

产品因此存在两个入口，但只有一个 AlphaX Agent Control Plane 和一套权威状态：

```text
AlphaX Web/App ─┐
                ├─> AlphaX Public Edge -> Agent Control Plane -> Managed DSH
DSH Companion ──┘
```

## 决策（Decision）

我们将 AlphaX 建设为独立产品，并提供 DSH Companion 作为连接同一 AlphaX Agent 的薄客户端渠道。

1. **AlphaX Web/App 与 DSH Companion 是两个客户端入口。**
   - 两者都通过 AlphaX Public Edge 完成身份认证、授权、限流和事件投影；
   - Companion 使用配对授权与可撤销的 capability token，只能读取投影、提交命令、控制自己有权访问的任务并写入反馈；
   - AlphaX 的产品能力不依赖 Companion 或宿主 DSH 在线。

2. **Companion 不是 Runtime Worker。**
   - Companion 不接收 `RunEnvelope`，不实现 `AgentRuntime`，也不加入 AlphaX 的 Worker Pool；
   - Companion 不直连 AlphaBase，不直接访问权威 Memory，不直接提交 Workspace、Judgment、Artifact、Advisory 或其他产品状态；
   - Companion 只把宿主交互转换为 `AlphaCommand` / `FeedbackCommand`，并渲染 AlphaX 返回的任务、事件、Workspace 和 Artifact 投影。

3. **AlphaX 托管 DSH Worker 是唯一深研究执行面。**
   - 只有 AlphaX Agent Control Plane 可以创建 `RunEnvelope` 并把它交给受管、固定版本、审核配置的 DSH Worker；
   - 深研究的模型、工具、插件、Session、预算、telemetry 和网络边界均由 AlphaX 管理；
   - 托管 DSH 只通过 AlphaX Financial Tool Gateway 调用 AlphaBase，所有结果仍经过 AlphaX Final Answer Gate 和 Commit 模块。

4. **宿主 DSH 与托管 DSH 是两张相互隔离的执行图。**
   - 宿主 DSH 可以调用 Companion 暴露的远程 AlphaX 工具，但该调用在 AlphaX 内部只创建或控制产品任务；
   - 托管 DSH 不回调宿主 DSH、Companion 或宿主插件，宿主 DSH 也不能取得托管 DSH 的 Tool Runtime、Session 或子 Agent 句柄；
   - 禁止两张执行图之间的回调、递归、嵌套 Session 和工具链反向调用。

5. **插件按信任域治理。**
   - 宿主社区插件一律视为不可信，只能在 Companion token scope 内操作 Public Edge；
   - 进入托管金融研究 Session 的插件必须经过审核、固定版本、签名或完整性校验、工具与网络权限审查，并归入 AlphaX curated profile；
   - Companion 的安装不意味着任何宿主插件获得托管 Runtime、AlphaBase 或权威存储权限。

本决策补充 ADR 0006，不取代其 AlphaX/DSH/AlphaBase 权责边界。

## 后果（Consequences）

正面后果：

- AlphaX 保持独立产品、统一 Agent 身份和单一权威状态，同时获得 DSH 宿主渠道；
- Companion 的权限面可限制在稳定的远程命令与投影契约，不暴露运行时内部协议；
- 深研究只在 AlphaX 托管环境执行，金融工具、插件、模型、网络和审计可以统一治理；
- 宿主 DSH 或 Companion 离线、升级或遭遇恶意插件时，不影响 AlphaX 的主动任务和第一方客户端；
- Public Edge 与 `AgentRuntime` 分层后，客户端兼容性和 Runtime 可替换性可以独立演进。

负面后果与风险：

- AlphaX 需要建设设备配对、capability token、事件投影、断点续传、撤销、兼容性诊断和 Companion 发布治理；
- 同一用户从双入口操作会增加任务幂等、事件游标、反馈归属和 UI 一致性复杂度；
- 远程深研究会产生网络延迟，Companion 不能提供本地 DSH 直接执行的低延迟错觉；
- curated plugin profile 增加审核、固定版本、漏洞响应和供应链治理成本；
- Public Edge 成为新的攻击面，必须防止 token 泄露、重放、越权任务控制和投影中的敏感信息泄露；
- 宿主与托管 DSH 都使用相近术语，文档、telemetry 和支持流程必须明确区分两张执行图。

## 相关

- [ADR 0006｜采用 AlphaX Agent Control Plane 与 DSH Runtime Worker](./0006-alphax-agent-control-plane-dsh-runtime.md)
- [AlphaX Personal Investment Agent OS 目标架构](../architecture/agent-os-target.md)
- [AlphaX DSH Companion 目标架构实施计划](../superpowers/plans/2026-08-14-alphax-dsh-companion-architecture.md)
- [AlphaX DSH 插件化产品策略](../research/reports/AlphaX-DSH插件化产品策略.html)
- [AlphaX DSH Companion 详细目标架构](../research/reports/AlphaX-DSH-Companion详细目标架构.html)
