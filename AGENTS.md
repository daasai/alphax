# Alpha / AlphaX

A 股 AI 原生研究工作台。Monorepo 结构：**AlphaX**（用户系统 + Agent）+ **AlphaBase**（无状态金融基础设施）。

- `packages/alphax/` — Next.js 用户交互系统与 Agent 运行时
- `packages/alphabase/` — 行情/公司/分析纯计算 + MCP Server
- `docs/` — Spec、BP、PRD、ADR、调研
- `archive/` — 非主交付物

领域用语见 [CONTEXT.md](CONTEXT.md)。

## 架构

### 系统定位与目录地图

以持仓/关注对象为起点，用可核查证据维护判断前提，并在事实变化命中前提时发起判断复核。模块边界见 [docs/architecture/c4.md](docs/architecture/c4.md)。

**AlphaX**（`packages/alphax/`）

- `app/` `components/` — 页面、Route Handlers、UI
- `lib/ai/` `lib/engine/` `lib/runtime/` — Agent 规划与研究编排（持有用户上下文）
- `lib/alphabase/client.ts` — 调用 AlphaBase 数据层
- `lib/auth.ts` `proxy.ts` `prisma/` — 用户态

**AlphaBase**（`packages/alphabase/`）

- `src/domain/` — 领域类型与端口，禁止 I/O
- `src/market/` — `getMarketData()`：fixture 或 Tushare
- `src/analytics/` `src/company/` `src/alerts/` — 纯计算
- `src/mcp/` — MCP Server（供外部 Agent 调用）

### 架构铁律

1. `packages/alphabase/src/domain` 不得依赖 market、db、Next（护栏：`npm run arch:lint`）
2. `components/` 不得直接 import Prisma 或 TushareClient（护栏：`arch:lint`）
3. 用户持仓、对话、判断前提留在 AlphaX；AlphaBase 对业务意图零感知
4. 对外文案禁止「买入推荐」「卖出推荐」「稳赚」「必涨」（护栏：`npm run check:copy`）
5. Tushare token 不得进 git；CI 默认 `MARKET_DATA_PROVIDER=fixture`

### 程序化检查（完成任务前必须全部通过）

在仓库根目录：

```bash
npm run arch:lint
MARKET_DATA_PROVIDER=fixture npm run lint
MARKET_DATA_PROVIDER=fixture npm run test
```

### 架构变更规约

- 变更前检索 `docs/adr/`；显著决策写 ADR
- 触碰模块边界 / schema / 依赖的任务：先计划后人批准
