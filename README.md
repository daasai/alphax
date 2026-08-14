# Alpha / AlphaX

面向研究型自主投资者的 **A 股 AI 原生研究工作台**：以持仓与关注对象为起点，用自然语言发起研究，用可核查证据支撑判断；当关键事实变化时，回到你自己的前提做判断复核——而不是再推一波资讯或荐股。

> 当前可运行基线即本仓库根目录（AlphaX，Magnifi 登录态体验壳 + A 股研究语义）。默认 fixture 数据；本地 Tushare 仅作非商业技术验证。

## 要解决的问题

A 股自主投资者并不缺信息：行情、公告、雪球、券商 App、通用 AI 已经过量。真正缺的是：

- 把公司、主题、数据与原始来源放进**同一套可追溯的研究结构**；
- 用**自己的判断前提**解释「这条新事实到底改变了什么」；
- 在事后仍能回看当时的证据、口径与处置，而不是被新叙事覆盖。

Alpha 不做另一个行情入口，也不做「AI 预测涨跌」。它验证的命题是：对象工作台 + 全局自然语言任务层，能否成为研究型用户的高频研究入口。

## 产品是什么 / 不是什么

| 是 | 不是 |
|---|---|
| 研究对象为画布的持续研究环境 | 单页聊天机器人旁挂资讯流 |
| 证据、口径、来源、反方可核查 | AI 黑箱结论或「热门机会」 |
| 用户确认前提后的判断复核 | 买卖建议、目标价、仓位指令 |
| 手工研究组合与关注列表 | 券商账户聚合与下单终端 |

## 用户主循环

```text
看见我关心的对象与状态
  → 用自由问题 / 任务模板 / 对象上下文发起意图
  → 得到可核查、可继续操作的研究组件
  → 保存判断前提与关注条件（需用户确认）
  → 变化只在命中既有前提时回来找我
  → 复核：保持 / 调整 / 继续研究 / 等待
```

终点是**研究处置与决策记录**，不是交易动作。

## 能力速览

三层能力由 AI 编排，数值与筛选由确定性服务计算：

1. **个股深度数据** — 把证券还原为可研究的经营实体：业务、财务、事件、预期与来源快照。
2. **主题叙事综合分析** — 把主题拆成可反驳的因果链与证据对照，而不是概念标签或股票清单。
3. **用户策略与判断复核** — 策略与前提由用户确认；新证据映射为支持 / 削弱 / 冲突 / 无关 / 证据不足，由用户决定如何处置。

八个一级工作面沿用 Magnifi 壳层节奏：对话、首页、提醒、我的投资、研究、探索、交易边界（不可交易）、历史。全局输入保持「自由问题 + 任务模板 + 投资对象」三段语法。

领域词汇见 [CONTEXT.md](CONTEXT.md)（事实变化、判断前提、判断复核、研究处置等）。

## 合规与边界

- 只支持研究、证据对照、判断复核与决策记录；**不提供**个性化买卖、时点、目标价、自动交易或代客管理。
- 「值得买吗」类意图会导向估值、基本面、风险与证据核查，而不是方向性建议。
- 对外演示与 CI 使用 fixture；Tushare 默认关闭，商业授权前不得对外署真实数据——见 [ADR 0001](docs/adr/0001-tushare-usage-boundary.md)。

## 仓库地图

```text
alpha/                          # git 根（monorepo）
├── packages/
│   ├── alphax/                 # AlphaX — 用户系统 + Agent
│   │   ├── app/ components/ lib/ prisma/
│   │   └── alphax.sh           # pm2 启停脚本
│   └── alphabase/              # AlphaBase — 无状态金融基础设施 + MCP
│       └── src/domain market analytics company alerts mcp/
├── docs/                       # Spec、BP、PRD、ADR、调研
├── archive/                    # 旧原型、scratch
├── AGENTS.md CONTEXT.md README.md
```

## 本地上手

```bash
npm install
MARKET_DATA_PROVIDER=fixture npm run dev
```

或使用 pm2：

```bash
cd packages/alphax && ./alphax.sh start fixture
```

常用检查：

```bash
MARKET_DATA_PROVIDER=fixture npm run test
MARKET_DATA_PROVIDER=fixture npm run test:e2e
MARKET_DATA_PROVIDER=fixture npm run check:copy -w alphax
```

AlphaBase MCP Server：

```bash
npm run mcp
```

## 深入阅读

| 文档 | 用途 |
|---|---|
| [A 股版 Magnifi Founder Alpha Spec v1.0](docs/spec/A股版-Magnifi-Founder-Alpha-产品Spec-v1.0.md) | 当前实现基线与验收叙事 |
| [项目 BP v0.4](docs/bp/v0.4.md) | 战略定位与三层产品架构 |
| [文档索引](docs/README.md) | Spec / PRD / 调研 / ADR 全览 |
| [CONTEXT.md](CONTEXT.md) | 对内用语规范 |
| [AGENTS.md](AGENTS.md) | 架构铁律与完成前检查 |
| [C4](docs/architecture/c4.md) | 运行基线结构图 |

任务跟踪：[daasai/alphax](https://github.com/daasai/alphax/issues)
