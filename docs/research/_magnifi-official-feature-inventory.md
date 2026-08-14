# Magnifi 当前功能模块：官方一手资料可核验清单（工作草稿）

> 调研日期：2026-08-04  
> 用途：为 Magnifi UX 全量走查建立“功能事实底稿”，供主报告引用；**不替代登录态页面证据**。  
> 资料标准：仅列 Magnifi 自己的官网、产品/定价页、官方 FAQ 或官方新闻稿。对旧 FAQ（2023）单独降级为“历史官方说明”，不能用来证明 2026 年的屏幕布局、导航名称、权限或流程仍完全不变。

## 读法与证据等级

- **A｜当前产品页**：当前官网/产品/定价页的能力说明；能证明产品公开宣称提供该类能力，不能单独证明具体 UI、入口、算法或所有套餐都可用。
- **B｜官方新闻/学习页**：Magnifi 自己发表的说明；能补充定位或公开能力，可能含营销性表述，不能当成独立效果验证。
- **C｜历史官方 FAQ（2023-05）**：可验证过去的具体业务边界与操作存在；必须再由当前实测确认是否仍在现版中。
- **未证实**：未在本轮官方公开资料中找到足以支撑“当前存在/如何工作”的材料。它不是“不存在”的结论。

## 功能总览：按当前登录态导航映射

登录态走查可见的导航为 Conversations、Dashboard、Notifications、Investments、Research、Search、Trade、History；这些名称来自当前已授权会话的界面观察，**不在本文件作为官方公开资料主张**。下表只回答：公开官方资料对其背后能力支持到什么程度。

| 登录态模块/工作面 | 可核验的产品能力 | 证据等级 | 官方证据 | 不能由官方资料确认的部分 |
| --- | --- | --- | --- | --- |
| **AI 对话 / Conversations** | Magnifi 公开将自己定位为 AI investing assistant；当前产品页宣传“个性化 AI financial assistant”，可对话并提供与目标相符的洞察、策略和指导。当前 Pricing 还按可问的自然语言任务罗列 scenario、forecast、outlook、research、benchmark、goal、dividends、risk、fees/exposure 等。旧 FAQ 说明过去登录后可打开 Assistant、获取市场更新、问投资问题、创建/获取组合更新。 | A + C | [Magnifi Personal](https://magnifi.com/magnifi-personal)；[Pricing](https://magnifi.com/pricing)；[FAQ, p.1](https://static.magnifi.com/Documents/FAQ.pdf) | 当前对话是否叫 Conversations；是否有全局常驻输入框、`My Asks`、按钮语义、上下文自动带入规则、会话存储/删除机制、模型/数据源。 |
| **Dashboard** | 当前产品页可核验“账户统一追踪”“实时组合洞察”；Free 级别列有 holdings、fees、risk 的基础组合分析。 | A | [Magnifi Personal](https://magnifi.com/magnifi-personal) | 当前 Dashboard 的卡片布局、热力图、市场条、新闻、提醒、指标定义/刷新频率、点击后跳转、是否所有用户可见。 |
| **Notifications** | 当前 Premium 描述有每周摘要、health-check score follow-up；当前产品页写有自动化进度更新与绩效摘要。 | A | [Magnifi Personal](https://magnifi.com/magnifi-personal) | 当前 Notifications 页面是否承载这些内容；实时提醒类型、触发阈值、渠道、频率、可配置性和已读/归档状态。 |
| **Investments / 账户与持仓** | 可管理多个账户（401(k)、IRA、brokerage）于一处；Pricing 枚举了账户总览、组合表现、risk/exposure、holdings/security details、virtual portfolios/simulation 等。可连接外部账户，以查看跨账户费用、风险和配置等问题。旧 FAQ 明确说明过去可从 My Investments 查看证券及银行交易记录、可建立 watchlist。 | A + B + C | [Magnifi Personal](https://magnifi.com/magnifi-personal)；[Pricing](https://magnifi.com/pricing)；[官方新闻稿：连接资产与跨账户问答](https://magnifi.com/learn/users-link-over-500M-in-assets-to-magnifi)；[FAQ, pp.3-4](https://static.magnifi.com/Documents/FAQ.pdf) | 当前 Accounts / Holdings / Virtual Portfolios / Watchlist 标签及其每一个功能；持仓表/热力图切换、字段、同步机制；外部账户覆盖的机构范围和更新时延。 |
| **Portfolio analysis / 风险管理** | 当前公开功能包括：组合中的风险与机会洞察、基础 holdings/fees/risk 分析；Premium 可提供 advanced risk analytics、dividend breakdown、portfolio health score 相关指导。 | A | [产品页](https://magnifi.com/product)；[Magnifi Personal 的 membership 对照](https://magnifi.com/magnifi-personal) | 健康分的公式、具体风险因子、阈值、数据来源、回测/预测方式；“推荐”是否可执行或是否适用于所有账户。 |
| **Scenario / Forecast / 决策支持** | Premium 当前页面明确列有 scenario testing、portfolio impact assessments、predictive modeling、forward-looking insights、personalized investment guidance / decision intelligence。Pricing 还把 what-if/hypothetical、position forecast、holdings overlap、weekly recap 等列为自然语言任务。 | A | [Magnifi Personal 的 membership 对照](https://magnifi.com/magnifi-personal)；[Pricing](https://magnifi.com/pricing) | 当前入口属于 Research 还是 Dashboard；情景变量、预测方法、置信度、假设、输出是否可导出/可复跑；免费用户可否看到预览。 |
| **Research** | 当前产品页将 Research 定义为将复杂数据和新闻提炼为关键洞察，以理解市场情绪及可能方向；Premium 还列有 licensed and proprietary research integrations。 | A | [产品页](https://magnifi.com/product)；[Magnifi Personal](https://magnifi.com/magnifi-personal) | 当前 Research 页面的信息架构、研究来源清单、引文/原文定位、是否有笔记/项目空间、研究如何与持仓或对话关联。 |
| **Search / 发现新标的** | 当前产品页称 AI-powered、data-driven 的自然语言搜索可发现新机会；旧 FAQ 说明过去可在 15,000+ stocks and funds 中查找/购买；官方学习页称可使用语义搜索发现、比较、购买股票、ETF、共同基金。 | A + C | [产品页](https://magnifi.com/product)；[FAQ, p.1](https://static.magnifi.com/Documents/FAQ.pdf)；[官方学习页](https://magnifi.com/learn/improving-your-personal-finances-saving-vs-investing) | 当前 Search / Saved Search 的页面/保存模型；筛选器、排序/比较能力、结果数、候选纳入逻辑、引文规则；自然语言如何解析为结构化条件。 |
| **Trade / 下单及资金** | 当前产品页公开称可零佣金交易股票和 ETF。历史 FAQ 说明当时可交易股票、ETF、共同基金、closed-end funds；不支持 options/futures；可在市场时段交易；可连接银行、入金、提款、转仓，且有购买力与交易历史说明。 | A + C | [Magnifi Personal](https://magnifi.com/magnifi-personal)；[FAQ, pp.2-4](https://static.magnifi.com/Documents/FAQ.pdf) | 当前 Trade 具体下单流程、支持证券范围、资格/地区限制、订单类型、风险校验、账户开通要求、成交/撤单/失败状态；不应由“AI 可给建议”推断“AI 会自动下单”。 |
| **History / 历史记录** | 历史 FAQ 可确认过去 My Investments 有安全交易及银行交易 history。 | C | [FAQ, p.3](https://static.magnifi.com/Documents/FAQ.pdf) | 当前名为 History 的导航具体保存的是对话、研究、交易或全部活动；搜索/筛选/保留期限/删除与导出规则。 |
| **Watchlist / Saved objects** | 历史 FAQ 说明可通过证券页面的 eye 图标加入 watchlist，且有独立 watchlist 路径。 | C | [FAQ, p.4](https://static.magnifi.com/Documents/FAQ.pdf) | 当前 Watchlist 的入口、是否支持多个列表、AI 是否引用它、是否等同 Saved Search/保存的问题。 |
| **Goals / progress** | 当前产品页宣称可以监测财务目标并自动给出进度更新和绩效摘要；产品页 FAQ 以 retirement、home down payment、college fund 等作为目标例子。 | A | [Magnifi Personal](https://magnifi.com/magnifi-personal)；[产品页 FAQ](https://magnifi.com/product) | 当前目标创建、目标与账户/策略/提醒的绑定、是否可共享或编辑、目标达成预测方法。 |
| **Education** | 官方长期表述 Magnifi 可帮助用户学习投资；当前公开的 Learn 内容是公开教育内容库。 | B + C | [FAQ, p.1](https://static.magnifi.com/Documents/FAQ.pdf)；[Magnifi Learn](https://magnifi.com/learn/category/ai-investment-research) | 登录态 `Education` 页面是否与公开 Learn 相同；是否按用户组合、经验或当前提问个性化；是否有课程进度。 |

## 可确认的 UX 架构事实（仅限能力层）

### 1. 输入并不是唯一体验表面

官方公开材料同时宣称自然语言搜索/个性化 AI assistant，以及账户追踪、组合分析、情景、预测、研究和交易。因此能稳妥得出的产品架构判断是：**自然语言意图层与投资对象/分析/执行能力层并存**，而非只有聊天问答。[产品页](https://magnifi.com/product) / [Magnifi Personal](https://magnifi.com/magnifi-personal)

但“自然语言栏是否全局常驻、从哪个页面调用何种组件”属于当期界面事实，应由登录态走查与截图证明，不能从营销文案倒推。

### 2. 个性化依赖于已连接账户这一显式上下文

官方说明支持把多个外部账户聚合到 Magnifi，并公开举例让 AI 回答跨账户的费用、行业暴露和指数对比等问题。[官方新闻稿](https://magnifi.com/learn/users-link-over-500M-in-assets-to-magnifi) 这支持“已授权账户是回答上下文”的判断；但不支持“系统会把每次历史问题、偏好或所有私人资料自动带入每一个回答”的更强主张。

### 3. 分析与交易应被视为分离但相邻的能力

官网将 portfolio analysis、scenario/forecast、research 与 commission-free trading 同时列出；而旧 FAQ 给出具体交易资产范围和业务流程。这支持将其描述为“从洞察到可交易能力的同一产品”，不支持将其描述成“AI 自动执行交易”。目前公开资料没有足够的当前证据说明 AI 对话如何精确交接到订单确认、风控或人工确认页。

## 全量走查时应逐项补证的空白

以下是后续登录态 UX 走查最应截图/记录的缺口。它们不宜靠网站宣传或旧 FAQ 补写。

1. 每个导航工作面的**首页状态、空状态、加载/错误状态、权限/升级状态**。
2. AI 输入：自由输入、附件/对象引用、投资快捷入口、My Asks、发送前后的上下文提示和取消/停止机制。
3. Conversations 与 History：两者对象模型是否不同；保存、重命名、检索、删除、恢复、隐私设置如何呈现。
4. Dashboard：提醒的可操作性、市场/新闻/持仓点击之后的跳转，以及数据口径、更新时间。
5. Investments：账户连接、同步、手动资产/虚拟组合、watchlist、热力图/表格、筛选和每行操作。
6. Research：研究来源、引文是否可展开到原文、是否显示资料日期、是否能保存研究对象/导出。
7. Search：提示词、引导式搜索、已保存搜索、结果表、比较、筛选与编辑列如何构成一个可复访的工作流。
8. Trade：只走到**订单预览/确认前**；记录由研究/搜索到交易的上下文交接，以及任何 suitability、风险、合规与最终确认界面；不提交订单。
9. Notifications：类别、触发原因、频率、未读/已读、跳转回原对象、偏好设置。
10. 跨工作面：同一个标的/组合/问题在 Dashboard、Search、Research、Trade、History 中的身份与上下文是否连续。

## 来源与时效

1. Magnifi, [Product](https://magnifi.com/product), accessed 2026-08-04.（当前公开能力页）
2. Magnifi, [Magnifi Personal / pricing & feature comparison](https://magnifi.com/magnifi-personal), accessed 2026-08-04.（当前公开能力与套餐页）
3. Magnifi, [Users link over $500M in self-directed assets](https://magnifi.com/learn/users-link-over-500M-in-assets-to-magnifi), 2023-11-28, accessed 2026-08-04.（官方新闻稿）
4. Magnifi, [Pricing](https://magnifi.com/pricing), accessed 2026-08-04.（当前官网套餐/能力枚举）
5. Magnifi, [Improving Your Personal Finances: Saving vs. Investing](https://magnifi.com/learn/improving-your-personal-finances-saving-vs-investing), 2023-06-23, accessed 2026-08-04.（官方学习页；其中的产品描述不等同于当前 UI 证据）
6. Magnifi, [Magnifi Assistant FAQs](https://static.magnifi.com/Documents/FAQ.pdf), 2023-05-03, accessed 2026-08-04.（历史官方说明，功能/业务边界需复核）
7. Magnifi, [AI Investment Research](https://magnifi.com/learn/category/ai-investment-research), accessed 2026-08-04.（公开教育内容入口）
