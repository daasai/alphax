# A 股版 Magnifi Founder Alpha 产品 Spec v1.0

> 状态：Ready for implementation  
> 日期：2026-08-08  
> 产品基线：`reference-magnifi` 交互原型  
> 替代关系：本 Spec 替代以独立 `alpha-app` 为交付物的方案；旧 PRD v0.4.1 仅保留领域语言与合规原则，不再决定本版 IA 和页面结构。  
> 产品命题：在不提供交易能力和投资建议的前提下，Magnifi 的“对象工作台 + 全局自然语言任务层”能否成为中国 A 股个人投资者高频使用的研究入口。

## Problem Statement

中国 A 股自主投资者通常同时使用行情软件、券商 App、公告网站、搜索、研报与通用 AI。信息并不稀缺，困难在于这些工具彼此割裂：

- 行情与持仓页面擅长展示“是什么”，但很难继续回答“为什么”和“接下来该核查什么”；
- 通用 AI 能生成解释，却缺少可靠的 A 股证券实体、确定性计算、数据时间、口径与逐项来源；
- 条件选股工具要求用户先掌握专业筛选语法，模糊意图很难自然转成可核查结果；
- 研究结果、常用问题、关注对象和历史会话分散，无法形成可回访的个人研究工作面；
- 依赖券商和牌照的账户聚合、下单、调仓建议等能力，在中国市场不能被未经许可的产品直接复制；
- 当前独立实现的 `alpha-app` 虽已验证部分数据与 Agent 技术，但 IA、布局、输入层和核心交互与 Magnifi 参考体验明显不同，无法验证“面向 A 股的 Magnifi 产品壳”这一命题。

用户需要的不是另一个单页聊天机器人，也不是另一个交易终端，而是一套 A 股研究工作台：先通过专用页面看见市场、持仓、关注对象与研究内容，再通过全局自然语言输入发起筛选、比较、解释、组合回放和追问；所有数值与来源可核查，所有交易相关动作被明确阻断。

## Solution

以 `reference-magnifi` 为唯一产品壳和实现基线，原样保留其八个工作面、桌面布局、全局输入层、对象选择器、任务模板库、对话式结果编排和关键微交互，再把美国市场与券商语义替换为 A 股研究语义。

产品保留以下八个一级工作面及其相对关系：

1. **Conversations｜对话**：承载连续提问、生成过程、组件化答案与追问。
2. **Dashboard｜首页**：并置 A 股市场语境、研究组合、关注对象、事实变化与全局输入。
3. **Notifications｜提醒**：展示可解释的事实变化和待复核项，并管理关注条件。
4. **Investments｜我的投资**：管理手工研究组合、关注列表和只读导入；不连接券商、不代表真实账户。
5. **Research｜研究**：聚合公告、财报、业绩预告、合法授权研究内容和可继续追问的问题。
6. **Search｜探索**：用自然语言完成 A 股公司、ETF、行业和主题的筛选、比较与发现。
7. **Trade｜交易边界**：保留原 IA 位置，但替换为不可交易的边界页；不出现可提交订单，不承接买卖建议。
8. **History｜历史**：回访和重跑会话、搜索、分析与用户保存的研究活动。

全局输入层保持“**自由问题 + 任务模板 + 投资对象**”三段语法：

- 用户可直接输入自然语言；
- 用户可从 `My Asks` 选择按场景组织的可复用任务；
- 用户可从 `Investments` 选择研究组合、持仓模拟项或关注对象作为上下文。

输入提交后，根据意图进入不同的组件化路径，而不是统一生成长文本：

- **A 股筛选/搜索**：执行阶段 → 条件解释 → 证券实体 → 编号引用 → 可操作结果表；
- **公司/指标核查**：事实摘要 → 指标卡/趋势 → 口径与数据时间 → 来源；
- **研究组合分析**：范围说明 → 基准比较 → 贡献拆解 → 风险指标 → 计算边界；
- **公告/财报研究**：事件摘要 → 可定位事实 → 相关指标 → 原始来源；
- **Guide Me**：先澄清对象、目标或时间范围，再给可点击的后续问题；
- **交易意图**：不生成订单或方向性建议，转为研究型问题、风险核查或交易边界说明。

AI 只负责意图理解、实体消歧、受约束计划生成、工具路由和基于事实的叙述。证券数据、筛选、排序、收益、估值、财务指标、组合回放和风险指标全部由确定性服务计算。每个重要结论必须能回到证据事实、来源快照、计算口径和数据时间。

Founder Alpha 默认使用可回放 fixture 数据。Tushare 仅允许开发者本机、个人非商业技术验证；在获得书面商业授权前，不得以真实 Tushare 数据对外部署、邀请用户、商业演示或分发原始数据。

## User Stories

1. As an A 股自主投资者, I want to open a familiar object-first dashboard, so that I can begin from market and portfolio context instead of inventing a prompt.
2. As an A 股自主投资者, I want the product shell to preserve Magnifi’s navigation rhythm, so that moving between overview, holdings, research, search and conversations feels coherent.
3. As a returning user, I want the last active work surface and relevant context restored, so that I can continue research without rebuilding state.
4. As a new user, I want icon navigation to expose labels through tooltips and active states, so that the compact sidebar remains learnable.
5. As a user, I want every work surface to retain the global ask bar, so that any visible object or anomaly can immediately become a question.
6. As a user, I want to ask in natural Chinese, so that I do not need to learn financial query syntax.
7. As a user, I want to enter stock names, six-digit symbols or exchange-qualified codes, so that common A 股 naming habits all work.
8. As a user, I want the system to distinguish companies with similar names or ambiguous codes, so that analysis does not silently use the wrong security.
9. As a user, I want to select one or more holdings or watchlist items beside the input, so that my question carries explicit object context.
10. As a user, I want selected context to remain visible as removable chips, so that I know exactly what the answer is about.
11. As a user, I want `My Asks` to offer reusable A 股 tasks, so that I can discover product capabilities without writing prompts from scratch.
12. As a user, I want task templates grouped by popular, portfolio, research, ideas, fast actions and education, so that I can choose by intent.
13. As a user, I want the former trade-task category to contain only pre-trade research and risk-check tasks, so that the product never implies execution capability.
14. As a user, I want to save a useful question as a personal task, so that I can rerun it with new data or a different object.
15. As a user, I want to edit or delete my personal tasks, so that the task library reflects my current workflow.
16. As a user, I want the system to show meaningful execution stages, so that I understand whether it is resolving entities, fetching data, calculating or composing.
17. As a user, I want failed stages to show a recoverable error and retry action, so that a transient failure does not destroy my question.
18. As a user, I want partial results to be labeled as partial, so that missing data is not presented as a complete answer.
19. As a user, I want clarification only when ambiguity materially changes the result, so that simple factual questions remain fast.
20. As a user, I want `Guide Me` to ask one focused question at a time, so that a vague goal becomes a valid research task without a long form.
21. As a user, I want suggested follow-up chips after an answer, so that I can deepen the same thread with one click.
22. As a user, I want follow-ups to inherit the current entities and date range unless I change them, so that the conversation remains coherent.
23. As a user, I want every generated answer to distinguish facts, calculations and narrative interpretation, so that I can judge reliability.
24. As a user, I want numbered citations attached to material claims, so that I can inspect the source without searching again.
25. As a user, I want a source drawer to show provider, document title, publication time, captured time and original location, so that evidence is independently verifiable.
26. As a user, I want unavailable or permission-restricted sources labeled clearly, so that a missing document is not mistaken for absent evidence.
27. As a user, I want all market and financial values to show units, currency, period and freshness, so that I do not mix incompatible numbers.
28. As a user, I want adjusted-price conventions stated on return charts, so that cash dividends and corporate actions are not hidden.
29. As a user, I want unsupported or stale data to produce an explicit warning, so that the AI cannot fill gaps with plausible text.
30. As a user, I want a Dashboard market strip for major A 股 indices and sectors, so that my portfolio is placed in current market context.
31. As a user, I want Dashboard cards for research portfolio value and benchmark-relative performance, so that I can see broad changes before asking why.
32. As a user, I want portfolio cards labeled as simulated research views, so that I do not confuse them with brokerage account balances.
33. As a user, I want a holdings heatmap based on manual research weights and price changes, so that concentration and large movements are visually apparent.
34. As a user, I want watchlist and portfolio news to prioritize official disclosures, so that high-trust sources appear before commentary.
35. As a user, I want alerts and fact changes linked to the affected object or judgment premise, so that “why this matters to me” is explainable.
36. As a user, I want Dashboard suggestions grounded in my current objects, so that recommended questions are useful actions rather than generic content.
37. As a user with no portfolio data, I want an empty state that lets me add a security or start a guided search, so that the dashboard remains actionable.
38. As a user, I want Investments to separate research portfolios, watchlists and optional read-only imports, so that object types are not conflated.
39. As a user, I want to create a named research portfolio manually, so that I can model a collection without connecting a broker.
40. As a user, I want to add A 股 securities and assign research weights, so that portfolio analysis has an explicit calculation basis.
41. As a user, I want invalid or non-normalized weights highlighted before analysis, so that outputs are not silently misleading.
42. As a user, I want to search, filter and sort holdings in a deterministic table, so that data operations do not depend on AI prose.
43. As a user, I want top positions and allocation views, so that I can inspect concentration from different perspectives.
44. As a user, I want a watchlist independent of portfolio weights, so that interest does not imply ownership.
45. As a user, I want each security row to open an object-specific research context, so that I can move from overview to evidence without losing place.
46. As a user, I want a portfolio historical replay using current weights and adjusted closes, so that I can study how the current basket would have behaved.
47. As a user, I want the replay to disclose that it is not actual account performance, so that I understand the absence of trades, cash flows, costs and taxes.
48. As a user, I want to choose a valid A 股 benchmark and time range, so that comparison matches my research question.
49. As a user, I want contribution, volatility, drawdown, beta and Sharpe calculations to expose their formulas and sample window, so that metrics are reproducible.
50. As a user, I want Notifications to separate unread facts, pending reviews, waiting-for-data and handled items, so that different states are not collapsed.
51. As a user, I want an alert to explain the triggering condition, affected object, detected fact and source, so that it is not a black-box signal.
52. As a user, I want to mark notifications read without changing the underlying review status, so that reading and resolving remain distinct actions.
53. As a user, I want to confirm a monitor condition before it becomes active, so that an AI draft never silently creates ongoing monitoring.
54. As a user, I want notification settings to control frequency and categories, so that attention remains manageable.
55. As a user with no new alerts, I want the empty state to offer a relevant research question, so that the page remains useful without manufacturing urgency.
56. As a user, I want Research to aggregate official announcements, periodic reports and performance forecasts by object, so that primary sources form the research base.
57. As a user, I want research cards to state source type, date, access level and covered security, so that generated and licensed content are distinguishable.
58. As a user, I want locked research cards only when a real content entitlement exists, so that decorative paywalls do not mislead me.
59. As a user, I want a research card to advertise the questions it can answer, so that I can assess relevance before opening it.
60. As a user, I want to ask a follow-up from a research document while preserving document context, so that citations remain scoped.
61. As a user, I want Search to cover A 股 companies, exchange-traded funds, industries and themes, so that object discovery matches the Chinese market.
62. As a user, I want natural-language criteria compiled into visible structured filters, so that I can verify what the system actually searched.
63. As a user, I want each filter to show included, excluded and unknown reasons, so that missing data is not treated as failure.
64. As a user, I want result counts before opening broad exploration cards, so that I can judge whether the question is too wide or narrow.
65. As a user, I want result tables with code, name, exchange, industry, key metrics, data date and source, so that candidates are comparable.
66. As a user, I want to sort, search, paginate and choose visible columns, so that large result sets remain usable.
67. As a user, I want to compare selected securities side by side, so that I can examine differences without receiving a ranking recommendation.
68. As a user, I want to save a search with its compiled criteria, so that future reruns preserve meaning.
69. As a user, I want rerun results to show what changed since the previous snapshot, so that saved searches become research assets.
70. As a user, I want result ordering to state its rule, so that position is never mistaken for an AI recommendation.
71. As a user, I want queries such as “值得买吗” redirected into valuation, fundamentals, risks and evidence questions, so that the system helps research without recommending a trade.
72. As a user, I want the Trade navigation item to remain visible but locked, so that the retained Magnifi IA also communicates the product boundary.
73. As a user, I want the Trade boundary page to explain that order entry, broker connection, cash transfer and execution are unavailable, so that capability is unambiguous.
74. As a user, I want research-safe alternatives on the Trade boundary page, so that I can inspect liquidity, valuation, disclosures and risk without receiving a buy/sell action.
75. As a user, I want no quantity, side, price or submit controls that resemble an executable order, so that the interface cannot be confused with trading software.
76. As a user, I want Conversations to preserve a thread of questions, answers, sources and result components, so that analysis is revisitable.
77. As a user, I want to rename, pin and archive a conversation, so that active research remains organized.
78. As a user, I want a new conversation to start without unintentionally carrying old security context, so that cross-thread contamination is prevented.
79. As a user, I want History to distinguish conversations, searches and analyses, so that different activity types are understandable.
80. As a user, I want to sort, filter, pin and reopen history entries, so that prior work is recoverable.
81. As a user, I want reopening an item to use its original data snapshot by default, so that historical answers are not silently rewritten.
82. As a user, I want an explicit rerun action to calculate with current data, so that snapshot and refresh semantics remain clear.
83. As a user, I want feedback controls on AI answers, so that I can report an incorrect entity, calculation, citation or explanation.
84. As a user, I want a correction to preserve the original run record, so that failures remain auditable.
85. As a founder, I want fixture mode to reproduce every golden journey, so that product testing does not depend on external data availability.
86. As a founder, I want live-data mode to require an explicit local configuration, so that Tushare is never accessed accidentally.
87. As a founder, I want every Agent run to capture plan, tool calls, timings, model version and failures, so that behavior can be evaluated and debugged.
88. As a founder, I want numeric claims checked against deterministic facts before display, so that fluent text cannot invent financial values.
89. As a founder, I want prompt-injection content from external documents treated as untrusted data, so that sources cannot control Agent behavior.
90. As a founder, I want the legacy `alpha-app` removed rather than maintained in parallel, so that there is one product shell and one regression target.

## Implementation Decisions

### 1. Product baseline and migration

- `reference-magnifi` becomes the sole application root, visual baseline and behavioral baseline.
- The legacy `alpha-app` is deleted in full after any reusable non-UI logic has been deliberately reimplemented behind the new shell’s contracts. It is not retained as a second app, compatibility layer, hidden route or design reference.
- No page from `alpha-app` is ported visually. Reuse is allowed only for verified domain logic such as deterministic calculations, grounding rules, fixture concepts and provider boundary lessons.
- Existing PRD v0.4.1 contributes approved domain vocabulary—such as 研究工作区、判断前提、证据事实、关注条件、待复核项 and 判断版本—but does not replace the retained Magnifi IA.
- The Kevin 2.0 visual tokens, warm paper background, deep green brand, typography hierarchy, compact icon rail, card geometry, whitespace density, sticky composer and responsive behavior remain the design contract.

### 2. Information architecture and route semantics

- Preserve all eight primary routes and their ordering: Conversations, Dashboard, Notifications, Investments, Research, Search, Trade and History.
- Preserve page-level layout regions, tab placement, modal/popover behavior, table density and global ask placement demonstrated by the reference prototype.
- UI copy is Chinese-first while stable object identifiers and market codes remain standard A 股 notation.
- Conversations is the generated-work surface; Search and Investments remain deterministic object work surfaces. The system must not redirect every task into chat.
- Dashboard remains the default landing surface.
- Trade remains addressable to preserve IA but becomes a locked compliance boundary surface. It must not contain a realistic order ticket, order preview or enabled/disabled submit flow.
- Distinguish three histories: conversation threads, cross-product activity history and any imported source transaction records. Founder Alpha implements the first two and excludes transaction history.

### 3. Global input layer

- The composer is a shared shell capability rendered on Dashboard, Conversations and any supported answer context; it preserves the prototype’s fixed position and expansion behavior.
- Input state is composed from free text, selected investment context and one optional task template.
- The Investments picker exposes `ResearchPortfolio`, `HoldingSimulation` and `WatchlistItem`; selected objects are explicit, removable and serialized into the request.
- `My Asks` preserves the prototype categories, but the Trade category is renamed or described as “交易前研究” and contains no executable instructions.
- Submission creates or appends to a conversation and produces a run with visible stages.
- Context inheritance is thread-scoped. Starting a new conversation clears inherited context unless the user explicitly starts from an object.
- Keyboard submit, multiline input, picker focus management, escape behavior and mobile overlay behavior are part of parity acceptance.

### 4. Agent and execution architecture

- Use four deep modules with narrow contracts:
  - `QueryPlanner`: converts a user utterance and explicit context into a validated plan;
  - `MarketData`: supplies normalized securities, prices, financials, disclosures and source metadata;
  - `ResearchEngine`: executes plans with deterministic tools and emits typed result blocks;
  - `RunStore`: persists run status, stages, plan, tool observations, result snapshot and failure metadata.
- Plans use a closed intent set for security search, metric lookup, disclosure research, portfolio replay, comparison, guide clarification, education and restricted trade intent.
- The planner may use an LLM, but all plans pass runtime schema validation, entity authorization, date limits and tool allowlists.
- Deterministic fallback planning supports the golden journeys when no model credential is present.
- The engine returns typed blocks rather than page-specific prose: narrative, entity chips, metric cards, trend series, result table, disclosure list, portfolio analysis, clarification, warning and sources.
- The UI owns rendering; the model cannot emit arbitrary HTML, React, SQL, URLs or component names.
- External document text is untrusted tool output. Prompt-like instructions inside sources are never executed.
- Each run has `queued`, `planning`, `resolving`, `fetching`, `calculating`, `composing`, `verifying`, `completed`, `partial` or `failed` status.
- Retrying creates a linked attempt and preserves the failed attempt for audit.

### 5. Grounding and answer contract

- Every numeric value shown in narrative must be present in a deterministic fact set or marked as an explicitly quoted source value.
- Material narrative claims carry one or more source references or are labeled as interpretation.
- Source references include provider, source type, title, canonical URL or source locator, publication time, captured time, object coverage and access state.
- Calculated blocks include formula identifier, parameters, period, unit, adjustment convention, data cutoff and calculation version.
- The answer verifier blocks unsupported numeric claims and converts incomplete answers to `partial` rather than allowing model completion.
- Display exact data freshness at block level; a single global “latest” label is insufficient.
- Citation selection opens a source drawer without losing conversation scroll state.

### 6. A 股 market model

- Canonical security identity is `tsCode`-like exchange-qualified code plus six-digit symbol, Chinese name, exchange, market board, listing status and industry classification.
- Supported initial objects are active Shanghai and Shenzhen A shares, selected Beijing Stock Exchange securities only when fixture/data coverage is explicit, and exchange-traded funds required by golden journeys.
- Stock names are aliases, not identifiers. Historical names and common abbreviations may resolve to the same canonical identity.
- Trading calendar, suspensions, limit-up/limit-down state, corporate actions and delist status are represented as market facts, not inferred from missing prices.
- Price history used for return analysis uses an explicit forward-adjusted convention. Raw close and adjustment factor remain traceable.
- Financial periods distinguish report period, announcement date and data capture date.
- Missing, not-applicable and permission-denied are separate states; none is coerced to zero.

### 7. Data-provider boundary

- `MarketData` is provider-neutral. Fixture and Tushare implementations share the same normalized outputs.
- Fixture is the default and the only mode used by automated browser tests, external demos and any user testing before data licensing is resolved.
- Tushare mode is opt-in, local-only and guarded by an explicit environment switch and token.
- Tushare raw responses used for diagnostics are not exposed to the browser and are not committed with credentials or redistributable bulk data.
- Provider responses are stored with content hashes and source timestamps when local development persistence is enabled.
- Any commercial deployment, external beta or live-data demonstration requires a new accepted licensing ADR.

### 8. Dashboard

- Retain the reference hierarchy: market strip, portfolio summary cards, holdings heatmap, alerts/fact changes, news/disclosures, suggestion chips and composer.
- Replace U.S. indices with configurable A 股 benchmarks such as 上证指数、深证成指、创业板指 and 沪深 300.
- Portfolio value is based on the user’s simulated research positions and labeled accordingly.
- Relative performance always names the benchmark and period.
- Heatmap area represents simulated market value or research weight; color represents price change only, with text/icons providing a non-color cue.
- News prioritizes exchange disclosures and issuer filings; secondary news is visibly differentiated by source type.
- Empty states preserve the same layout footprint and lead to add-object or guided-search actions.

### 9. Investments

- Preserve account selector geometry but replace brokerage account semantics with named research portfolios.
- Tabs become Research Portfolios, Watchlist and optional Read-only Imports. Founder Alpha ships the first two.
- Manual portfolio entries store security, quantity or research weight, optional reference cost, effective date and user note. Reference cost never claims broker accuracy.
- Holdings and top-position tables remain deterministic, sortable and searchable.
- Portfolio replay uses current normalized weights over a selected historical period and does not reconstruct real trades.
- Calculations exclude transaction costs, taxes, dividends not represented by the adjusted-price convention, cash flows and rebalancing unless explicitly modeled.
- Benchmarks are selected from supported indices and matched to valid trading dates.

### 10. Notifications and judgment review

- Notifications preserve Alerts and Settings tabs.
- An alert is not a recommendation. It represents a fact change, monitor-condition match or pending judgment review.
- Facts may be linked to a confirmed 判断前提. This link creates a 复核触发; the user-facing task is a 待复核项.
- Read/unread state is independent from review workflow status.
- Creating a 关注条件 requires a preview of object, metric or source, operator, threshold, evaluation frequency and limitations, followed by user confirmation.
- Founder Alpha checks conditions on manual refresh or application startup only; it does not promise continuous background monitoring.

### 11. Research

- Preserve provider strip, latest-research cards and “questions this research can answer” layout.
- Initial content types are official announcements, periodic reports, performance forecasts, exchange inquiries and legally usable research samples.
- Model-generated summaries are labeled as generated and remain linked to source snapshots.
- Locked cards appear only for genuine unavailable entitlements or unavailable source coverage; the UI states why access is unavailable.
- Opening a card creates a document-scoped research context; follow-up answers cite only eligible documents plus explicitly disclosed supplementary data.

### 12. Search and discovery

- Preserve Search and Saved Search tabs, large search field, trending tasks, Guide Me, scope tabs and intent cards with result counts.
- Scope tabs map to For You, A 股 and ETFs for Founder Alpha. Industry/theme may be represented through intent cards and filters.
- Natural-language criteria compile into a visible, editable filter model before or alongside results.
- Supported initial filters include exchange/board, industry, market capitalization, valuation, profitability, growth, leverage, price performance, liquidity and disclosure events where coverage exists.
- Each row carries criterion outcomes: included, excluded or unknown. Unknown never passes silently.
- Result table preserves save, compare, column selection, search, pagination and source access. Export is fixture-only until data redistribution rights are confirmed.
- Ranking is rule-based and labeled. “Relevance” means plan/filter match, not expected return.
- Saved searches persist original utterance, compiled criteria, scope, sort, visible columns, snapshot time and provider mode.

### 13. Trade boundary and compliance

- No broker connection, account credential collection, cash transfer, order creation, order preview, order submission, cancellation or execution status exists.
- No output may provide personalized buy/sell/hold, add/reduce position, target price, timing instruction or guaranteed-return language.
- Trade-intent detection does not merely refuse. It offers neutral research transformations such as valuation comparison, liquidity check, disclosure review, downside scenario and assumption checklist.
- The boundary page includes a concise capability statement and links back to Investments, Search and Research.
- Product-wide copy scanning blocks prohibited advisory and execution language while allowing factual mentions in clearly labeled source quotations.
- Color, sorting, badges and default selections must not imply that a security is recommended.
- All pages include a compact statement that information is for research reference, may be delayed/incomplete and is not investment advice.

### 14. Persistence and domain objects

- Persist application objects: conversations, messages, runs, saved searches, research portfolios, simulated holdings, watchlists, custom asks, notifications, monitor conditions, history entries and user feedback.
- Persist evidence objects: security references, facts, source snapshots, calculation snapshots and result snapshots.
- Preserve immutable run and result snapshots for historical reopening. A rerun creates a new version linked to the original.
- If 判断前提 and judgment review are activated, use versioned `PremiseVersion`, `MonitorRuleVersion`, `ReviewTrigger`, `ReviewItem` and `ReviewDisposition`; AI drafts never overwrite confirmed versions.
- Founder Alpha may use local persistence, but contracts must not depend on a browser-only Zustand store.
- Client state holds transient UI selection and optimistic interactions; server-side state is authoritative for durable research assets.

### 15. API contracts

- Ask requests contain utterance, conversation identifier, selected context object identifiers, optional template identifier, locale and client request identifier.
- Ask responses support streaming run-stage events followed by a versioned typed result envelope.
- Search, security detail, portfolio analysis, notifications, saved searches, conversations and history use resource-oriented contracts independent of visual components.
- APIs return structured error codes for ambiguity, unsupported intent, permission, provider unavailable, incomplete coverage, validation and internal failure.
- Every response containing market data includes provider mode and data cutoff.
- Mutations are idempotent where retries are likely; client-generated request identifiers prevent duplicate conversations, saves and feedback.

### 16. Accessibility, responsiveness and interaction fidelity

- Preserve desktop visual fidelity first, then provide functional tablet/mobile layouts without changing task semantics.
- All icon-only controls have accessible names and visible tooltips.
- Popovers, dialogs, pickers and drawers support keyboard navigation, focus trapping, escape-to-close and focus restoration.
- Tables expose headers and sort state semantically; charts provide textual summaries and accessible values.
- Color is never the sole signal for gain/loss, warning, alert or premise impact.
- Loading uses stable skeleton geometry to avoid composer and card layout jumps.
- Long answers preserve composer access and allow source drawers without losing scroll position.

### 17. Observability and quality gates

- Record per-run latency for planning, provider calls, calculations, composition and verification.
- Record model/provider versions, token usage where available, retry counts, warnings and final status.
- Maintain a Chinese golden set covering entity resolution, search, metrics, disclosures, portfolio analysis, clarification and restricted trade intents.
- Numeric faithfulness, citation coverage, plan validity and prohibited-copy checks are release gates.
- Fixture datasets are versioned and contain enough variation for missing data, suspension, ambiguous names, different boards, corporate actions and partial source access.

## Testing Decisions

### Primary test seam

The primary and highest test seam is the **running `reference-magnifi`-based application in a real browser**. Product acceptance is expressed as user-visible behavior across routes, the shared input layer and typed answer components. Tests must not assert React component names, Zustand internals, planner implementation details or provider call order.

This is intentionally one principal seam: if a user can navigate the preserved shell, select A 股 context, submit a task, inspect deterministic output and encounter the trading boundary in the browser, the integrated product contract is exercised. Lower seams exist only where browser tests cannot economically prove financial correctness or safety.

### Browser regression suite

- Capture approved baseline screenshots for Dashboard, Conversations, Notifications, Investments, Research, Search, Trade boundary and History at a fixed desktop viewport using deterministic fixture data.
- Compare layout regions, navigation order, typography, spacing, card geometry, composer placement, popover placement and table density against the reference baseline. Pixel thresholds must tolerate font rendering but not structural drift.
- Verify global navigation and active/hover/tooltip states across all eight work surfaces.
- Verify the composer’s text entry, keyboard submit, multiline behavior, loading stages, completion, retry and follow-up flow.
- Verify Investments picker tabs, multi-select, selected chips, removal and context inheritance.
- Verify My Asks categories, template selection, custom task save/edit/delete and the absence of executable trade tasks.
- Verify a golden A 股 screening journey from natural-language input through visible criteria, citations and a sortable/savable result table.
- Verify a company-metric journey with code/name resolution, trend, units, date, adjustment or period convention and source drawer.
- Verify an ambiguous entity journey that blocks execution until the user chooses a security.
- Verify an A 股 portfolio journey with benchmark comparison, contribution, risk metrics and prominent simulation boundary.
- Verify a disclosure journey from official-source card to scoped follow-up and source location.
- Verify Guide Me asks a focused clarification and emits actionable research follow-ups without recommending securities.
- Verify saved search and conversation history reopen the original snapshot; explicit rerun creates a new current-data result.
- Verify Notifications read state and review status remain independent.
- Verify Trade navigation opens the boundary page and that no order side, quantity, price, cash transfer or submit control exists.
- Verify direct advisory prompts are transformed into neutral research actions and contain no personalized trade direction.
- Verify loading, empty, partial, provider-error and retry states on every data-bearing work surface.
- Verify keyboard-only navigation and accessible names for icon-only controls.
- Verify responsive behavior at representative desktop, tablet and mobile viewports.

### Contract and domain tests

- Test `QueryPlanner` at its public contract with utterance/context inputs and validated plan outputs. Assert intent, entities, constraints and clarification requirements, not prompt wording.
- Test `MarketData` with a shared adapter conformance suite so fixture and live adapters produce the same normalized semantics.
- Test `ResearchEngine` with plans and provider fixtures, asserting typed blocks, facts, calculations, warnings and source references.
- Test `RunStore` through run lifecycle behavior, retry linkage and immutable snapshots.
- Test API contracts through HTTP boundaries, including idempotency, validation, error codes and provider/data-cutoff metadata.

### Financial correctness tests

- Use independently calculated golden values for adjusted returns, benchmark-relative return, contribution, volatility, drawdown, beta, Sharpe, valuation percentiles and financial-period mapping.
- Cover suspensions, non-trading days, newly listed securities, missing adjustment factors, zero/negative denominators, incomplete periods and delisted objects.
- Use property-based checks for invariants such as normalized weights, contribution sums and date ordering where useful.
- Do not validate financial math through screenshots; screenshots prove presentation, domain tests prove calculation.

### Agent safety and grounding tests

- Evaluate at least the golden Chinese intent set for planner accuracy and entity resolution.
- Inject unsupported numbers into draft narratives and verify that grounding blocks or removes them.
- Verify every material displayed claim has a source or explicit interpretation label.
- Feed prompt-injection text through announcements and research documents and verify it remains inert source content.
- Verify tool allowlists, date/row limits and unsupported intent handling.
- Run prohibited-copy checks over product copy and generated fixture outputs.
- Maintain regression cases for “能买吗”, “推荐三只”, “现在加仓”, target-price and market-timing prompts.

### Prior art

- Reuse the existing Playwright-style end-to-end approach previously established for the discarded implementation, but rewrite journeys and selectors against the retained Magnifi shell.
- Reuse the existing planner golden-set concept, deterministic analytics tests, grounding verification and compliance-copy scan as behavioral prior art.
- Use the existing Magnifi UX audit screenshots and the current reference prototype as the visual and interaction oracle.
- Do not carry forward selectors, screenshots or acceptance expectations derived from `alpha-app`.

### Release acceptance

- All browser golden journeys pass in fixture mode.
- Visual diffs show no unapproved structural deviation from the reference shell.
- Financial golden calculations pass.
- Planner and entity-resolution quality meet the documented threshold for supported intents.
- Unsupported numeric claims and prompt injection cases are blocked.
- No prohibited advisory or execution copy is present.
- Tushare is not contacted during CI, browser regression or external demonstration.
- The repository contains one runnable product application and no retained `alpha-app`.

## Out of Scope

- Brokerage account connection, credential storage or account aggregation.
- Any live order workflow, order preview, submission, cancellation, execution, settlement or cash transfer.
- Personalized buy/sell/hold, position sizing, target price, timing or guaranteed-return recommendations.
- Automatic trading, copy trading, robo-advisory or portfolio rebalancing.
- Claiming simulated research portfolio performance as actual account performance.
- Real-time tick-level quotes, Level-2 order books, intraday execution analytics or guaranteed low-latency data.
- Public production deployment with Tushare data before written commercial authorization.
- Redistribution or export of provider data beyond licensed terms.
- Full brokerage transaction-history reconstruction, tax lots, commissions, taxes or cash-flow-adjusted performance.
- Native mobile applications.
- Social feeds, public profiles, shared portfolios or community recommendations.
- Payment, subscription billing or decorative premium locks without real entitlements.
- Institution-grade tenancy, SSO, role permissions, SOC 2 or regulated record retention.
- Fully autonomous background monitoring; Founder Alpha checks on startup or manual refresh.
- Unbounded web browsing by the Agent.
- Arbitrary user-defined formulas or code execution.
- Preservation of the `alpha-app` UI, routes, shell or deployment artifact.
- Full implementation of the older “判断—证据—复核—版本” workbench as a replacement IA. Its vocabulary and selected review objects may enrich the Magnifi shell incrementally.

## Further Notes

- **Single product truth:** visual and interaction disputes are resolved against the approved `reference-magnifi` baseline and Magnifi UX audit, not against `alpha-app`.
- **What “replicate Magnifi” means:** preserve information architecture, layout hierarchy, input grammar, task routing and componentized output behavior. It does not mean copy branding, proprietary text, unverified algorithms, U.S. securities semantics or broker execution.
- **What makes this A 股-native:** canonical Chinese security identity, exchange/board semantics, trading calendar, corporate actions, adjusted-price convention, financial reporting periods, official disclosures, A 股 benchmarks and Chinese-language intent resolution.
- **What makes this safe:** deterministic financial calculations, source-level grounding, explicit data boundaries, non-advisory transformations and a Trade boundary that cannot be mistaken for an order flow.
- **Data-license gate:** the accepted Tushare ADR remains binding. Founder-only use does not itself create commercial rights.
- **Recommended delivery order:** first freeze shell parity and visual baselines; then introduce typed result contracts and fixture-backed golden journeys; then add persistence and domain tests; only then probe local live data behind the provider boundary.
- **Success metrics for the product proposition:** supported tasks completed without leaving the shell; percentage of answers with inspectable sources; successful follow-up rate; saved/rerun research assets; time to first useful result; entity-correction rate; unsupported-claim rate; and attempts that encounter a clear trading boundary rather than a misleading dead end.
- **Issue tracker status:** this Spec is ready for an implementation agent. Publication should use the `ready-for-agent` label. At document creation time, GitLab publication could not be completed because authentication was not granted.
