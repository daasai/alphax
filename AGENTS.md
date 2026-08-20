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
- `lib/alphabase/client.ts` — 通过私有 HTTP 调用独立 AlphaBase 服务；禁止进程内 Provider 回退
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
6. AlphaX 运行时代码不得直接导入 AlphaBase market/tushare Provider；正式金融取数必须经 `lib/alphabase/client.ts` 调用独立进程（护栏：`arch:lint`）

### 程序化检查（完成任务前必须全部通过）

在仓库根目录：

```bash
npm run arch:lint
MARKET_DATA_PROVIDER=fixture npm run lint
MARKET_DATA_PROVIDER=fixture npm run test
```

### 用户可见结果验收

- 对用户可见的持久化、投影、刷新或恢复能力，验收必须断言用户可读的内容、数据状态、证据/截止时间与可用动作；组件 ID、版本号、`live` 标记、HTTP 成功或数据库记录不能替代结果验收。
- 每个用户故事在 `delivery.json` 的 `acceptanceFlows` 中声明路由、前置状态、对应 E2E 和至少一个用户可见断言。关闭前的 `agentic:feature-integrity` 必须校验这些绑定以及任务/证据中引用的文件真实存在。
- 若实现只能保存 Definition 或引用，必须明确标为“结构保存”或未完成；不得宣称为可恢复、可用或自动更新的工作台。

### 架构变更规约

- 变更前检索 `docs/adr/`；显著决策写 ADR
- 触碰模块边界 / schema / 依赖的任务：先计划后人批准

## Agentic Delivery（强制）

- 项目 Constitution：`.specify/memory/constitution.md`
- 任何实现、修改、Bug 修复、重构、Schema、依赖或 CI 请求，默认自动使用
  `$alpha-deliver-feature`；用户不需要手工逐项触发 Spec Kit Skills。
- 只读解释、只读评审不启动交付 Workflow；C0 纯文档或确认无行为变化可走轻量通道。
- Feature 以 `specs/NNN-kebab-name/` 为交付单位，必须包含 `spec.md`、`plan.md`、
  `tasks.md` 和 `delivery.json`。
- Spec Kit 管理规格到实现；`.agentic/` 和 `scripts/agentic/` 管理环境、风险、门禁和证据。
- 运行前先执行 `npm run agentic:doctor`。Node 必须满足 `>=22.19.0`；Managed Pi 验证和生产 Worker 推荐固定 Node 24。
- C0-C4 风险取计划与实际 Diff 的较高等级；Agent 可提高、不可自行降低风险。
- C2 实施与合并均需确认；C3 每个生产影响动作需明确确认；C4 禁止自治。
- 完成声明前必须运行 `verify:changed` 并生成 Evidence Bundle；Skills 的自然语言结论不构成证据。
- CI 独立复验，不允许 Skill、Prompt 或人工口头说明绕过失败门禁。
- 发布、迁移、生产写入或切换请求自动使用 `$alpha-release-readiness`，评估不等于授权执行。
