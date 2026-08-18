# 0008. 采用 AlphaX 自有受控 Generative UI 契约

日期: 2026-08-17
状态: Accepted

## 上下文（Context）

PRD v0.5 V3 将 AlphaX 定义为“一个 Super Agent + X 个动态投研工作台”，要求 Agent 默认输出文字、可交互 Generative UI 和证据层，并允许用户把组件保存为长期工作台。Alpha Constitution 要求 Generated UI 只能使用注册、schema 校验的组件，不得执行任意生成代码；正式金融数值由 AlphaBase 提供，用户权威状态和最终提交由 AlphaX 持有。

当前 AlphaX 通过固定 React 组件渲染 `ResultBlock`，Ask API 使用 NDJSON 返回阶段和最终结果。现有对象尚不能表达组件注册、可执行动作、持久化资格、渲染器版本和工作台引用语义。

OpenUI 当前提供 streaming-first UI 语言、由组件库生成的模型指令、schema 校验解析器、React renderer 和内置组件库。其产品也支持更宽泛的生成体验以及托管的 conversation/artifact 能力。OpenUI 的依赖版本、malformed stream 行为、安全边界、可访问性和金融组件适配尚未在 Alpha 仓库完成 PoC。

ADR 0006 已规定 AlphaX 持有用户状态、Policy、Final Answer Gate 和产品提交权，Managed DSH 只返回 Proposal；本决策细化该边界，不取代 ADR 0006。

## 决策（Decision）

我们将采用 AlphaX 自有、版本化、受控的 Generative UI 契约作为产品和持久化边界：

1. `GenerativeAnswer` 只包含注册组件节点、语义动作、上下文和 Evidence/Calculation 引用；任意 HTML、CSS、JavaScript、SQL、Shell 和网络动作均不是合法节点。
2. `ComponentDefinition` 以闭合 schema 定义 props、允许动作、持久化资格、金融引用要求、renderer 版本和安全 fallback。未知组件、字段和动作一律拒绝。
3. 模型与 Agent Runtime 只能生成候选 UI。AlphaX 在流式呈现前执行结构、金融引用、权限、合规和 renderer 兼容性校验；在保存为工作台前再次通过提交边界验证。
4. AlphaBase 继续生成正式 Fact、Source、CalculationSnapshot 和 ResultBlock；UI 组件只引用和呈现这些结果，不在客户端重新计算正式金融值。
5. AlphaX 的持久化对象使用自身稳定契约，不直接持久化任何外部 renderer 的专有 payload。外部语言或 renderer 必须经可替换 Adapter 转换。
6. Feature 003 不引入 OpenUI 生产依赖。是否采用其开源语言、parser 或 renderer，必须先完成独立 PoC，并对依赖、许可、malformed stream、任意代码面、可访问性、版本迁移和降级行为作出后续审批。

## 后果（Consequences）

- AlphaX 可以在不放弃金融事实权威、用户权限和最终提交权的前提下生成流式交互界面。
- 工作台、历史 Artifact 和视觉回归拥有独立于模型供应商与 renderer 的稳定协议。
- OpenUI 或其他实现可以被评估、接入和替换，但需要维护 Adapter 与兼容性测试。
- 团队需要自行维护组件注册表、schema、语义动作、fallback、版本升级和 Final Gate，首期开发量高于直接使用托管生成式 UI。
- 受控组件限制了模型任意表达能力；新增表达必须经过组件设计、金融验证和版本治理。
- 若后续 PoC 证明 OpenUI 原生契约可完整满足这些不变量，仍需新 ADR 接受具体依赖和版本；本 ADR 的 AlphaX 权威边界不因此自动失效。

## 相关

- [PRD v0.5 V3](../prd/v0.5-agent-os-概要-v3.md)
- [ADR 0006｜采用 AlphaX Agent Control Plane 与 DSH Runtime Worker](./0006-alphax-agent-control-plane-dsh-runtime.md)
- [AlphaX Personal Investment Agent OS 目标架构](../architecture/agent-os-target.md)
- [OpenUI Generative UI](https://www.openui.com/docs/agent/core-concepts/generative-ui)
- [OpenUI Lang overview](https://www.openui.com/docs/openui-lang/overview)
