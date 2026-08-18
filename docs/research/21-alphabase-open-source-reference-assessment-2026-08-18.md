# AlphaBase v0.5 开源项目调研与参考清单

**日期：** 2026-08-18  
**目的：** 筛选可进入 AlphaBase、AlphaX Research Lab 或产品交互设计的参考资产。  
**边界：** 评估代码、方法、架构、交互；不将开源许可、示例数据、项目业绩宣传等同于金融数据权利、算法有效性或投资建议。

## Executive Summary

- **最高价值在四类可复用资产：** 多源数据适配（OpenBB）、离线量化研究与数据健康（Qlib）、确定性绩效/风险验算（QuantStats、Riskfolio-Lib）、结构化投研流程（TradingAgents、AI Berkshire、ValueCell）。
- **AlphaBase 不直接嵌入大多数项目。** v0.5 是 TypeScript 金融事实与计算内核；Python 项目进入隔离的 Research Lab，只有通过数据权利、点时正确性、重放和 golden case 的能力才可服务化/移植。
- **交易执行项目明确排除。** vn.py、Freqtrade、ValueCell 的交易所连接，以及 Qlib/FinRL 的交易模块，只是研究或风险模型参考，不连接账户、不发单、不输出个性化交易指令。
- **OpenBB 与 VectorBT 需额外许可证审查。** OpenBB 主仓为 AGPLv3；VectorBT 为 Apache-2.0 with Commons Clause，均不宜直接成为闭源收费产品的核心功能。

## 1. 复用准入规则

| 维度 | 必答问题 |
|---|---|
| 产品边界 | 是否服务“判断—证据—复核”，而非交易执行或黑箱选股？ |
| 复用层 | 借鉴概念、接口、测试集、算法实现，还是完整代码？ |
| 许可证 | 商业 SaaS、网络服务、修改/分发是否有 copyleft 或附加限制？ |
| 数据 | 默认 provider 是否允许缓存、展示、衍生与 Agent/LLM 处理？ |
| 可验证性 | 输入、输出、版本和基准测试能否冻结？ |
| 安全 | 是否引入账户密钥、实盘交易、未审查插件或未隔离模型？ |

## 2. 优先参考项目

| 项目 | 许可证/状态 | 可借鉴资产 | Alpha 落点 | 判断 |
|---|---|---|---|---|
| [ValueCell](https://github.com/ValueCell-ai/valuecell) | Apache-2.0；第三方组件/数据另受条款约束 | 本地优先多 Agent、研究/新闻任务、Agent 日志 | AlphaX 研究任务可观测性、桌面补充体验 | **P1 设计参考**；移除交易所/合约交易 |
| [TradingAgents](https://github.com/TauricResearch/TradingAgents) | Apache-2.0 | LangGraph checkpoint、结构化角色输出、研究复盘 | 深度研究编排：支持/反方/裁判/证据审查 | **P0/P1 工作流参考**；移除 Trader/Portfolio Manager 交易语义 |
| [AI Berkshire](https://github.com/xbtlin/ai-berkshire) | 引入前复核完整许可/依赖 | 价值研究方法、并行财报/公司研究 Skill | Personal Skill 模板与历史回放 | **P1 方法参考**；其业绩展示不是有效性验证 |
| [Qlib](https://github.com/microsoft/qlib) | MIT；2026-08 发布 v0.9.7 | data handler、实验 workflow、可复现回测、数据健康 | 隔离 Python Research Lab | **P1 重点试点**；不放在线 AlphaBase 核心 |
| [QuantStats](https://github.com/ranaroussi/quantstats) | Apache-2.0 | 收益、回撤、Sharpe、CVaR 与报告计算 | AlphaBase 风险指标 golden cases | **P0 计算对照**；TS 复刻/双算，不搬报告页面 |
| [Riskfolio-Lib](https://github.com/dcajasn/Riskfolio-Lib) | BSD-3-Clause | 风险预算、风险平价、风险贡献、约束优化 | P2 风险/情景研究 | **保留至 P2**；不输出配置建议 |

## 3. 数据层与终端：可借鉴架构，不能继承权利链

| 项目 | 数据方式与架构价值 | 风险 | Alpha 建议 |
|---|---|---|---|
| [OpenBB](https://github.com/OpenBB-finance/OpenBB) | provider 查询转换为统一模型，可在 Python、REST、MCP 消费 | 主仓 AGPLv3；provider 条款独立 | 仅借鉴 `query → extract → transform → provenance`，Alpha 自建 TS adapter |
| [Fincept Terminal](https://github.com/Fincept-Corporation/FinceptTerminal) | C++/Qt 终端、嵌入 Python、100+ connector、估值/风险/节点工作流 | 公开项目自 2026-06 改为月度维护并转向订阅私有版 | 产品能力地图参考，不作基础代码/供应商依据 |
| AKShare / Baostock / yfinance | 聚合/抓取公开站点，快速 DataFrame | 上游权利、稳定性、缓存和再分发不随代码许可证转移 | 开发与交叉核验，不入生产权利链 |
| Tushare SDK | SDK 访问 Tushare Pro | SDK 开源不扩大数据合同 | 受控主源适配器；以项目书面许可为准 |
| Daily Stock Analysis / Pixiu | 多源 fallback、超时/限流、个人投研 UI 案例 | 常依赖免费/抓取源 | 工程案例；提炼降级、数据状态和可观测性 |

## 4. 交易与回测项目：研究价值保留，v0.5 禁止进入执行链

| 项目 | 可借鉴内容 | 禁止直接采用的理由 |
|---|---|---|
| [vn.py](https://github.com/vnpy/vnpy) | 事件驱动、回测、策略/执行边界 | 核心是实盘交易网关与自动交易 |
| [Backtrader](https://github.com/mementum/backtrader) / bt | 回测、交易成本、持仓/基准对象 | 验证回测假设，不是线上金融事实内核 |
| Freqtrade | 参数优化、策略回测、运行治理 | 加密机器人，与 A 股非交易定位不匹配 |
| [FinRL](https://github.com/AI4Finance-Foundation/FinRL) | RL 环境、benchmark、模型实验 | 研究/教育导向，不能把 RL 输出转为用户行动 |
| [RD-Agent](https://github.com/microsoft/RD-Agent) | 假设—代码—实验—反馈，含 Quant 方向 | 内部研发生产力，不能绕过数据审批和人工发布 |
| [VectorBT](https://github.com/polakowo/vectorbt) | 矩阵化、参数搜索、批量回测思路 | Commons Clause：收费产品若主要价值来自软件需另获授权 |

## 5. AI 投研和个人金融案例

| 项目 | 可借鉴 | Alpha 的改造/限制 |
|---|---|---|
| TradingAgents | 角色分工、辩论、检查点、决策日志 | 输出改为 `ResearchPlan`、`EvidenceAssessment`、`JudgmentDraft`；数字只能引用 AlphaBase |
| AI Berkshire | 步骤化价值研究、并行研究团队 | 转成用户可见、可编辑、可回放的 Personal Skill |
| Fundapod | 多 Agent 买方研究方向 | **待独立尽调**：仓库、许可、数据来源、维护和可复现评测后才纳入 |
| ValueCell | Deep Research、新闻检索、Agent 组合 | 保留研究/日志思想，移除密钥、自动执行、加密合约假设 |
| Daily Stock Analysis | 定时分析、数据降级、个人报告交付 | 仅提炼稳定性设计；免费 fallback 不作正式源 |
| OmniFinance | 目标、约束、个人资产配置交互 | P2 的研究对象/约束表达参考，禁止自动资产配置 |

## 6. 推荐架构与晋升门

```text
AlphaX Product / Research Orchestration
  借鉴：TradingAgents、AI Berkshire、ValueCell
  产物：ResearchPlan、EvidenceAssessment、JudgmentDraft
  禁止：交易决策、账户密钥、非受控插件

AlphaBase Deterministic Finance Kernel
  借鉴：QuantStats、Riskfolio-Lib、OpenBB adapter 模式
  产物：Fact、SourceRef、CalculationSnapshot、ResultBlock
  要求：TS 实现或隔离服务 + 双算 golden cases

Research Lab（隔离、非生产）
  借鉴：Qlib、RD-Agent、Backtrader、FinRL、VectorBT
  产物：实验记录、候选算法、评测结果
  晋升：许可、数据点时性、可重放、数值对账、人工评审
```

## 7. 建议试点

1. **两周：计算 golden set。** QuantStats 对照收益、波动、回撤、Beta、Sharpe；先修复交易日对齐与 Sharpe 定义，再冻结 20 个案例。
2. **两周：产业证据 Skill。** 参考 TradingAgents/AI Berkshire，做 `假设 → 定向采集 → 支持/反方证据 → 人工确认`。
3. **三周：Qlib Research Lab PoC。** 仅接 fixture 或已授权数据，输出实验记录、时间切分和数据健康报告；不接用户界面/产品库。
4. **一周：OpenBB adapter 对照。** 对比 Provider、Query、字段映射、source metadata 与失败状态，在 AlphaBase 形成 TS 多源接口；不复制 AGPL 代码。

## 8. 主要来源

- [ValueCell](https://github.com/ValueCell-ai/valuecell)、[Fincept Terminal](https://github.com/Fincept-Corporation/FinceptTerminal)、[Qlib](https://github.com/microsoft/qlib)、[Qlib License](https://github.com/microsoft/qlib/blob/main/LICENSE)（访问：2026-08-18）
- [OpenBB](https://github.com/OpenBB-finance/OpenBB)、[TradingAgents](https://github.com/TauricResearch/TradingAgents)、[AI Berkshire](https://github.com/xbtlin/ai-berkshire)、[RD-Agent](https://github.com/microsoft/RD-Agent)（访问：2026-08-18）
- [QuantStats](https://github.com/ranaroussi/quantstats)、[Riskfolio-Lib](https://github.com/dcajasn/Riskfolio-Lib)、[VectorBT License](https://github.com/polakowo/vectorbt/blob/master/LICENSE.md)（访问：2026-08-18）
- [既有开源深度分析](12-opensource-deep-analysis-2026-08-06-zh.md)、[AlphaBase 数据源可行性研究](17-alphabase-data-source-feasibility-2026-08-13.md)

