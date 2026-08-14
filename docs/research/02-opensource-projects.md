# 开源股票投资 / 量化交易项目调研

> 调研目的：为「个人投资者可用的 AI 辅助投资决策平台」做技术选型前期调研，梳理可复用的开源回测引擎、数据接口、组合优化库、AI/LLM 投资智能体框架及实盘交易接口。
>
> 调研方式：通过 WebSearch 检索 + 直接抓取 GitHub 仓库页面/官方文档获取一手信息。star 数、最近更新时间等活跃度数据**均为调研当次（2026-07-30 前后）抓取值的近似快照**，不同信息源之间可能存在几百到几千的偏差（各平台缓存刷新时间不同），仅供相对比较参考，请以实际使用前重新核查的数据为准。凡未能拿到确切数字或来源存疑的项目，均在文中如实标注"数据未核实/存疑"。

---

## 1. 量化研究 / 回测框架

| 维度 | Qlib | Zipline-reloaded | Backtrader | vn.py | NautilusTrader | PyAlgoTrade |
|---|---|---|---|---|---|---|
| 语言 | Python | Python/Cython | Python | Python | Rust 核心 + Python 接口 | Python |
| License | MIT | Apache-2.0 | GPL-3.0 | MIT | LGPL-3.0 | 自定义（已归档，不再维护） |
| Star（截至调研时） | ~46.8k | ~1.7k | ~22.6k | ~44k | ~25k | ~4.6k |
| 最近活跃 | 活跃，2026-03～04 仍有安全修复与文档更新 commit | 活跃，2026-01 有 push，2025-07 发布 3.1.1 | **维护模式**，最后一次实质性 push 在 2024-08，社区认为已进入低活跃期 | 活跃，2026-05 发布 v4.4.0 | 非常活跃，2026-07 仍有 push，几乎每月发版 | **已于 2023-11-13 被作者归档（Archived），明确标注不再维护**，作者推荐迁移到新项目 `Basana` |

来源：[microsoft/qlib](https://github.com/microsoft/qlib)、[stefan-jansen/zipline-reloaded](https://github.com/stefan-jansen/zipline-reloaded)、[mementum/backtrader](https://github.com/mementum/backtrader)、[vnpy/vnpy](https://github.com/vnpy/vnpy)、[nautechsystems/nautilus_trader](https://github.com/nautechsystems/nautilus_trader)、[gbeced/pyalgotrade](https://github.com/gbeced/pyalgotrade)

### Qlib（微软开源）
- **功能**：面向 AI 的量化投资平台，覆盖从因子挖掘、模型训练（监督学习/强化学习/市场动态建模）到回测、组合构建的全流程；内置 Alpha158/Alpha360 因子库、点云式（point-in-time）数据存储引擎、多种深度学习/树模型 baseline。
- **近期动态**：微软在 Qlib 基础上推出了配套项目 [RD-Agent](https://github.com/microsoft/RD-Agent)，用 LLM Agent 自动化做因子挖掘与模型优化（"LLM 驱动的自动化 Quant 工厂"），二者可组合使用。
- **对本项目的价值**：可直接复用其数据存储格式（高效的 point-in-time 时序数据库）、因子库和成熟的机器学习建模 pipeline，是目前唯一同时兼顾"科研级严谨性"与"生产可用性"的开源量化平台之一。
- **局限**：主要面向 A 股 + 部分美股场景，学习曲线较陡，做实盘交易需要额外自行搭建执行层；社区以中国开发者为主，英文文档相对薄弱。

### Zipline-reloaded
- **功能**：事件驱动回测引擎，是已停止维护的 Quantopian Zipline 的社区维护延续版本，保留了因子研究常用的 Pipeline API（跨截面因子/动态选股域）。
- **对本项目的价值**：适合做美股多因子选股策略回测，与 `alphalens-reloaded`、`pyfolio-reloaded` 无缝衔接，形成一套完整的"Quantopian 系"研究工具链。
- **局限**：不支持 A 股；相比 NautilusTrader 性能较弱，不适合高频/大规模 tick 级回测。

### Backtrader
- **功能**：通用事件驱动回测框架，指标库丰富，文档和教程生态是所有开源回测框架里最庞大的。
- **对本项目的价值**：适合个人开发者快速上手做多资产、多策略回测原型；生态成熟意味着遇到问题容易找到现成答案。
- **局限**：**原作者已基本停止实质性开发**（最后一次有意义的发布是 2020～2023 年间），单线程执行、大数据集下性能较差，新版本 Python（3.11+）需要自行处理兼容性问题。生产级项目不建议作为长期依赖。

### vn.py（国内量化交易框架）
- **功能**：国内最主流的开源量化交易开发框架之一，提供从行情接入（CTP/各类期货期货公司柜台、股票柜台）、策略开发、回测到实盘交易的完整框架，模块化的 Gateway 设计可对接国内期货/股票/数字货币等多种交易接口。
- **对本项目的价值**：如果产品需要覆盖 A 股/期货实盘交易能力，vn.py 的 Gateway 生态（对接各类国内券商/期货公司 CTP 接口）几乎是唯一成熟的开源选项；社区活跃、更新频繁（2026-05 发布 v4.4.0）。
- **局限**：核心设计面向专业交易员/机构，UI 和产品化程度较低，直接给"个人投资者"使用门槛较高，更适合作为底层交易执行引擎被二次封装。

### NautilusTrader
- **功能**：Rust 原生高性能事件驱动交易引擎，号称"研究-回测-实盘"三态代码一致（同一套策略代码可无缝从回测切换到实盘），纳秒级时间精度，原生支持多资产、多交易所。
- **对本项目的价值**：是目前活跃度、工程质量最高的开源交易引擎之一（180+ 贡献者，几乎每月发版），如果未来产品需要向"高保真度回测 + 低延迟实盘"演进，NautilusTrader 是长期最值得投入的选择。
- **局限**：LGPL-3.0 协议对商业化二次分发有一定约束（需评估影响）；Rust+Python 混合架构学习成本较高，个人独立开发者接入速度会比 Backtrader/Zipline 慢。

### PyAlgoTrade（已弃用，仅作历史参考）
- **状态**：已于 2023 年归档，不再维护，作者建议使用其继任项目 [Basana](https://github.com/gbeced/basana)（同作者，更现代化，但社区规模尚小，需另行评估）。不建议在新项目中采用。

---

## 2. 组合优化与风险分析库

| 项目 | 语言 | License | Star（截至调研时） | 最近活跃 |
|---|---|---|---|---|
| [PyPortfolioOpt](https://github.com/robertmartin8/PyPortfolioOpt) | Python | MIT | ~5.9k | 活跃，2026-02 发布 v1.6.0 |
| [Riskfolio-Lib](https://github.com/dcajasn/Riskfolio-Lib) | Python（依赖 CVXPY） | BSD-3-Clause | ~4.3k | 活跃，2026-06/07 仍有 push |
| [alphalens-reloaded](https://github.com/stefan-jansen/alphalens-reloaded) | Python | Apache-2.0 | ~615 | 由 Stefan Jansen 维护，配合 Zipline-reloaded 使用 |
| [pyfolio-reloaded](https://github.com/stefan-jansen/pyfolio-reloaded) | Python | Apache-2.0 | ~592 | 同上 |
| [empyrical-reloaded](https://github.com/stefan-jansen/empyrical-reloaded) | Python | Apache-2.0 | ~116 | 同上，风险/收益指标计算基础库 |
| [cvxportfolio](https://github.com/cvxgrp/cvxportfolio) | Python（Stanford + BlackRock 合作） | GPL-3.0（1.4 版本前为 Apache-2.0，需注意版本选择对协议的影响） | ~1.2k | 活跃，2026-04 仍有 push |

### 核心价值
- **PyPortfolioOpt**：涵盖经典的均值方差优化（Efficient Frontier）、Black-Litterman 模型、层次风险平价（HRP）等主流组合优化方法，API 简洁、文档完善，是个人开发者从零实现"组合优化模块"的**首选起点**。
- **Riskfolio-Lib**：功能比 PyPortfolioOpt 更全面（支持 CVaR、CDaR 等尾部风险度量、风险平价、因子风险模型），基于 CVXPY 凸优化框架，适合需要更专业风险模型的场景，但作者已开始对"非代码 bug 相关的咨询"收费，需注意商业支持边界。
- **alphalens / pyfolio / empyrical（reloaded 系列）**：分别对应"因子有效性分析"、"组合业绩与风险归因报告"、"风险收益指标计算"，三者组合起来基本相当于机构级的策略评估报告工具链，可直接复用为产品里的"策略诊断报告"模块。
- **cvxportfolio**：学术背景强（Stanford/BlackRock 论文配套代码），提供多期交易的凸优化框架和高保真度的市场模拟器（含交易成本、市场冲击建模），适合作为更高阶的组合再平衡/执行优化引擎，但 1.4+ 版本的 GPL-3.0 协议对闭源商业化产品不友好，需权衡使用旧版 Apache-2.0（功能较弱）还是新版本。

---

## 3. 数据获取相关开源工具/库

| 项目 | 覆盖市场 | 语言 | License | Star（截至调研时） | 备注 |
|---|---|---|---|---|---|
| [yfinance](https://github.com/ranaroussi/yfinance) | 美股为主，也覆盖部分全球市场 | Python | Apache-2.0 | ~24k | 非官方 Yahoo Finance 数据抓取库，活跃维护（2026-07 仍有 push），但本质是"爬虫"，随时可能因 Yahoo 页面变更而失效 |
| [AKShare](https://github.com/akfamily/akshare) | **A 股 + 美股 + 港股 + 期货/期权/基金/外汇/加密货币** | Python | MIT | ~21.5k | 国内目前最活跃、覆盖面最广的免费财经数据库，2026-07 仍持续发版（196 个 release） |
| [Tushare](https://github.com/waditu/tushare) | A 股为主 | Python | BSD-3-Clause | ~15k（开源包本身），Pro 版另有官网服务 | **社区版 GitHub 仓库自 2024-03 起基本停止更新**；主力功能已迁移到需要积分/付费的 Tushare Pro（tushare.pro），并非完全免费开源方案，需明确区分"开源客户端库"与"付费数据服务"两层 |
| [baostock](http://baostock.com/) | A 股 | Python | BSD | 数据未在本次调研中核实具体 star 数 | 完全免费、无需注册即可用，数据相对基础（历史 K 线、财务、宏观），适合轻量级/教学场景 |
| [OpenBB Platform](https://github.com/OpenBB-finance/OpenBB) | 美股为主，覆盖全球宏观、加密货币等多资产数据聚合 | Python | **AGPL-3.0**（2024 年由 MIT 切换而来，商业化需格外注意） | ~71k | 定位"开源版 Bloomberg 终端"，聚合大量第三方数据源 API（含免费与付费），并原生支持 AI Agent/LLM 工作流集成 |
| [ccxt](https://github.com/ccxt/ccxt) | 加密货币交易所（100+ 家） | Python/JS/TS/PHP/C#/Go/Java | MIT | ~42k~43k | 加密货币领域的"统一交易所 API"标杆架构，可作为未来若产品扩展到加密资产时的架构参考 |

### 关键结论
- **同时覆盖美股 + A 股** 的开源方案里，**AKShare** 是目前综合评价最好的选择：完全开源、MIT 协议、持续高频更新、覆盖面全（含美股 `stock_us_*` 系列接口）；官方也提供 HTTP API 封装（[AKTools](https://aktools.readthedocs.io/)）方便非 Python 语言调用。
- **Tushare** 需要澄清认知：开源 GitHub 仓库（`waditu/tushare`）已多年未更新，真正在维护和更新数据的是商业化的 Tushare Pro 网站服务（积分/付费制），不能简单当作"免费开源数据源"使用，需按需付费开通数据权限。
- **baostock** 定位是"零门槛、零费用"的 A 股历史数据入口，适合 MVP 阶段验证策略逻辑，但数据字段和实时性弱于 AKShare/Tushare Pro。
- **OpenBB Platform** 数据聚合能力最强、且专为"AI Agent 时代"设计（内置 MCP/LLM 集成），但 **AGPL-3.0 协议是重大商业化风险点**：若在此基础上二次开发并以 SaaS 形式对外提供服务，理论上需要开源自己的修改代码，除非向 OpenBB Inc. 购买商业授权。这一点在做技术选型时必须提前评估法务影响。
- **ccxt** 虽然是加密货币领域的库，但其"一套统一接口封装上百个交易所差异"的架构思路，非常值得在设计"多数据源/多券商适配层"时借鉴。

---

## 4. AI / LLM 驱动的投资智能体开源项目

这是当前开源生态里**演进最快、竞争最激烈**的一类项目，2024 年底至今出现了大量"多智能体 LLM 炒股/AI 对冲基金"类项目，需要重点关注。

| 项目 | 机构/作者 | Star（截至调研时，波动较大） | License | 核心定位 |
|---|---|---|---|---|
| [FinGPT](https://github.com/AI4Finance-Foundation/FinGPT) | AI4Finance Foundation | ~21k | MIT | 金融领域开源 LLM 微调框架（情感分析、金融问答等），偏"模型/数据层" |
| [FinRL](https://github.com/AI4Finance-Foundation/FinRL) | AI4Finance Foundation | ~15.6k~15.8k | MIT（FinRL 名称/logo 为商标，需注意） | 金融强化学习框架的"原始版"，偏教学/科研 |
| [FinRL-Trading (FinRL-X)](https://github.com/AI4Finance-Foundation/FinRL-Trading) | AI4Finance Foundation | ~3.3k~3.5k | Apache-2.0 | FinRL 的下一代生产导向版本，模块化架构 + 券商实盘对接（如 Alpaca），官方建议新项目直接用这个而非老 FinRL |
| [FinRobot](https://github.com/AI4Finance-Foundation/FinRobot) | AI4Finance Foundation | ~7.5k~7.7k | Apache-2.0 | 面向"个股研究报告自动生成"的多智能体平台（基本面分析、估值、风险评估），偏"投研报告"场景而非高频交易 |
| **[TradingAgents](https://github.com/TauricResearch/TradingAgents)** | Tauric Research | 数据来源间差异较大，约 **8万～9.5万**（不同抓取时点/镜像仓库差异明显，需现场复核） | Apache-2.0 | **多智能体 LLM 交易框架**：基本面/情绪/技术分析师 → 多空研究员辩论 → 风险管理/组合经理，基于 LangGraph 构建，是目前该类项目中最"火"、迭代最频繁的一个（近半年内发布了 v0.2.0～v0.3.1 多个版本） |
| **[virattt/ai-hedge-fund](https://github.com/virattt/ai-hedge-fund)** | 独立开发者 Virat Singh | ~5万9千～6万2千 | MIT | **"投资大师人格"多智能体系统**：将巴菲特、芒格、Michael Burry、Cathie Wood 等 10+ 位知名投资人的风格建模为独立 Agent，各自输出信号后由 Portfolio Manager Agent 综合决策；内置回测器，明确声明仅用于教育目的、不执行真实交易 |
| [HKUDS/AI-Trader](https://github.com/HKUDS/AI-Trader) | 港大 Data Intelligence Lab (HKUDS) | ~2万~2.1万 | MIT | "Agent 原生"交易基础设施，基于 MCP 协议，定位是让不同 AI Agent 之间可以互相调用交易/数据技能，社区声量与三方独立信源验证目前偏少（需谨慎评估其"盈利结果"类宣传的真实性） |
| [HKUDS/Vibe-Trading](https://github.com/HKUDS/Vibe-Trading) | HKUDS | ~2.8万左右 | MIT | 面向个人的"AI 交易助手"，2026 年新项目，短期内数据源（18 个）、broker 适配器（16 个）扩展很快，同时覆盖 A 股/美股/港股，值得持续跟踪但成熟度尚待观察 |

来源：[TauricResearch/TradingAgents](https://github.com/TauricResearch/TradingAgents)、[virattt/ai-hedge-fund](https://github.com/virattt/ai-hedge-fund)、[AI4Finance-Foundation 组织页](https://github.com/orgs/AI4Finance-Foundation/repositories)、[HKUDS/AI-Trader](https://github.com/HKUDS/AI-Trader)、[HKUDS/Vibe-Trading](https://github.com/HKUDS/Vibe-Trading)

### 重点解读

**TradingAgents（Tauric Research）**
- 架构上最接近"真实交易台"：分析师团队（基本面/新闻/情绪/技术）→ 看多/看空研究员辩论 → 交易员 → 风险管理/组合经理，全流程基于 LangGraph 编排，支持 10+ 家 LLM 供应商（含本地 Ollama 免费推理）。
- 论文有 arXiv 预印本支撑（学术可追溯），工程活跃度目前是同类项目里最高的之一（近半年多次发版，持续修复数据源、稳定性问题）。
- **局限**：设计目标是"研究与决策过程的可解释性"而非高频实盘获利；回测结果类宣传（如"XX% 收益率"）需要独立复现验证，不可直接采信第三方博客数据。
- **对本项目的价值**：可作为"多智能体投研辩论"模块的架构参考或直接二次开发基础，尤其适合做"AI 生成带推理链条的选股/风险提示报告"这类面向个人投资者的可解释性功能。

**virattt/ai-hedge-fund**
- 差异化卖点是"把知名投资人的方法论 Agent 化"，产品叙事对个人投资者非常友好、易于理解（"用 AI 模拟巴菲特帮我看这只股票"）。
- 项目本身在持续演进（Roadmap 中提到要从"概念验证"升级为"可持续运行、可回测、可选择性接入实盘"的常驻系统），说明作者仍在积极投入。
- **对本项目的价值**：其"多风格 Agent + 综合决策 Agent"的产品化思路和交互设计（CLI + Web 前端）非常值得直接参考甚至部分复用代码结构；MIT 协议对商业化友好。
- **局限**：不执行真实交易（仅信号/回测），依赖付费的 Financial Datasets API 或自行接入其他数据源；同样存在"LLM 决策不可复现、不保证收益"的通病，需要在产品里明确风险提示。

**FinGPT / FinRL / FinRobot（AI4Finance 系）**
- 是这个方向里学术资历最老、体系最完整的一套项目群（非营利组织维护，有 IJCAI/NeurIPS 等会议论文背书），三者分工清晰：FinGPT 做模型微调、FinRL(-X) 做强化学习交易策略、FinRobot 做投研报告生成。
- **对本项目的价值**：如果需要"金融领域专用小模型微调"或"强化学习择时策略"的参考实现，AI4Finance 系是目前唯一有完整开源代码 + 论文对照的资源；FinRobot 的"多 Agent 生成股票研究报告"场景与"个人 AI 投资顾问"高度契合，可重点研究其 Agent 编排方式（基于 AutoGen）。
- **局限**：偏学术/教学定位，工程化和生产可用性弱于 TradingAgents / ai-hedge-fund 这类近两年新起的项目；FinRL 官方也已明确建议新项目转向 FinRL-X。

**HKUDS 系（AI-Trader / Vibe-Trading）**
- 属于 2025～2026 年新出现的项目，特点是数据源和券商适配器数量扩张很快（尤其 Vibe-Trading 短期内做到 18 个数据源、16 个 broker 适配器，且同时覆盖 A 股/美股/港股），如果这一趋势属实，将是少数"多市场覆盖 + Agent 原生"的项目。
- **需要谨慎之处**：第三方评估（如 Repository Radar、TrendingRepo 等）对其"声称盈利的实盘/回测结果"持保留态度，指出目前主要是单一维护者（bus factor 较低）、且缺乏主流开发者社区（HN/Reddit/Product Hunt）层面的独立验证。**建议仅作为架构灵感来源，暂不作为生产依赖**，需要在正式采用前做更细致的代码审查和实测。

---

## 5. 策略/因子研究社区资源

| 项目 | 说明 | 来源 |
|---|---|---|
| [awesome-quant](https://github.com/wilsonfreitas/awesome-quant) | 老牌 quant 开源资源汇总列表，~28.3k star，按语言（Python/R/C++等）和主题（回测、数据、风险管理等）分类索引了数百个量化相关开源项目，是查找细分工具的最佳起点 | [GitHub](https://github.com/wilsonfreitas/awesome-quant) |
| [QUANTAXIS](https://github.com/yutiansut/QUANTAXIS) | 国内成熟度较高的开源量化框架，支持股票/期货/期权数据、回测、模拟、实盘、多账户的本地化全流程方案，MIT 协议，~10.7k star，围绕它还衍生出 Rust 版核心引擎（QARS2）等子项目生态 | [GitHub](https://github.com/yutiansut/QUANTAXIS) |
| [AKQuant](https://github.com/akfamily/akquant) | AKShare 团队 2026 年新推出的下一代量化回测框架，Rust 核心 + Python 接口，内置 100+ 技术指标、参数网格搜索优化、滚动训练机器学习支持；作为 AKShare 生态延伸值得关注，但截至调研时是较新项目（star 积累有限，需持续观察成熟度） | [GitHub](https://github.com/akfamily/akquant) |
| FactorHub | 个人开发者面向 A 股的因子研究全生命周期平台（创建→验证→回测），主打"因子平台的平民化"，采用适配器模式兼容 AKShare/Tushare/Wind 等多数据源；项目规模和活跃度需要单独核实（GitHub: `cn-vhql/FactorHub`），可作为"因子研究工作流"产品设计的参考案例 | 产品经理社区文章 [woshipm.com](https://www.woshipm.com/share/6353779.html) |
| 聚宽（JoinQuant）/ 优矿（Uqer）风格闭源平台的开源替代 | 国内并**没有**功能对等、维护活跃的"聚宽/优矿开源克隆版"，更现实的路径是用 **QUANTAXIS / vn.py（回测执行）+ AKShare（数据）+ 自建因子研究界面** 组合拼装出类似能力，而非寻找单一现成替代品 | 综合调研判断 |

**结论**：国内量化社区并未形成类似 Zipline/Qlib 那样"一统天下"的单一开源方案，而是呈现"QUANTAXIS/vn.py 做执行层、AKShare 做数据层、各类个人项目（FactorHub/AKQuant 等）做因子研究层"的碎片化生态，需要产品团队自行整合。

---

## 6. 实盘 / 模拟交易接口

| 接口/库 | 覆盖市场 | 语言 | License | 备注 |
|---|---|---|---|---|
| Interactive Brokers（官方 API） | 全球股票/期权/期货/外汇/债券等 150+ 市场 | 官方提供 Python/Java/C++ 客户端 | 官方 API 非开源，但客户端库有开源封装 | 需要本地运行 TWS 或 IB Gateway 客户端，通过 socket 连接，官方原生 API 较繁琐 |
| [ib_async](https://github.com/ib-api-reloaded/ib_async)（原 `ib_insync` 的社区延续） | 同上 | Python | BSD-2-Clause | `ib_insync` 原作者 Ewald de Wit 于 2024 年初去世后，社区在新组织下延续维护，改名为 `ib_async`，是目前官方推荐的 IBKR Python 封装库，异步/同步双模式，Jupyter 友好 |
| [alpaca-py](https://github.com/alpacahq/alpaca-py) | 美股 + 加密货币 | Python | Apache-2.0（官方 SDK） | Alpaca 官方 Python SDK，提供免费的模拟盘（paper trading）账户，REST/WebSocket 皆有，是美股零门槛实盘/模拟盘接入的首选，也是 FinRL-Trading 等项目的默认实盘对接目标 |
| [easytrader](https://github.com/shidenggui/easytrader) | A 股（通过同花顺客户端、迅投 miniQMT 官方量化接口、雪球组合跟踪等） | Python | BSD | 国内个人量化者常用的 A 股实盘/模拟盘接入方案，尤其是对迅投 QMT（miniQMT）官方接口的封装，是目前个人开发者对接国内券商相对成熟、合规风险较低的路径之一 |
| [EasyXT](https://github.com/quant-king299/EasyXT) | A 股（miniQMT 二次封装） | Python | 需核实 | 对 miniQMT/xtquant 的进一步易用性封装，附带回测框架和技术指标库，是个人开发者维护的中小型项目，成熟度和维护活跃度需要单独评估 |
| ccxt（参考架构） | 加密货币 100+ 交易所 | 多语言 | MIT | 如产品未来考虑扩展至加密资产交易，ccxt 的"统一 API 层"设计模式（用适配器模式屏蔽各交易所差异）值得直接借鉴到 A 股/美股多券商适配层的设计中 |

**结论**：
- **美股方向**：Alpaca 是目前对个人开发者最友好的实盘/模拟盘接入方案（免费模拟盘、现代 REST API、官方 SDK 质量高）；如需覆盖更广泛的资产类别或专业交易者需求，再叠加 Interactive Brokers（通过 `ib_async`）。
- **A 股方向**：受限于监管环境，国内目前没有类似 Alpaca 的"互联网原生免费模拟盘"，个人开发者主流路径是通过券商官方的迅投 QMT（miniQMT）量化接口 + `easytrader`/`EasyXT` 这类社区封装库来实现自动化下单，本质仍依赖券商柜台开通量化交易权限，需要产品在设计时明确告知用户"实盘下单需自行完成券商侧的合规开通流程"。

---

## 汇总表格

| 项目名 | 类别 | 语言 | License | 核心用途 | 推荐指数 / 备注 |
|---|---|---|---|---|---|
| Qlib | 回测/研究框架 | Python | MIT | AI 量化研究全流程、因子库、point-in-time 数据引擎 | ⭐⭐⭐⭐⭐ 首选研究平台底座 |
| Zipline-reloaded | 回测框架 | Python | Apache-2.0 | 美股事件驱动回测、Pipeline 因子研究 | ⭐⭐⭐⭐ 美股因子研究可用 |
| Backtrader | 回测框架 | Python | GPL-3.0 | 快速原型回测 | ⭐⭐⭐ 原型验证可用，长期依赖需谨慎（维护停滞） |
| vn.py | 交易执行框架 | Python | MIT | 国内期货/股票实盘交易执行引擎 | ⭐⭐⭐⭐ A 股/期货实盘执行层首选 |
| NautilusTrader | 高性能交易引擎 | Rust+Python | LGPL-3.0 | 高保真回测+实盘一致性架构 | ⭐⭐⭐⭐ 长期架构演进方向，短期接入成本较高 |
| PyAlgoTrade | 回测框架 | Python | 自定义（已归档） | — | ⭐ 不推荐，已停止维护 |
| PyPortfolioOpt | 组合优化 | Python | MIT | 均值方差优化/HRP/Black-Litterman | ⭐⭐⭐⭐⭐ 组合优化模块首选 |
| Riskfolio-Lib | 组合优化/风险分析 | Python | BSD-3-Clause | CVaR/风险平价等高级组合优化 | ⭐⭐⭐⭐ 进阶风险模型可选 |
| alphalens/pyfolio/empyrical (-reloaded) | 因子/业绩分析 | Python | Apache-2.0 | 因子有效性分析、策略业绩报告 | ⭐⭐⭐⭐ 策略诊断报告模块直接复用 |
| cvxportfolio | 组合优化/多期交易 | Python | GPL-3.0（新版） | 凸优化组合再平衡、执行成本建模 | ⭐⭐⭐ 学术严谨但协议对商业化不友好 |
| yfinance | 数据接口 | Python | Apache-2.0 | 美股/全球行情数据（非官方） | ⭐⭐⭐⭐ 美股数据首选，注意稳定性风险 |
| AKShare | 数据接口 | Python | MIT | A股+美股+多资产财经数据 | ⭐⭐⭐⭐⭐ 数据层首选，覆盖面与活跃度俱佳 |
| Tushare（社区版） | 数据接口 | Python | BSD-3-Clause | A 股数据（社区版已停更，需用 Pro 付费服务） | ⭐⭐ 需明确其付费属性，非纯开源方案 |
| baostock | 数据接口 | Python | BSD | 免费 A 股历史数据 | ⭐⭐⭐ 轻量/MVP 阶段可用 |
| OpenBB Platform | 数据聚合平台 | Python | AGPL-3.0 | 多资产数据聚合、AI Agent 原生集成 | ⭐⭐⭐ 功能强大但商业化协议风险需评估 |
| ccxt | 数据/交易接口 | 多语言 | MIT | 加密货币交易所统一 API（架构参考） | ⭐⭐⭐ 架构设计参考价值 > 直接复用价值 |
| FinGPT | AI/LLM 金融模型 | Jupyter/Python | MIT | 金融 LLM 微调（情感分析等） | ⭐⭐⭐ 模型层参考 |
| FinRL / FinRL-Trading (X) | AI/强化学习交易 | Python/Jupyter | MIT / Apache-2.0 | 强化学习择时/交易策略 | ⭐⭐⭐ 研究性强，生产化建议用 FinRL-X |
| FinRobot | AI Agent 投研平台 | Jupyter/Python | Apache-2.0 | 多 Agent 生成个股研究报告 | ⭐⭐⭐⭐ 与"AI 投资顾问"场景高度契合 |
| TradingAgents | AI 多智能体交易框架 | Python | Apache-2.0 | 多空辩论式多智能体决策，LangGraph 编排 | ⭐⭐⭐⭐⭐ 最值得重点研究的 Agent 架构范式 |
| virattt/ai-hedge-fund | AI 多智能体交易框架 | Python | MIT | "投资大师人格"Agent + 综合决策 | ⭐⭐⭐⭐⭐ 产品叙事和交互设计直接可借鉴 |
| HKUDS/AI-Trader、Vibe-Trading | AI Agent 交易基础设施 | Python | MIT | Agent 原生交易平台/个人交易助手 | ⭐⭐⭐ 新兴项目，需持续观察成熟度 |
| awesome-quant | 资源索引 | — | — | 查找细分量化工具的入口 | ⭐⭐⭐⭐ 工具检索起点 |
| QUANTAXIS | 国内量化框架 | Python(+Rust衍生) | MIT | 本地化全流程量化方案 | ⭐⭐⭐ 国内替代方案之一 |
| easytrader / EasyXT | 实盘交易接口 | Python | BSD / 待核实 | A 股 miniQMT 实盘接入封装 | ⭐⭐⭐⭐ A 股实盘对接现实可行路径 |
| Alpaca (alpaca-py) | 实盘/模拟交易接口 | Python | Apache-2.0 | 美股/加密货币实盘+免费模拟盘 | ⭐⭐⭐⭐⭐ 美股实盘/模拟盘首选 |
| Interactive Brokers + ib_async | 实盘交易接口 | Python | BSD-2-Clause（ib_async） | 全球多市场专业级实盘接入 | ⭐⭐⭐⭐ 进阶/全球市场覆盖需求可选 |

---

## 技术选型初步建议

若从零搭建"个人 AI 辅助投资决策平台"的 MVP，建议按以下分层组合开源项目，兼顾开发速度、可维护性与合规风险：

1. **数据层**：以 **AKShare**（A股+美股+多资产、MIT 协议、更新活跃）为主数据源，**yfinance** 作为美股数据的补充/交叉校验；A 股历史数据可用 **baostock** 做轻量兜底。暂不建议直接依赖 OpenBB Platform 作为核心数据底座，除非能接受其 AGPL-3.0 的开源义务或购买商业授权。

2. **研究与回测层**：以 **Qlib** 作为因子研究与模型训练的核心底座（复用其 point-in-time 数据引擎和因子库），策略业绩评估直接复用 **pyfolio-reloaded / empyrical-reloaded / alphalens-reloaded** 三件套生成标准化的策略诊断报告。美股因子策略研究可并行使用 **Zipline-reloaded**。不建议新项目将 Backtrader 作为长期基础设施（维护已停滞），可仅用于快速原型验证。

3. **组合优化层**：**PyPortfolioOpt** 作为默认的组合构建引擎（均值方差、HRP、Black-Litterman），产品成熟后可引入 **Riskfolio-Lib** 支持更专业的风险模型（CVaR/风险平价）满足进阶用户需求。

4. **AI/LLM 智能体层（产品差异化核心）**：重点研究并借鉴 **TradingAgents**（多智能体辩论式决策架构、可解释性强）与 **virattt/ai-hedge-fund**（"投资大师人格"产品叙事、面向个人投资者的交互设计）两个项目的架构思路，二者均为 Apache-2.0/MIT 协议，可直接 fork 二次开发或参考其 Agent 编排方式自研；同时关注 **FinRobot** 的"自动生成个股研究报告"能力，与"个人 AI 投顾"定位高度吻合。**HKUDS 系项目**可持续跟踪但暂不作为生产依赖。

5. **实盘/模拟交易层**：美股方向优先接入 **Alpaca**（免费模拟盘、API 现代化、易接入）；如需覆盖全球市场再叠加 **Interactive Brokers（经 ib_async 封装）**。A 股方向现实可行路径是通过 **easytrader 对接迅投 miniQMT 官方量化接口**，但需要在产品中清晰告知用户"需自行在券商侧完成量化交易权限开通"，这是当前监管环境下无法绕过的合规前提。

6. **架构参考**：无论是否涉及加密货币，**ccxt** 用适配器模式统一封装上百个交易所差异的设计思路，都值得直接应用到本产品的"多数据源/多券商适配层"抽象设计中，为未来横向扩展新数据源、新交易接口预留空间。

7. **协议风险提示**：技术选型阶段需要法务/产品共同确认几个协议风险点——backtrader（GPL-3.0）、cvxportfolio 新版（GPL-3.0）、NautilusTrader（LGPL-3.0）、OpenBB Platform（AGPL-3.0）在闭源商业化产品中的使用边界，避免后期因协议问题被迫重构核心依赖。

> **风险提示**：本文中涉及具体收益率、Sharpe 比率等回测结果的第三方引用（尤其是 AI/LLM 智能体类项目的宣传材料）均未经独立复现验证，仅代表相关项目自我披露或媒体报道内容，不构成任何形式的投资建议，实际选型与产品化前应对关键项目做代码审查、安全评估与效果复现测试。
