# ADR 0013｜将 AlphaX 与 AlphaBase 拆分为独立进程

日期: 2026-08-19
状态: Accepted

## 上下文（Context）

ADR 0004 将 Next.js、Prisma/SQLite 与进程内金融模块记录为种子阶段的可运行基线，其中明确选择单一 Next.js 进程。ADR 0005 随后要求 Tushare Key 只存在于 AlphaBase 服务端，并要求 AlphaX 与受控 Agent 通过稳定契约调用 AlphaBase。共进程部署无法提供凭证、服务身份、网络、故障和审计的独立边界。

AlphaX 已持有用户身份、Agent、Workbench、Memory、政策和最终提交权；AlphaBase 已形成独立 package，持有金融数据适配、来源与确定性计算。当前仍存在 AlphaX 直接导入 AlphaBase 实现模块的路径，逻辑分包尚未构成部署隔离。

## 决策（Decision）

我们将 AlphaX 与 AlphaBase 拆分为两个独立 Node 进程，并以版本化私有 HTTP/JSON 契约连接：

1. AlphaX 继续运行 Next.js，持有全部用户态、产品状态、Agent 控制面、授权政策和最终提交权。
2. AlphaBase 独立运行，持有 Tushare 等 Provider 凭证、金融事实、来源、数据适配和确定性计算；默认只绑定私有或 loopback 网络。
3. AlphaX 的正式金融调用只能经过唯一 `AlphaBaseClient`；AlphaBase 不可用时明确失败，不得静默退回进程内 Provider 或计算实现。
4. 跨进程请求携带契约版本、请求 ID、调用方、幂等键、数据截止时间和最小 capability；不携带用户长期记忆、私有判断或完整产品意图。
5. 共享代码仅限纯 DTO、schema、版本和错误码；AlphaX 运行时代码不得导入 AlphaBase 的 market、tushare、analytics、services 等实现。
6. MCP 保留为受控工具契约，但不作为 AlphaX 第一方内部调用协议。Managed DSH 仍必须经 AlphaX Financial Tool Gateway，不能直连 AlphaBase。
7. Next.js、Prisma/SQLite、NextAuth、fixture CI 和文案门禁继续作为当前基线，直到后续 ADR 分别取代。

现有 V3 ETF Fixture 生成器属于离线验收 Double，不得使用真实 Provider、凭证或被宣称为正式金融结果；它的同步控制面迁移不阻塞双进程切换，但必须在转为正式能力前改由 AlphaBase 服务执行。

本 ADR 取代 ADR 0004 的整体记录，并在这里重述仍有效的基线；不取代 ADR 0005 的数据与商业边界。

## 后果（Consequences）

- Tushare 凭证、金融故障与审计可以和 AlphaX 用户进程隔离，ADR 0005 的“AlphaBase 服务端”成为真实部署边界。
- AlphaBase 可独立重启、扩缩和回滚，AlphaX 也能对金融服务不可用提供明确状态。
- 原本便宜的函数调用变为有版本、延迟、超时、认证和部分失败语义的网络调用；契约和集成测试成本增加。
- 现有直接 import 必须迁移，部分共享类型需要抽到纯契约 package；迁移期间容易出现双路径漂移，因此生产默认禁止静默回退。
- 本决策不选择生产容器平台、Service Mesh、Queue 或 AlphaBase 独立数据库；这些选型需要后续 ADR。

## 相关

- [ADR 0004｜Next.js 单体运行基线](./0004-nextjs-sqlite-tushare-baseline.md)
- [ADR 0005｜数据服务与商业边界](./0005-limit-pre-v1-data-service-boundary.md)
- [ADR 0006｜AlphaX 控制面与 DSH Runtime](./0006-alphax-agent-control-plane-dsh-runtime.md)
- [Feature 009](../../specs/009-split-alphax-alphabase-processes/spec.md)
