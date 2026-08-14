# AlphaSense 产品调研报告

> 调研日期：2026-08-04  
> 范围：AlphaSense（[alpha-sense.com](https://www.alpha-sense.com/)）公开产品定位、内容库、AI 能力、工作流与商业模式。  
> 方法：官方网站、新闻稿、产品文章、Pricing/Help 公开页优先；媒体与第三方评测仅作补充并已标注。  
> 设计用途：为 Alpha（个人 AI 投研辅助平台）提炼可迁移模式与不可照搬边界；**未登录付费产品**，因此不是对登录态 UX、算法或数据新鲜度的验收。

---

## 1. 先给结论

AlphaSense 不是 Magnifi / Danelfin 一类面向个人投资者的「选股/组合助手」，而是面向机构的 **市场情报 + 投研工作流编排平台**：把海量优质文档（券商研报、专家访谈、公告、新闻、内部资料）做成可检索语料，再用领域化 GenAI 把「找证据 → 综合分析 → 产出 deck/模型」串成一条链路。

对 Alpha 最重要的三点：

1. **护城河在内容授权与专家网络，不在聊天界面。** 500M+ 文档、券商研报、Tegus 专家访谈库是付费壁垒；个人产品几乎无法复制这一层。
2. **可迁移的是「可信研究交互范式」：** 句级引用、多文档表格化抽取（Grid）、深度研究的「计划→搜索→推理→报告→审计」、监控告警、对象/项目级 Workspace，以及「研究→可交付物」闭环。
3. **产品定位对照：** AlphaSense = 机构级 *market intelligence / equity research workflow*；Alpha = 个人级 *投研辅助 / 决策过程透明化*。应借其「证据可追溯 + 工作流」设计，而不是模仿其 B2B 内容超市或「投资建议」口吻。

```text
Premium content + Internal content
        ↓
Search / Smart Synonyms / Sentiment
        ↓
Generative Search → Grid / Deep Research / Agents
        ↓
Workspace / Monitoring
        ↓
Work Products（PPT / Excel / decks / memos）
```

---

## 2. 证据等级与读法

| 标记 | 来源 | 可主张的范围 |
| --- | --- | --- |
| **O-01** | [官网首页](https://www.alpha-sense.com/) | 对外定位、内容规模口号、客户叙事 |
| **O-02** | [Market Intelligence 方案页](https://www.alpha-sense.com/solutions/market-intelligence-platform/) | 内容类型、AI 功能清单、行业用例 |
| **O-03** | [Equity Research 方案页](https://www.alpha-sense.com/solutions/equity-research-platform/) | 股权研究能力、客户渗透率口号、内容覆盖数字 |
| **O-04** | [Deep Research 产品文](https://www.alpha-sense.com/resources/product-articles/introducing-deep-research-in-alphasense/)（2025-06-13） | Deep Research 五步流程、耗时、适用场景 |
| **O-05** | [Work Products 新闻稿](https://www.alpha-sense.com/press/alphasense-launches-work-products/)（2026-07-14） | PPT/Excel 助手、SuperAnalyst 方向 |
| **O-06** | [PPT/Excel 产品文](https://www.alpha-sense.com/resources/product-articles/alphasense-powerpoint-excel/)（2026-07-13） | 交付物能力、本地处理安全主张 |
| **O-07** | [Pricing](https://www.alpha-sense.com/pricing/) | 套餐分层（Market / Enterprise）、无公开美元价 |
| **O-08** | [Expert Insights](https://www.alpha-sense.com/platform/expert-insights/) | Tegus 专家库规模与产品叙事 |
| **O-09** | [融资新闻稿 $7.5B](https://www.alpha-sense.com/press/alphasense-raises-350m-at-7-5b-valuation-and-surpasses-600m-in-annual-recurring-revenue/)（2026-06-03） | 估值、ARR、客户数、SuperAnalyst、Gartner 声明 |
| **O-10** | [Tegus 收购收购 PR](https://www.prnewswire.com/news-releases/alphasense-completes-acquisition-of-tegus-302190934.html)（2024-07-08） | 收购金额语境、$650M 融资、$4B 估值 |
| **S** | 第三方评测/媒体（Bloomberg、Reuters 转载、Prospeo、DataToBrief 等） | 竞品对照与「坊间定价区间」；**不能当作官方价目** |
| **I** | 设计/产品推断 | 对 Alpha 的可迁移建议，不是 AlphaSense 功能事实 |

数字在不同官方页之间不完全一致（例如专家访谈「240k / 280k+」、客户「4,000+ / 7,000+」分属不同时点叙事），下文按**具体页面声明**引用，不自行调和为「唯一真值」。

---

## 3. 公司与定位

### 3.1 它是什么

可确认：AlphaSense 自称 **AI market intelligence and workflow orchestration platform**，将领域 AI 与「500M+ premium business documents」结合，服务商业与金融决策（O-01, O-09）。

创始：2011 年由 Jack Kokko（CEO）与 Raj Neervannan（CTO）创立；Kokko 在 Morgan Stanley 投行经历中痛点是手动研究低效（O-07 FAQ）。

总部位于纽约；2024 年收购完成时披露全球约 1,500+ 人、多地办公室（O-10）。

### 3.2 目标用户（不是零售投资者）

官方反复锚定的人群（O-02, O-03, O-04）：

- 买方：对冲基金、资管、PE/VC
- 卖方/投行：股权研究、IB
- 企业：战略、BD、CI、IR、生命科学等业务研究
- 咨询与专业服务

客户渗透率口号（Equity Research 页，O-03）：如「95% of the top consultancies」「90% of the top asset management firms」「88% of the S&P 100」「80% of the top hedge funds」等——属**营销口径**，本调研未独立审计。

2026-06 融资稿称 **7,000+** 全球企业客户，并点名 Adobe、Amazon、Microsoft、Nvidia、Pfizer、Salesforce、J.P. Morgan 等（O-09）。2024-07 Tegus 关闭稿仍写 **4,000+** enterprise（O-10）——反映增长叙事时点差异。

### 3.3 品类坐标

| 品类 | AlphaSense 落点 | 说明 |
| --- | --- | --- |
| 实时行情终端 | 弱 / 非主场 | 与 Bloomberg Terminal 主价值不同（S） |
| 结构化财务数据 | 有（BamSEC / Canalyst 等经由 Tegus 体系） | 补充，非唯一卖点（O-02） |
| 文档检索与情报 | **主场** | 语义搜索 + 研报/专家/公告 |
| GenAI 研究助手 | **主场（近年强化）** | Generative Search / Deep Research / Agents |
| 零售投顾/选股 App | **不是** | 无面向个人投资者的公开订阅价目 |

---

## 4. 内容宇宙（护城河）

### 4.1 官方列举的内容类型

综合 O-01 / O-02 / O-03：

| 内容类型 | 官方表述要点 | 证据 |
| --- | --- | --- |
| 公司文档 | 财报电话会、公司演示、SEC/全球公告、ESG、新闻稿 | O-02 |
| 券商与独立研报 | 1,000+～1,700+ sell-side/independent；含 Wall Street Insights®（偏企业客户的券商研究合集） | O-02, O-03 |
| Expert Insights / Tegus | 专家一对一访谈转录；Expert Insights 页写 **280,000+**；Market Intelligence 页写 **240,000+**；Help 侧常见 **200,000+** 等不同口径 | O-08, O-02 |
| Channel Checks | AI interviewer 访谈的渠道情报，持续更新 | O-03 |
| 新闻 / 行业报告 / 监管 | 新闻、trade journals、regulatory | O-02 |
| 量化财务 | 历史财务与预期、KPI、交易情报、peer sets；Canalyst 模型库（4,000+ models 等） | O-02, O-03 |
| BamSEC | 多公司 SEC 检索、表格与建模辅助（Company Perspectives） | O-02 |
| 内部内容 | Enterprise Intelligence：内部研报、CIM、VDR、邮件/RSS 等与外部同搜 | O-02, O-07 |
| 私有公司 | 私有市场定性/定量；Equity 页写 private company data from **1.4M companies** | O-03 |

首页主张：**500+ million** premium financial and business documents，并点名 Tegus expert transcripts、broker research、filings、private/public financial data、以及 firm internal content（O-01）。

### 4.2 Tegus 收购（内容侧关键事件）

- 2024-06-11：宣布收购 Tegus；同期融资使估值至 **$4B**；交易对 Tegus 估值报道约 **$930M**（O-10 及同期 PR；金额细节以 PR Newswire / Bloomberg 报道为准，S）。
- 2024-07-08：**完成收购**，并关闭 **$650M** 融资（O-10）。
- Tegus 贡献：专家访谈库、私有公司内容、财务工作流工具；历史上还并入 BamSEC、Canalyst（O-10 About Tegus）。

**对 Alpha 的含义（I）：** 机构产品的差异化大量来自「买得到/谈得下的独家语料」，不是模型本身。个人产品应默认建立在**公开可合法获取数据**上，并把「引用来源」做成体验，而不是假装拥有券商/专家库。

---

## 5. 核心能力清单

### 5.1 搜索层（AI 前的底座）

| 能力 | 可确认 | 不能确认 |
| --- | --- | --- |
| **Smart Synonyms** | 扩展同义/业务表述（如 TAM → addressable market）；Help 与方案页均描述 | 同义词表规模、准确率 |
| **Relevancy Algorithm** | 降噪、按「市场研究工作流」排序相关结果（O-02） | 排序公式 |
| **Sentiment Analysis** | NLP 正/负/中性着色；术语级 sentiment change score（O-02）；另有 Sentiment Indices 产品线（新闻稿链出，未深挖） | 指数编制方法与回测 |

### 5.2 Generative Search（对话式研究）

可确认（O-02, O-04）：

- 自然语言提问，从 premium + internal + quantitative 中取证。
- **句级 / snippet 级引用**，可点回原文。
- 支持追问与建议 query。
- 官方强调：相对「仅爬公开网页的通用 chatbot」，其答案锚定在平台优质内容上（O-04 及 GenAI 方案页叙事）。

不能确认：具体底层模型供应商、幻觉率实测、各内容包的默认检索权重。

### 5.3 Generative Grid

可确认（O-02）：

- 对**多文档并行**施加多个 GenAI prompt，输出表格化答案。
- 支持预置模板或自定义；单元格带引用。
- 典型用途：earnings 跟踪、竞品对比、deal room 解析、merger proxy、宏观事件影响等。
- Channel Check 场景有预置 GenGrid，并与 Workflow Agents 入口联动（Help 文章，公开可检索）。

**对 Alpha（I）：** 这是「把非结构化研报变成可比较矩阵」的强范式；个人场景可降级为「多公告/多新闻源 × 固定问题列」的轻量 Grid，无需机构级语料。

### 5.4 Deep Research

可确认（O-04，2025-06-13）：

- 是 Generative Search 的一种 **mode**，而非独立产品。
- 耗时约 **10–30 分钟**，换更深分析。
- 五步：**Planning → Searching & Iterating → Reasoning → Reporting → Reviewing/Auditing**。
- 会做 dozens of searches、过数千候选结果；过程可展示 thinking。
- 输出带 granular in-line citations。
- 目标用户场景：IB、PE、对冲、企业战略、BD、咨询；用例含 M&A screening、idea generation、hypothesis testing、comparative analysis、公司/行业 deep dive。
- 官方对比：通用 deep research 工具往往只有 open web；AlphaSense 强调绑定 **500M+** 平台文档 + 客户自有数据。

### 5.5 Workflow Agents / Automations / Workspaces

可确认（O-03）：

- 预置自动化：company primers、meeting prep、earnings analysis 等。
- **Custom agents**：可按评价标准定制，并可 **daily/weekly 调度**。
- **Workspaces**：围绕项目持久化对话、文件、指令与产出；可接入 deal room、内部会议纪要等（Due Diligence Workspace 等产品文有延伸，本报告未全量展开）。

### 5.6 Monitoring & Collaboration

可确认（O-02, O-03）：

- Dashboard、watchlist、实时 alerts、定期 company/topic snapshot。
- Notebook+、评论协作。
- Table Tools（从 filings 抽表）、Image Search（图内信息）、Snippet Explorer（主题历史提及）。
- Mobile app（Pricing FAQ 提及有移动端；O-07）。

### 5.7 Work Products：从洞察到交付物

可确认（O-05, O-06，2026-07）：

- Generative Search 内直接生成 brief～40 页 board deck；可上传公司模板/风格指南；可用 scheduled agents 产出周期交付物。
- **AlphaSense for PowerPoint**：在 PPT 内查询全库、按模板落页、检查逻辑缺口/过时数据。
- **AlphaSense for Excel**：自然语言改模型且声称不破坏公式依赖；拉取 financials/filings/transcripts/comps 并保留溯源；用研究交叉验证假设。
- 安全主张：**文件本地处理**，不上传/存储客户模型与专有文件到 AlphaSense（O-05, O-06）——属厂商声明，未第三方审计。
- 方向：**SuperAnalyst** —— always-on agent，把监控、研究、交付物更新连成执行层（O-05, O-09）。

### 5.8 集成

可确认（O-02）：Ingestion API；连接器含 Microsoft 365/SharePoint、Box、Google Drive、S3、Egnyte 等。客户案例页提及 Salesforce 等竞品情报场景（O-01）。

---

## 6. 按角色的工作流（官方叙事）

| 角色 | 官方强调的用法 | 证据 |
| --- | --- | --- |
| Equity / 买方研究 | 研报+专家+公告一体检索；earnings prep；thesis 交叉验证 | O-03 |
| IB / PE | M&A screening、buyer profile agent、CIM/VDR、deck 与模型 | O-03, O-04, O-06 |
| 企业 CI / Strategy | 竞品监控、市场机会评估、监管情报、告警 | O-02 |
| 生命科学 | 专家/broker/试验数据综合；payer/监管矩阵 | O-02 |
| 咨询 | 快速行业/公司 ramp、可引用交付物 | O-03 客户引言 |

共同模式：**同一内容底座上，用搜索→生成→监控→交付物插件完成闭环**，而不是「一个聊天框解决所有」。

---

## 7. AI 与信任主张（仅公开说法）

官方反复出现的信任叙事：

1. **Grounding：** 答案来自平台优质内容，而非仅依赖模型预训练网页语料（O-04）。
2. **Citations：** snippet / sentence-level，可点回原文（O-01, O-02）。
3. **「no hallucinations」类营销语**出现在首页（O-01）——应视为**营销主张**，本调研无独立评测佐证；产品文更多使用「grounded / traceable / flag inconsistencies」表述（O-06）。
4. **Enterprise security：** SaaS + Enterprise 可选 Private Cloud；PPT/Excel 本地处理（O-07, O-06）。
5. **Analyst recognition：** 自称 inaugural Gartner Magic Quadrant for Competitive and Market Intelligence Platforms 的 Leader，并在 Ability to Execute 与 Completeness of Vision 上最高定位（O-09，并附 Gartner 免责声明）。

**不能确认：** 实际幻觉率、引用覆盖率、各内容源 license 对零售再分发的限制、模型路由细节。

---

## 8. 商业模式与融资

### 8.1 定价（公开可知）

| 可确认 | 不能确认 |
| --- | --- |
| 需联系销售；灵活 **enterprise-wide** 或 **per-seat**（O-07） | 任何官方美元标价 |
| 两档主套餐叙事：**Market Intelligence** vs **Enterprise Intelligence**；后者含 Internal Content、IT Support、Professional Services、Custom Training、Private Cloud（O-07） | 各 content pack 加价表 |
| 提供免费试用入口（官网多处 “Get Started for Free” / trial） | 试用权限是否含全部 broker/expert 包 |
| 有 product add-ons（Pricing 页有分区，抓取未展开明细） | add-on 价目 |

第三方常给出「约 $10k–$25k/席/年」量级（S，如 DataToBrief 等），**仅供量级直觉，不作采购依据**。

### 8.2 融资与规模（一手新闻稿）

| 时点 | 事件 | 证据 |
| --- | --- | --- |
| 2024-06/07 | 收购 Tegus；$650M 融资；估值 **$4B**；此前披露 ARR 超 $200M（同期媒体） | O-10；S |
| 2025-10 | ARR **$500M**（在 2026-06 稿中回顾） | O-09 |
| 2026-Q1 | ARR 超 **$600M** | O-09 |
| 2026-06-03 | 再融 **$350M**；估值 **$7.5B**；累计融资 well over $1B | O-09 |
| 领投/参投 | Vitruvian、Accenture Ventures、J.P. Morgan AM；新投资人含 D. E. Shaw Ventures 等；Accenture 成首个 strategic channel partner | O-09 |

商业含义（I）：这是高 ARR、高客单价的企业情报基础设施生意；与个人订阅制 AI 投研产品的单位经济模型不在同一赛道。

---

## 9. 竞争格局（简表）

| 玩家 | 相对 AlphaSense | 证据层级 |
| --- | --- | --- |
| **Bloomberg Terminal** | 实时行情、执行、消息网络更强；文档语义检索/专家库非同一主轴；机构常「终端 + AlphaSense」并用 | S |
| **FactSet / CapIQ / LSEG** | 结构化数据、Excel 工作流、组合分析强；文档 GenAI 深度因产品而异 | S |
| **Hebbia** | 更偏「自带文档的推理引擎 / Matrix」；内容聚合弱于 AS | S |
| **通用 Deep Research（OpenAI 等）** | 开放网页强、付费研报/专家库弱；AS 以此作差异化叙事 | O-04 |
| **Magnifi / 零售 AI 投研** | 面向个人账户与自然语言投资任务；无机构内容授权 | 本仓库既有 Magnifi 调研 |
| **国内问财/妙想等** | 中文生态与行情绑定；内容授权结构不同 | 本仓库 `03` |

一句话：**AlphaSense 卖「优质语料上的可审计研究操作系统」；Bloomberg 卖「市场操作系统」；Hebbia 卖「文档推理」；零售 AI 卖「个人决策辅助」。**

---

## 10. 对 Alpha 的含义

### 10.1 建议迁移（Adapt）

| AlphaSense 模式 | Alpha 可转译为 | 可信度要求 |
| --- | --- | --- |
| Snippet-level citations | 所有 AI 结论挂来源片段/字段/计算 | 无来源则标「证据不足」，禁止确定口吻 |
| Generative Grid | 「多文档 × 固定问题」对比表（财报、公告、新闻） | 单元格可下钻原文；区分事实/推断 |
| Deep Research 五步可见 | 长任务展示计划→检索→推理→报告→引用审计 | 展示研究计划且用户可改范围 |
| Monitoring / alerts | 自选标的与主题的变更推送 | 标明数据时点与来源类型 |
| Workspace / 项目上下文 | 围绕标的或研究问题的持久工作区 | 上下文可见、可移除 |
| Research → deliverable | 导出结构化笔记/简报（非假装机构 deck 工厂） | 导出物带引用附录 |
| Sentiment 着色 | 可选的语气/立场标注 | 说明是启发式，非预测分数 |

### 10.2 明确不要照搬（Do not copy）

| 不要照搬 | 原因 |
| --- | --- |
| 券商研报 / Tegus 级专家库作为核心卖点 | 授权与成本壁垒；个人产品不可得 |
| 「no hallucinations」绝对话术 | 合规与诚实性风险；与既有 AI-washing 警示一致（见 `00-overview`） |
| 机构客单价与 Enterprise-only 内部知识库形态 | 用户与销售模型不同 |
| 把 GenAI 输出写成可执行买卖建议 | 触发投顾/咨询牌照风险 |
| 黑箱「竞争力/信心指数」当投资信号主界面 | 除非公式与数据可审计 |
| 假装覆盖「500M 文档」 | 虚假宣传；应诚实展示实际数据覆盖 |

### 10.3 与 Magnifi 调研的关系（I）

- Magnifi：零售侧 **对象页 + 自然语言任务 + 组合情境**（见 `06`/`07`）。
- AlphaSense：机构侧 **内容底座 + 可引用合成 + 研究到交付物**。
- Alpha 较稳的合成路径：**Magnifi 式对象工作台 + AlphaSense 式证据与长程研究纪律**，数据层用公开源，交互层强调可审计。

---

## 11. 证据边界（未付费登录故未知）

以下均**不能**在本轮确认：

1. 登录后真实 IA、默认首页、权限包差异（Market vs Enterprise 实际内容开关）。
2. Generative Search / Deep Research / Grid 的真实延迟、失败模式、引用点击体验。
3. 各 broker / expert 包的实际覆盖清单与延迟。
4. 官方精确席位价格与合同条款。
5. SuperAnalyst 是否已 GA 或仍属愿景（2026-06/07 文案偏「引入/奠基」）。
6. PPT/Excel add-in 在真实合规环境中的本地处理实现细节。
7. 对个人投资者是否存在可用的自助订阅 SKU（公开 Pricing 指向销售与企业套餐）。

若下一步要加深：需要试用账号做**只读 UX 走查**（对齐 `06-magnifi` 方法），或把本报告结论写回 PRD「竞品与模式」附录。

---

## 12. 来源附录

### 官方

1. https://www.alpha-sense.com/
2. https://www.alpha-sense.com/solutions/market-intelligence-platform/
3. https://www.alpha-sense.com/solutions/equity-research-platform/
4. https://www.alpha-sense.com/solutions/generative-ai-industry-company-research/
5. https://www.alpha-sense.com/platform/expert-insights/
6. https://www.alpha-sense.com/pricing/
7. https://www.alpha-sense.com/resources/product-articles/introducing-deep-research-in-alphasense/
8. https://www.alpha-sense.com/resources/product-articles/alphasense-powerpoint-excel/
9. https://www.alpha-sense.com/press/alphasense-launches-work-products/
10. https://www.alpha-sense.com/press/alphasense-raises-350m-at-7-5b-valuation-and-surpasses-600m-in-annual-recurring-revenue/
11. https://www.prnewswire.com/news-releases/alphasense-completes-acquisition-of-tegus-302190934.html
12. https://www.prnewswire.com/news-releases/alphasense-to-join-forces-with-tegus-increases-latest-valuation-to-4b-302169502.html

### 第三方（仅补充）

13. Bloomberg：AlphaSense $4B 融资报道（2024-06）
14. Reuters/CNA：AlphaSense $7.5B 融资报道（2026-06）
15. DataToBrief / Prospeo / Marvin Labs 等 2026 竞品对照文（定价与定位为二手）

---

## 13. 一页纸摘要

| 维度 | 要点 |
| --- | --- |
| 定位 | 机构市场情报 + AI 投研工作流，非零售选股 |
| 壁垒 | 内容授权（研报/专家/私有）+ 企业内知识整合 |
| AI 栈 | Search → Generative Search / Grid / Deep Research → Agents → Work Products |
| 信任设计 | 引用、本地处理交付物、企业安全分层 |
| 商业 | 定制企业订阅；2026 披露 ~$600M ARR、估值 $7.5B |
| Alpha 借鉴 | 引用、Grid、可见长研究、监控、项目工作区 |
| Alpha 拒绝 | 假装独家语料、绝对零幻觉话术、输出买卖指令 |
