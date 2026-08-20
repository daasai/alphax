# ADR 0004｜采用 Next.js 单体 + Prisma/SQLite + Tushare 适配器作为运行基线

日期: 2026-08-13
状态: Superseded by [0013](0013-separate-alphax-alphabase-processes.md)

## 上下文（Context）

Alpha 的可运行产品是本仓库根目录（对外名 AlphaX）：Magnifi 登录态壳 + A 股研究语义。产品 Spec v0.1 §9 描述了目标架构（LangGraph 路由、Postgres 双时态、Langfuse 证据快照），但种子用户阶段需要先交付可演示、可 CI 的工作台。

当前已落地：Next.js App Router、Prisma + SQLite 存用户态、`MarketData` 端口（fixture | tushare）、NextAuth + 微信扫码、DeepSeek 规划器、文案门禁 `check:copy`。判断版本 / 复核工作流的 Prisma 实现仍为 P1。

既有 ADR 0001–0003 约束 Tushare 授权与对外文案，不记录技术栈与模块边界。

## 决策（Decision）

我们将把**当前已运行的技术栈与分层**记为 Accepted 基线，直到有新 ADR 显式取代：

1. **运行形态**：单一 Next.js 16 应用（仓库根），不是多服务拆分；`archive/prototype-alpha/` 仅对照，非主交付。
2. **分层**：`lib/domain` 只放类型与端口；行情经 `lib/market` 的 `MarketData`；用户态经 Prisma（`lib/db` + `app/api/*`）；UI 在 `components/` + `app/`。
3. **数据**：用户态 SQLite；行情/财务默认 CI 用 fixture，生产用 Tushare（见 ADR 0001/0003）。
4. **鉴权**：NextAuth v5 + Prisma adapter；路由守卫用 `proxy.ts`（Next.js 16.3，不与 `middleware.ts` 并存）。
5. **合规**：不做交易执行；对外文案走 `scripts/check-copy.ts`（ADR 0002）。
6. **Spec §9 的 LangGraph / Postgres / Langfuse** 仍是目标方向，**不是当前实现**；引入其中任一项须新开 ADR，并走架构变更规约。

## 后果（Consequences）

- 种子迭代快：一套应用、一套 CI、agent 上下文短。
- `lib/domain` 的 Judgment/Review 端口尚无持久化实现，容易被 UI 或 API 用临时结构绕过——靠 AGENTS.md 铁律与 `arch:lint` 拦住分层穿透，而不是靠尚未存在的包边界。
- 部分 API（`app/api/market/status`、`indices`）仍直接使用 `TushareClient`，未走 `getMarketData()`；记为已知债务，不在本 ADR 中当作已完成的端口化。
- 日后迁 Postgres / 拆服务时，本 ADR 改为 Superseded，并更新 C4。

## 相关

- [ADR 0001｜Tushare 使用边界](./0001-tushare-usage-boundary.md)
- [ADR 0002｜文案门禁](./0002-copy-gate-relaxation.md)
- [ADR 0003｜Tushare 商用合规](./0003-tushare-commercial-compliance.md)
- [C4](../architecture/c4.md)
- [产品 Spec v0.1 §9](../spec/Alpha-产品Spec-v0.1.md)
