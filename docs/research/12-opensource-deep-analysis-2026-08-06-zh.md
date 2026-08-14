# 开源深度分析：Alpha 架构技术参考

**日期：** 2026-08-06
**目的：** 为 Alpha（一款 AI 原生投资判断工作台）的技术架构提供参考
**范围：** 5 大类别共 15 个开源项目，含实际源码分析

---

## 1. 执行摘要

Alpha 的核心循环——*打开 → 在约 3 秒内看到哪个判断发生了变化 → 在约 10 分钟内完成有据可查的完整复核*——目前没有直接对应的开源先例。现有工具要么专注于投资组合*跟踪*（交易记录、盈亏、仓位分配），要么专注于 AI *研究报告生成*（多智能体报告），但没有任何工具将**判断版本管理**、**结构化前提-证据追踪**、**监控条件**和**复核处置工作流**整合为一个连贯的产品。

然而，以下项目中的特定模块可以直接采用或加以改造：

### 优先参考的 5 个项目

| 优先级 | 项目 | 参考内容 | 原因 |
|---|---|---|---|
| 🥇 **1** | **TradingAgents** | 多空辩论 schema、LangGraph 图结构、`investment_debate_state`、结构化输出 Pydantic 模型 | 开源实现中最完整的对抗性投资推理方案——直接映射到 Alpha 的证据评估与复核工作流 |
| 🥈 **2** | **byteseek/Mira** | 证据日志分类体系、论题系统对象命名（`expectation_map`、`event_delta`、`decision_log`、`postmortem`） | 唯一明确建模"证据可追踪、可刷新投资论题"的项目——与 Alpha 的概念重叠度最高 |
| 🥉 **3** | **Ghostfolio** | 监控条件的 `Rule` 抽象类模式、Prisma schema 规范、`SymbolProfile` + 关注列表架构 | 最成熟的 TypeScript/Prisma 投资应用；其规则评估模式是 Alpha `MonitorRuleVersion` 编译的直接参考 |
| **4** | **FinRobot** | "确定性计算 + LLM 叙述"原则；13 章可追溯报告结构；带数字来源的证据链接 | 解决了 Alpha 的核心可信度问题：数字必须来自确定性代码，而非 LLM 幻觉 |
| **5** | **OpenBB Platform** | 金融数据连接器的 `Provider`/`Fetcher` 抽象类模式；`transform_query → extract_data → transform_data` 管道 | Alpha 金融数据层的参考架构——以统一接口支持多数据源 |

### 最具可操作性的发现

**TradingAgents 的 `investment_debate_state` schema 和 `schemas.py`（Pydantic 结构化输出）是最可直接借用的单一工件。** 多空辩论 → 裁判 → 决策的管道与 Alpha 的证据评估工作流一一对应。`ResearchPlan`、`PortfolioDecision` 和 `SentimentReport` 的 Pydantic 模型可以改造为 Alpha AI 驱动快速核查功能的 TypeScript Zod schema。

---

## 2. 各项目深度分析

### 2.1 Ghostfolio
**GitHub：** https://github.com/ghostfolio/ghostfolio
**许可证：** AGPL-3.0（非商业开源；商业使用需单独授权）
**Stars：** ~10K | **技术栈：** NestJS + Angular + Prisma + PostgreSQL + Redis

#### 功能简介
开源财富管理平台。跟踪投资交易、计算投资组合表现、运行投资组合健康规则（"X-Ray"），并从多个数据提供商同步市场数据。

#### 与 Alpha 的关联
Ghostfolio 是投资组合追踪领域与 Alpha 结构最相近的产品。虽然它追踪的是*持仓*而非*判断*，但其架构包含可直接复用的模式，适用于：
- 标的/资产档案管理（Alpha 的关注列表）
- 监控条件规则引擎（Alpha 的 `MonitorRuleVersion`）
- 数据提供商抽象层（Alpha 的金融数据获取）
- 用于标注的标签系统（Alpha 的证据标记）

#### 分析的核心源文件

| 文件 | 路径 | 关联性 |
|---|---|---|
| Prisma Schema | `prisma/schema.prisma` | 数据模型参考 |
| Rule 抽象类 | `apps/api/src/models/rule.ts` | 监控条件引擎模式 |
| 具体规则示例 | `apps/api/src/models/rules/account-cluster-risk/current-investment.ts` | 规则评估模式 |
| Portfolio Service | `apps/api/src/app/portfolio/portfolio.service.ts` | 投资组合计算模式 |

#### 值得借鉴的核心数据模型

**Prisma Schema 模式（rule.ts）：**
```typescript
// Ghostfolio 的抽象 Rule——作为 Alpha MonitorRuleVersion 的参考
export abstract class Rule<T extends RuleSettings> implements RuleInterface {
  private key: string;

  public abstract evaluate(aRuleSettings: T): EvaluationResult;
  public abstract getConfiguration(): Partial<PortfolioReportRule['configuration']>;
  public abstract getName(): string;
  public abstract getSettings(aUserSettings: UserSettings): T;
}
```

**具体规则实现模式：**
```typescript
// apps/api/src/models/rules/account-cluster-risk/current-investment.ts
// 模式：evaluate() 返回 { evaluation: string, value: boolean }
// getConfiguration() 返回阈值 min/max/step/unit
// getSettings() 从用户偏好中返回 active 标志和阈值
public evaluate(ruleSettings: Settings) {
  const maxInvestmentRatio = (maxAccount?.investment ?? 0) / totalInvestment || 0;
  if (maxInvestmentRatio > ruleSettings.thresholdMax) {
    return { evaluation: '...', value: false };
  }
  return { evaluation: '...', value: true };
}
```

**SymbolProfile（关注列表/资产模型）：**
```prisma
model SymbolProfile {
  assetClass    AssetClass?
  assetSubClass AssetSubClass?
  countries     Json?
  currency      String
  dataSource    DataSource
  holdings      Json?    @default("[]")
  isin          String?
  name          String?
  sectors       Json?
  symbol        String
  watchedBy     User[]   @relation("UserWatchlist")
}
```
→ Alpha 可以将 `SymbolProfile` 作为其 `InvestmentSubject` 实体的基础。

**标签系统：**
```prisma
model Tag { id String; name String; activities Order[]; accounts TagsOnAccounts[] }
model TagsOnAccounts { accountId String; tagId String; userId String }
```
→ 在订单和账户上均支持标签——Alpha 可以采用类似模式进行证据标记。

#### 值得采用的架构决策
1. **Prisma ORM + PostgreSQL** — 成熟、类型安全、迁移友好
2. **Rule 作为抽象类** — Alpha 的 `MonitorRuleVersion` 应实现类似的 `evaluate(context) → TriggerResult` 接口
3. **MarketData 表** — 独立的 `MarketData` 表，以 `(dataSource, date, symbol)` 为唯一复合键；绝不将计算指标与原始价格混存
4. **DataSource 枚举** — 在类型层面枚举所有数据提供商（YAHOO、ALPHA_VANTAGE、FMP、MANUAL 等）

#### 风险 / 局限
- **AGPL-3.0** — 若 Alpha 为 SaaS/商业产品，AGPL 要求对任何修改开源。必须使用单独授权的商业版本或避免直接复制代码。
- UI 使用 Angular；Alpha 使用 React——组件代码不可复用
- 无原生 AI 集成

---

### 2.2 Maybe Finance
**GitHub：** https://github.com/maybe-finance/maybe
**许可证：** AGPL-3.0
**Stars：** ~45K | **技术栈：** Ruby on Rails + PostgreSQL + Hotwire

#### 功能简介
"个人财务操作系统"——追踪账户、交易、投资、预算。具备 Plaid 集成、AI 对话（`chats` + `messages` 表）以及用于交易分类的自动化规则引擎。

#### 与 Alpha 的关联
Maybe Finance 在投资组合追踪工具中拥有最精密的规则条件架构。其 `rules → rule_conditions → rule_actions` schema 可直接应用于 Alpha 监控条件的编译。此外值得关注：它拥有 `data_enrichments`（对任意实体的多态增强）以及用于 AI 交互历史的 `chats`/`messages` 表。

#### 值得借鉴的核心数据模型

**规则条件 Schema（来自 `db/schema.rb`）：**
```ruby
create_table "rules" do |t|
  t.uuid "family_id"
  t.string "resource_type"   # 例如 "Transaction"
  t.date "effective_date"
  t.boolean "active"
  t.string "name"
end

create_table "rule_conditions" do |t|
  t.uuid "rule_id"
  t.uuid "parent_id"         # 层级条件（AND/OR 嵌套）
  t.string "condition_type"  # 例如 "amount_greater_than"
  t.string "operator"        # 例如 "and"、"or"
  t.string "value"
end

create_table "rule_actions" do |t|
  t.uuid "rule_id"
  t.string "action_type"     # 例如 "set_category"、"set_merchant"
  t.string "value"
end
```

这种树状条件模型（`parent_id`）将人类可读的规则编译为可执行逻辑——与 Alpha 的 `MonitorRuleVersion` 将自然语言条件编译为结构化检查的过程直接类比。

**证券与持仓：**
```ruby
create_table "securities" do |t|
  t.string "ticker"
  t.string "name"
  t.string "country_code"
  t.string "exchange_mic"
  t.string "logo_url"
  t.boolean "offline"
end

create_table "holdings" do |t|
  t.uuid "account_id"
  t.uuid "security_id"
  t.date "date"
  t.decimal "qty"
  t.decimal "price"
  t.decimal "amount"
  t.string "currency"
end
```

**AI 对话历史：**
```ruby
create_table "chats" do |t|
  t.uuid "user_id"
  t.string "title"
  t.jsonb "error"
  t.string "latest_assistant_response_id"
end

create_table "messages" do |t|
  t.uuid "chat_id"
  t.string "type"     # "user" | "assistant"
  t.string "status"
  t.text "content"
  t.string "ai_model"
  t.boolean "reasoning"
end
```
→ Alpha 的"快速核查"会话应持久化对话历史，包含 `reasoning: boolean` 及返回的底层财务组件。

**数据增强（多态）：**
```ruby
create_table "data_enrichments" do |t|
  t.string "enrichable_type"    # 例如 "Security"
  t.uuid "enrichable_id"
  t.string "source"             # 例如 "openai"、"user"
  t.string "attribute_name"     # 例如 "description"、"sector"
  t.jsonb "value"
  t.jsonb "metadata"
end
```
→ 强大的模式：任意实体均可接收 AI 生成或数据提供商的增强内容，无需变更 schema。Alpha 应将此模式用于证据元数据。

#### 值得采用的架构决策
1. **多态 entryable 模式** — `entries` 表使用 `entryable_type`/`entryable_id` 支持不同交易类型；Alpha 可对 `Evidence` 采用类似模式，使其指向不同的前提类型
2. **`locked_attributes: jsonb`** — 从 Plaid/数据提供商同步的属性被"锁定"以防用户覆写；与 Alpha 的数据完整性需求相关
3. **`syncs` 表** — 追踪异步数据操作的同步状态（pending/syncing/error）；Alpha 需要类似机制用于监控条件评估任务

#### 风险 / 局限
- **AGPL-3.0** — 与 Ghostfolio 存在相同的商业顾虑
- Ruby/Rails——TypeScript 技术栈无可复用代码
- 无投资论题/判断概念

---

### 2.3 Portfolio Performance
**GitHub：** https://github.com/buchen/portfolio
**许可证：** EPL-1.0（Eclipse Public License——使用上较宽松，分发上限制较多）
**Stars：** ~5K | **技术栈：** Java + SWT（桌面应用）

#### 功能简介
成熟的 Java 桌面应用，用于追踪证券投资组合的历史表现、IRR（内部收益率）、TWR（时间加权收益率）及基准对比。

#### 与 Alpha 的关联
由于 Java/桌面技术栈不匹配，直接关联度有限。但其**表现计算方法**值得关注：TWR（时间加权收益率）和 IRR（内部收益率）的实现，是 Alpha 投资组合摘要可能需要参考的内容。此外，其 `Transaction` 对象模型简洁清晰，包含证券引用、日期、数量、价格和费用。

#### 值得理解的核心概念
- **TWR 计算** — 在现金流之间将投资组合历史划分为若干子区间；若 Alpha 追踪时间段表现，则与此相关
- **证券主数据**，含交易所、币种、ISIN、ticker——多标识符证券模型

#### 风险 / 局限
- Java + SWT 桌面——不可用于 Web
- EPL-1.0 有分发要求

---

### 2.4 Firefly III
**GitHub：** https://github.com/firefly-iii/firefly-iii
**许可证：** AGPL-3.0
**Stars：** ~18K | **技术栈：** PHP + Laravel + MySQL/PostgreSQL

#### 与 Alpha 的关联
关联性极低。Firefly III 主要是个人财务/预算工具，具备交易分类功能。规则引擎比 Maybe Finance 更简单。不值得为 Alpha 进行深度分析。

**可借鉴内容：** 无。"存钱罐"（储蓄目标）概念与 Alpha 的投资判断工作流无关。

---

### 2.5 TradingAgents
**GitHub：** https://github.com/TauricResearch/TradingAgents
**许可证：** Apache-2.0 ✅（可商业使用）
**Stars：** ~8K | **技术栈：** Python + LangGraph + Pydantic

#### 功能简介
多智能体 LLM 金融交易框架。部署专业智能体（基本面分析师、情绪分析师、新闻分析师、技术分析师、多头研究员、空头研究员、交易员、风险管理员、投资组合经理），通过结构化辩论协作达成投资决策。

#### 与 Alpha 的关联
**在所有研究项目中关联度最高。** 多智能体辩论管道与 Alpha 的复核工作流直接对应：

| TradingAgents 概念 | Alpha 对应物 |
|---|---|
| `investment_debate_state.bull_history` | 某前提的支持证据 |
| `investment_debate_state.bear_history` | 某前提的反向证据 |
| `investment_debate_state.judge_decision` | `ReviewDisposition`（复核处置）推荐 |
| `ResearchPlan`（结构化输出） | 证据评估摘要 |
| `PortfolioDecision.investment_thesis` | 更新后的 `JudgmentVersion` 正文 |
| `SentimentReport.overall_band` | Alpha `KeyMetricTrendChart` 中的方向性指标 |
| 检查点恢复（LangGraph SqliteSaver） | Alpha 的研究工作区持久化 |

#### 分析的核心源文件

| 文件 | 路径 | 内容 |
|---|---|---|
| 结构化输出 Schema | `tradingagents/agents/schemas.py` | 所有智能体输出的 Pydantic 模型 |
| 图编排 | `tradingagents/graph/trading_graph.py` | LangGraph 设置、智能体编排 |
| 状态结构 | `tradingagents/graph/trading_graph.py` | `_log_state()` 展示完整状态 schema |

#### 值得借鉴的具体数据模型

**`PortfolioDecision` — 改造为 Alpha 的 `ReviewDisposition` 结构化输出：**
```python
class PortfolioDecision(BaseModel):
    rating: PortfolioRating  # 买入/增持/持有/减持/卖出
    executive_summary: str   # 2-4 句行动计划
    investment_thesis: str   # 以证据为锚点的详细推理
    price_target: float | None
    time_horizon: str | None # 例如 "3-6 months"
```

**改造为 Alpha 的 TypeScript：**
```typescript
// Alpha 的 ReviewDisposition 结构化输出（改造自 TradingAgents）
interface ReviewDispositionOutput {
  disposition: 'keep' | 'adjust' | 'deep_research' | 'wait' | 'close';
  executive_summary: string;     // 发生了什么变化
  premise_updates: PremiseUpdate[]; // 需要更新哪些前提
  evidence_assessment: {
    supporting: string[];        // 支持前提的证据
    contradicting: string[];     // 削弱前提的证据
    verdict: 'confirmed' | 'weakened' | 'invalidated' | 'unchanged';
  };
  confidence: 'low' | 'medium' | 'high';
}
```

**`investment_debate_state` — 改造为 Alpha 的 `EvidenceAssessment` 状态：**
```python
# 每次运行存储的完整辩论状态
{
  "bull_history": [...],    # 多头论点列表
  "bear_history": [...],    # 空头论点列表
  "history": [...],         # 交错的辩论记录
  "current_response": "...",
  "judge_decision": "..."   # 最终裁决
}
```

**`SentimentReport` 与 `SentimentBand` 枚举：**
```python
class SentimentBand(str, Enum):
    BULLISH = "Bullish"
    MILDLY_BULLISH = "Mildly Bullish"
    NEUTRAL = "Neutral"
    MIXED = "Mixed"        # ← 重要："Mixed"（混合）vs "Neutral"（中性）的区分
    MILDLY_BEARISH = "Mildly Bearish"
    BEARISH = "Bearish"
```
→ Alpha 的 `EvidenceImpact` 枚举应采用这种 6 档方式，而非简单的二元支持/削弱。

**Signal 模型——用于量化 alpha 模型：**
```python
class Signal(BaseModel):
    model_name: str
    ticker: str
    date: str
    value: float          # -1.0（看空）到 +1.0（看多）
    reasoning: str | None # 人类可读的理由
    components: dict[str, float]  # 分解明细
    metadata: dict[str, Any]
```
#### LangGraph 图架构（来自 `trading_graph.py`）

```python
# 按领域划分的工具节点 —— 每个 Agent 只获取其所需的工具
self.tool_nodes = {
    "market": ToolNode([get_stock_data, get_indicators, get_verified_market_snapshot]),
    "social": ToolNode([get_news]),
    "news":   ToolNode([get_news, get_global_news, get_insider_transactions, get_macro_indicators]),
    "fundamentals": ToolNode([get_fundamentals, get_balance_sheet, get_cashflow, get_income_statement]),
}

# 每次运行记录的状态结构：
{
    "company_of_interest": str,
    "trade_date": str,
    "market_report": str,
    "sentiment_report": str,
    "news_report": str,
    "fundamentals_report": str,
    "investment_debate_state": { "bull_history", "bear_history", "history", "judge_decision" },
    "risk_debate_state": { "aggressive_history", "conservative_history", "neutral_history" },
    "investment_plan": str,
    "final_trade_decision": str,
}
```

**断点续跑模式（Checkpoint Resume Pattern）：**
```python
# 按 ticker 存储 SqliteSaver —— 支持恢复被中断的研究会话
saver = get_checkpointer(data_cache_dir, company_name)
self.graph = self.workflow.compile(checkpointer=saver)
```
→ Alpha 的 ResearchWorkspace 应实现类似的持久化机制，用于恢复被中断的深度研究会话。

**记忆/反思模式（Memory/Reflection Pattern）：**
```python
# 决策日志 —— 存储同一 ticker 的历史决策
self.memory_log.store_decision(ticker, trade_date, final_trade_decision)
# 下次运行：获取历史决策 → 注入 Portfolio Manager 提示词
past_context = self.memory_log.get_past_context(company_name)
```
→ Alpha 的 `JudgmentVersion` 历史记录是该模式的结构化版本——但 Alpha 将其作为一等公民暴露给用户，而非隐藏在文本日志中。

#### 值得采纳的架构决策
1. **区分 "deep_think_llm" 与 "quick_think_llm"** —— 对重度推理（辩论、最终决策）与快速分类（信号提取）使用不同模型
2. **图结构变更使检查点失效** —— 若流水线发生变化（不同分析师、辩论轮次），强制重新开始
3. **图运行前执行 `resolve_instrument_identity()`** —— 确定性的 yfinance 查找，防止所有 Agent 幻觉出不同的公司名称
4. **`_nullish_float_to_none` 校验器** —— 处理 LLM 倾向于将 "None" 或 "N/A" 写入数值字段的问题

#### 风险 / 局限性
- Apache-2.0 ✅ —— 完全可商用
- 仅限 Python —— 仅供架构参考，需进行 TypeScript 实现
- 专注于交易信号，而非投资论点管理
- 无原生论点持久化层

---

### 2.6 virattt/ai-hedge-fund
**GitHub：** https://github.com/virattt/ai-hedge-fund  
**许可证：** MIT ✅  
**Stars：** ~35K | **技术栈：** Python + LangGraph + Pydantic

#### 功能描述
多 Agent 对冲基金模拟系统。使用专业化的 alpha 模型 Agent（沃伦·巴菲特风格、彼得·林奇风格、本·格雷厄姆风格等），每个 Agent 生成 `Signal` 对象，最终聚合为投资组合决策。

#### 与 Alpha 的关联
与 TradingAgents 互为补充。核心差异化在于：**命名式 alpha 模型**（每个 Agent 具有身份与风格）。Alpha 的前提-证据系统同样应允许用户为证据标注视角/框架（如"巴菲特质量视角"、"成长论点"、"技术触发器"）。

**`Signal` 模型 —— 证据评分的简洁参考：**
```python
class Signal(BaseModel):
    model_name: str   # 产生该信号的 Agent，例如 "buffett"、"pead"
    ticker: str
    date: str         # 该观点形成时的日期
    value: float      # 确信度，-1.0（看空）到 +1.0（看多）
    reasoning: str | None
    components: dict[str, float]  # 信号的分解结构
    metadata: dict[str, Any]
```

`components` 字段是关键：它允许将确信度分解为子因子（例如 `{"gross_margin_trend": 0.3, "management_quality": 0.5, "valuation": -0.2}`）。Alpha 的证据同样应按与前提相关的维度进行分解。

**FundSpec / Mandate YAML：**
```python
# 基金规格（mandate）将"做什么"与"谁来做"、"怎么做"分离
# Alpha 等价物：JudgmentVersion 将前提（做什么）
# 与证据（谁/什么支撑它）及审查节奏（多频繁）分离
```

**流水线模块结构：**
- `hedge_fund/pipeline/` —— run_cycle、strategies、signals
- `hedge_fund/signals/` —— 各模型的信号生成
- `hedge_fund/portfolio/` —— 从信号构建投资组合

#### 风险 / 局限性
- MIT ✅
- 专注于交易（买入/卖出/持有）；Alpha 不提供交易建议
- 研究界面无 UI

---

### 2.7 OpenBB Platform
**GitHub：** https://github.com/OpenBB-finance/OpenBB  
**许可证：** AGPL-3.0（核心）—— 部分扩展为 MIT  
**Stars：** ~40K | **技术栈：** Python + FastAPI + TypeScript（前端）

#### 功能描述
模块化金融研究终端/平台。为 40+ 个金融数据提供商提供统一接口，并使用标准化数据模型。

#### 与 Alpha 的关联
**核心关联：数据提供商/Fetcher 抽象** —— Alpha 需要以一致的接口连接多个金融数据源（Yahoo Finance、FMP、Polygon 等）。OpenBB 的架构是该领域的黄金标准参考。

#### 已分析的关键源文件

| 文件 | 路径 |
|---|---|
| Provider 抽象类 | `openbb_platform/core/openbb_core/provider/abstract/provider.py` |
| Fetcher 抽象类 | `openbb_platform/core/openbb_core/provider/abstract/fetcher.py` |
| Provider 接口 | `openbb_platform/core/openbb_core/app/provider_interface.py` |

#### 数据提供商抽象模式

**Provider 类 —— 注册：**
```python
class Provider:
    def __init__(self, name: str, description: str, website: str | None,
                 credentials: list[str] | None,
                 fetcher_dict: dict[str, type[Fetcher]] | None):
        self.name = name
        self.fetcher_dict = fetcher_dict or {}  # 将查询名称映射到 Fetcher 类
        self.credentials = [f"{name.lower()}_{c}" for c in credentials or []]
```

**Fetcher 抽象类 —— ETL 流水线：**
```python
class Fetcher(Generic[Q, R]):
    @staticmethod
    def transform_query(params: dict[str, Any]) -> Q:
        """将原始参数标准化为特定提供商的查询格式。"""
        raise NotImplementedError

    @staticmethod
    async def aextract_data(query: Q, credentials: dict | None) -> Any:
        """从提供商 API 获取原始数据。"""
        ...

    @staticmethod
    def transform_data(query: Q, data: Any, **kwargs) -> R | AnnotatedResult[R]:
        """将特定提供商的响应映射为标准化模型。"""
        raise NotImplementedError
```

**为 Alpha 适配（TypeScript）：**
```typescript
// Alpha 的 FinancialDataProvider 接口（改编自 OpenBB Fetcher）
interface FinancialDataFetcher<Q extends QueryParams, R extends StandardizedData> {
  transformQuery(params: RawParams): Q;
  extractData(query: Q, credentials: ProviderCredentials): Promise<unknown>;
  transformData(query: Q, raw: unknown): R;
}

// Provider 注册表
interface FinancialDataProvider {
  name: 'yahoo' | 'fmp' | 'polygon' | 'manual';
  fetchers: Record<string, FinancialDataFetcher<any, any>>;
  credentials: string[];
}
```

#### Widget 系统（OpenBB 前端）
OpenBB 的前端实现了基于 Widget 的仪表盘，每个 Widget 对应一个金融数据接口端点。这与 Alpha 的**标准化金融数据组件**（KeyMetricTrendChart、ExpectedVsActualDiff 等）相对应。核心架构洞见在于：**每个组件声明其数据契约**（接受哪些查询参数、渲染哪种数据格式）—— 从而将可视化与数据获取解耦。

#### 值得采纳的架构决策
1. **`transform_query → extract_data → transform_data` 流水线** —— 获取前始终规范化，获取后始终规范化；绝不让特定提供商的细节渗透到应用层
2. **`AnnotatedResult[R]`** —— 在数据本身之外附带元数据（来源、时间戳、警告）包装结果
3. **`require_credentials = True/False` 类属性** —— 某些 Fetcher 不需要鉴权（Yahoo Finance），某些需要；在类型层面编码此信息

#### 风险 / 局限性
- 核心为 AGPL-3.0 —— 商业使用存在风险
- Provider 层仅限 Python
- 代码库非常庞大；仅采用模式，不复用代码

---

### 2.8 FinRobot
**GitHub：** https://github.com/AI4Finance-Foundation/FinRobot  
**许可证：** Apache-2.0 ✅  
**Stars：** ~6K | **技术栈：** Python + PydanticAI + FastAPI + React + Tauri（桌面端）

#### 功能描述
多 Agent 股票研究平台。桌面应用（macOS Apple Silicon），生成包含可追溯证据链接和数字来源的 13 章研究报告。多 Agent 流水线：数据 Agent → 分析 Agent → 建模 Agent → 综合 Agent → 报告 Agent，并附带多头/空头/裁判辩论 Agent。

#### 与 Alpha 的关联
两项高度相关的架构原则：

**1. "确定性计算，LLM 叙述" 原则：**
```
数字由代码计算得出。
LLM 负责推理、综合、解释和报告撰写。
所有金融数字（DCF（折现现金流）、DDM、LBO（杠杆收购）、WACC（加权平均资本成本））均来自确定性 Python 代码，而非 LLM 生成。
```

这也是 **Alpha 的核心可信度原则**：当 Alpha 的 AI 说"毛利率从 42% 下降至 38%"时，该数字必须来自已验证的数据源——而非 LLM 生成。LLM 负责综合叙事和判断；数字始终来自具有来源溯源的确定性计算。

**2. 可追溯的报告结构（13 章）：**
每份研究输出包含：证据链接、数字来源追踪、IC（投资委员会）备忘录格式。这与 Alpha 研究工作区中的 `ResearchArtifact` 结构相对应。

**3. 带首席编排器的多 Agent 流水线：**
```
首席 Agent（编排器）
  → 数据 Agent → 分析 Agent → 建模 Agent → 综合 Agent → 报告 Agent
  → 多头 Agent ↔ 空头 Agent → 裁判 Agent（投资委员会）
```

**为 Alpha 的快速验证适配：**
```typescript
// Alpha 的 QuickVerificationOrchestrator
// （改编自 FinRobot 的首席 Agent 模式）
interface VerificationRequest {
  question: string;          // 用户的自然语言问题
  premiseContext: Premise;   // 被评估的前提
  targetComponents: ('KeyMetricTrendChart' | 'ExpectedVsActualDiff' | 'PremiseStatusMatrix')[];
}
```

#### 值得采纳的架构决策
1. **严格分离计算与叙述** —— 所有金融指标由具有测试覆盖的 TypeScript 函数计算；LLM 接收计算值并综合语言
2. **每个 AI 输出中附带证据链接** —— 每个论断应可追溯到带时间戳的来源
3. **IC 备忘录格式** —— 投资委员会备忘录作为结构化制品（而非聊天消息）
4. **13 章报告结构** —— 作为 Alpha `ResearchArtifact` schema 的参考

#### 风险 / 局限性
- Apache-2.0 ✅
- 仅限桌面端（macOS）；Alpha 为 Web 应用
- Python/Tauri —— 不可直接复用
- 建模 Agent（DCF、LBO）超出 Alpha 的范围

---

### 2.9 byteseek/Mira
**GitHub：** https://github.com/byteseek/Mira  
**许可证：** Apache-2.0 ✅  
**Stars：** ~245

#### 功能描述
"面向证据追踪、可刷新投资论点的 Agent 原生投资研究系统。"生成首轮论点覆盖、监控更新、每日/每周市场简报及专项分析（财报、SEC 文件、宏观）。将"证据日志"和"论点系统"明确建模为一等公民概念。

#### 与 Alpha 的关联
**概念上与 Alpha 的判断/前提/证据架构最为接近的项目。** Mira 明确区分：
- **证据日志** —— "事实、论断"经分类后记录
- **论点系统** —— "预期图谱、事件差量、决策日志、事后复盘"

这些几乎完美映射到 Alpha 的：
- `Premise` + `PremiseEvidence` → Mira 的证据日志条目
- `JudgmentVersion` → Mira 的论点卡片
- `ReviewItem` → Mira 的监控更新
- `ReviewDisposition` → Mira 的事件差量 + 决策日志

#### 值得采纳的关键概念

**证据日志分类体系（来自 Mira 架构）：**
```
证据条目字段：
  - 事实/论断文本
  - 来源（文件、新闻、数据、管理层陈述）
  - 观测日期
  - 分类（支持性、反驳性、参考性、中立性）
  - 重要性（高、中、低）
  - 验证状态（已验证、未验证、存疑）
  - 关联到其所影响的具体前提
```

**论点系统对象：**
- `expectation_map` —— 若论点成立，预期会出现哪些结果
- `event_delta` —— 相对于预期发生了什么变化（监控更新）
- `decision_log` —— 带理由的审查决策记录
- `postmortem` —— 论点关闭时的最终分析（为何成功或失败）

**Alpha 的 TypeScript 适配：**
```typescript
type EvidenceClassification = 'supporting' | 'contra' | 'reference' | 'neutral';
type EvidenceMateriality = 'high' | 'medium' | 'low';
type EvidenceVerification = 'verified' | 'pending' | 'expired' | 'conflict' | 'unavailable';

interface PremiseEvidence {
  id: string;
  premiseId: string;
  text: string;
  source: EvidenceSource;  // 结构化：类型、url、日期、作者
  observedAt: Date;
  materialRole: EvidenceClassification;     // 来自 Mira
  impactOnPremise: EvidenceImpact;          // 支持/削弱/冲突/待定
  verificationStatus: EvidenceVerification; // 来自 Alpha 自身模型
  materiality: EvidenceMateriality;         // 来自 Mira（新增此项！）
  createdAt: Date;
  createdByAI: boolean;  // 该证据是 AI 生成还是用户添加？
}
```

**来自 Mira 的关键洞见**：Alpha 当前设计中缺少 `postmortem`（事后复盘）概念。当判断被关闭（disposition = 'close'）时，Alpha 应提示用户撰写/生成简短的事后复盘，说明论点为何如此演变或失败。这将形成机构记忆（institutional memory）。

#### 风险 / 局限性
- Apache-2.0 ✅
- 非可部署产品 —— 更多是参考架构
- 可用的实现细节有限（部分专有内容可能未开源）
### 2.10 youngseongshin/thesis-investment-os
**GitHub:** https://github.com/youngseongshin/thesis-investment-os  
**许可证:** MIT ✅  
**Stars:** ~7

#### 功能概述
"投资代理人的问责层。"提供：论点卡片、决策卡片、预测账本、筛选反馈循环，以及魔鬼代言人模式。该项目被明确设计为构建投资论点系统的可运行开源核心。

#### 与 Alpha 的关联
**与 Alpha 使用场景的架构匹配度最高。** 层次架构映射如下：

| Thesis OS 层次 | Alpha 功能 |
|---|---|
| 证据层（数据适配器） | 金融数据组件 + 证据摄入 |
| 判断层（论点卡片、决策卡片） | JudgmentVersion + ReviewDisposition |
| 预测账本 | 监控条件结果日志 |
| 魔鬼代言人模式 | AI 审阅中的"反向证据"生成 |
| 自动化执行框架（定期任务） | 监控条件评估调度 |

**论点卡片 Schema（概念设计）：**
```
thesis_card:
  subject: str              # 公司、ETF、宏观主题
  thesis_statement: str     # 你相信会发生什么
  key_premises: [str]       # 支撑性论断
  invalidation_conditions: [str]  # 什么情况会证明论点有误
  time_horizon: str
  created_at: datetime
  status: "active" | "paused" | "closed"
  version: int
```

**决策卡片（审阅输出）：**
```
decision_card:
  thesis_id: str
  trigger: str              # 触发本次审阅的事件
  evidence_reviewed: [EvidenceRef]
  action_taken: str         # keep（持有）/ adjust（调整）/ exit（退出）/ research（深研）
  rationale: str
  next_review_date: date
  created_at: datetime
```

**预测账本：**
```
prediction_entry:
  thesis_id: str
  metric: str               # 例如 "gross margin"（毛利率）
  predicted_value: float
  predicted_by: date        # 预测作出的时间
  actual_value: float | None  # 事后填入
  measured_at: date | None
  outcome: "correct" | "incorrect" | "pending"
```
→ Alpha 应将其实现为 `PremiseExpectation`——一种结构化的前瞻性论断，在数据到达时完成核验。

#### 值得借鉴的架构决策
1. **三通道发现模式** — 将筛选器（screener）、监控器（monitor）和用户主动发起的研究流程分开
2. **执行框架契约 Schema** — 每个自动化任务都有明确的输入/输出/失败策略契约
3. **筛选器反馈循环** — 经过审阅后关闭的筛选候选标的，应反馈回来以优化筛选标准

---

### 2.11 SamGalanakis/cupel
**GitHub:** https://github.com/SamGalanakis/cupel  
**许可证:** MIT ✅

#### 功能概述
兼容 Obsidian 的个人投资研究助手。在 `~/cupel/` 目录下维护：`PROFILE.md`、`EDGES.md`（能力圈）、`MANDATE.md`、`watchlist/`、`theses/`、`positions/`、`sources/`。使用 wikilinks 追踪思路血缘：`source（来源）→ edge（优势）→ watchlist（观察名单）→ thesis（论点）→ position（持仓）`。

#### 与 Alpha 的关联
**UI/UX 与信息架构参考。** 基于文件的系统是个人投资者实际组织研究内容方式的可运行原型。核心洞察：**思路血缘（idea lineage）**——追溯一个投资想法从来源/启发规则到最终建仓的完整轨迹。

**可借鉴的信息架构：**
- `watchlist/[ticker].md` — 轻量级监控备注（尚未形成完整论点）
- `theses/[ticker]-[date].md` — 完整论点文档，包含前提假设、空头情景、失效条件
- `positions/[ticker].md` — 当前持仓，包含角色与规模
- **`sources/`** — 可信人物与信息来源；Alpha 的证据应引用这些来源

**Mandate/Profile 概念：**
用户自定义其投资哲学约束（持仓期限、风险承受度、仓位规模规则）——Alpha 可将其作为用户画像暴露出来，从而约束 AI 生成的建议。

---

### 2.12 kgajjala/rwh（投资 Wiki）
**GitHub:** https://github.com/kgajjala/rwh  
**许可证:** MIT ✅

#### 功能概述
由 Claude Code 维护的个人投资知识库。每个标的包含：`[TICKER].md`（当前论点）+ `changelog.md`（每个标的的事件日志）。使用 Git 做版本管理；使用 Obsidian 展示。Claude Code 对两者进行原地更新。

#### 与 Alpha 的关联
**与 Alpha 的 `JudgmentVersion` 实现直接相关。** 每个标的的 `changelog.md` 是 Alpha 论点版本管理所试图形式化的原始形态。核心洞察：**git diff 即版本历史**——Alpha 的版本管理系统所产生的差异，应像 git diff 一样具有可读性。

**可借鉴的工作流：**
1. 原始资料（财报电话会议记录、10-K、新闻）投入 `raw/` 目录
2. AI 处理 `raw/` → 原地更新论点文件 `wiki/[TICKER].md`
3. AI 在 `wiki/[TICKER]/changelog.md` 中记录发生了什么变化及原因
4. Git 提交捕获精确的 diff

Alpha 的 `JudgmentVersion` 流程：
1. `ReviewItem` 触发审阅会话
2. 用户在 AI 辅助下审阅证据
3. 用户确认/更新前提假设
4. 创建新的 `JudgmentVersion`，包含相对上一版本的 diff 及变更理由

---

### 2.13 upcomingsimplecoder/vantage
**GitHub:** https://github.com/upcomingsimplecoder/vantage  
**许可证:** MIT ✅

#### 功能概述
带有版本化、证据引用评分的 AI 交易标的发掘平台。公司会根据投资论点进行打分；评分是**不可变且版本化的**——重新评分时始终追加新行，而非覆盖旧数据。

#### 与 Alpha 的关联
**版本化架构可直接复用。** 核心原则：`scores` 表中每一行都记录 `prompt_version` 和 `formula_version`。这确保了即使评估提示词或评分公式发生变更，历史评分仍可比较和追溯。

**评分版本化 Schema：**
```typescript
interface JudgmentVersionMetadata {
  judgmentId: string;
  version: number;
  createdAt: Date;
  premiseSnapshot: Premise[];    // 该版本下所有前提假设的快照
  dispositionId: string;          // 是哪个 ReviewDisposition 触发了本版本
  agentModelVersion?: string;     // 参与辅助的 AI 模型（如有）
  formulaVersion?: string;        // 评估逻辑的版本
  diff: JudgmentDiff;             // 相对上一版本的变化
}
```

**API 设计模式：**
```
GET /api/companies?thesis_id=&min_score=&status=  → 按论点排名的公司列表
GET /api/companies/{id}?thesis_id=                → 公司详情 + 拆解评分 + 证据
GET /api/companies/{id}/memo?thesis_id=           → 生成的备忘录（JSON 格式）
GET /api/theses                                   → 所有投资论点
GET /api/ai-outputs                               → 所有 AI 判断，版本化且可审计
```
→ Alpha 的 API 路由应遵循此模式，以 `judgmentId` 替换 `thesis_id`。

---

### 2.14 react-financial-charts
**GitHub:** https://github.com/react-financial/react-financial-charts  
**许可证:** MIT ✅  
**Stars:** ~3K | **技术栈:** React + D3 + TypeScript

#### 功能概述
模块化 React 金融图表库。包含以下包：`@react-financial-charts/core`、`series`、`axes`、`indicators`、`annotations`、`interactive`、`scales`、`tooltip`、`coordinates`、`utils`。

#### 与 Alpha 的关联
**Alpha 金融数据组件的首选图表库候选方案。** 模块化架构允许通过基础组件组合图表：

```
ChartCanvas（顶层容器）
  → Chart（定义比例尺与绘图区域）
    → CandlestickSeries | LineSeries | AreaSeries | BarSeries | ScatterSeries
    → BollingerBandSeries | RSISeries | MACDSeries（来自 indicators 包）
    → XAxis | YAxis（来自 axes 包）
    → MouseCoordinateX | MouseCoordinateY（来自 coordinates）
    → OHLCTooltip | MovingAverageTooltip（来自 tooltip）
    → TrendLine | FibonacciRetracement（来自 interactive）
    → LabelAnnotation | SvgPathAnnotation（来自 annotations）
```

**基于此库构建 Alpha 的自定义金融组件：**
```typescript
// Alpha 的 KeyMetricTrendChart 构建于 react-financial-charts 之上
// 使用带标注的 LineSeries，标记财报发布日期、判断版本节点
// ExpectedVsActualDiff 使用带条件着色（绿/红）的 BarSeries
// PremiseStatusMatrix 使用自定义 SVG 网格（不来自 react-financial-charts）
```

**Alpha 所需的关键组件：**
- `LineSeries` + `ScatterSeries` → `KeyMetricTrendChart`（指标随时间变化 + 事件标记）
- 带条件填色的 `BarSeries` → `ExpectedVsActualDiff`（对比图）
- `BollingerBandSeries` → 预期值的不确定性区间
- `LabelAnnotation` → 标记事件（财报、新闻、判断版本变更）

#### 备选方案：TradingView Lightweight Charts
- **许可证:** Apache-2.0 ✅
- **Stars:** ~15K
- **优势：** 大时序数据性能最佳；专业外观；支持烛形图；支持价格线
- **劣势：** 可组合性不如 react-financial-charts；不依赖 D3；自定义渲染较难

**Alpha 的推荐方案：** 对于需要高性能和专业外观的 `KeyMetricTrendChart`（金融指标时序图），使用 **TradingView Lightweight Charts**。对于更注重可组合性的 `ExpectedVsActualDiff` 和 `PremiseStatusMatrix` 自定义组件，使用 **react-financial-charts** 或普通的 Recharts。

---

### 2.15 lossless-group/investment-memo-orchestrator
**GitHub:** https://github.com/lossless-group/investment-memo-orchestrator  
**许可证:** MIT ✅

#### 功能概述
用于生成投资备忘录的多智能体 LangGraph 系统。采用监督者模式，包含 Research（研究）→ Write（撰写）→ Cite（引用）→ Validate（验证）等代理。为备忘录迭代实现了语义化版本控制，并保留完整的产物追踪记录。

#### 与 Alpha 的关联
**作为 Alpha 深度研究工作区产物系统的参考。**

**产物追踪记录（每次生成 16+ 个文件）：**
```
research_artifacts/
  [ticker]-[date]/
    v0.0.1/
      research_notes.md
      sections/
        01_executive_summary.md
        02_business_model.md
        ...
      validation_report.md
      final_draft.md
      versions.json        # 含评分的版本历史
```

**研究成果的语义化版本控制：**
```json
{
  "current": "0.0.3",
  "history": [
    { "version": "0.0.1", "timestamp": "...", "score": 0.72, "trigger": "initial" },
    { "version": "0.0.2", "timestamp": "...", "score": 0.81, "trigger": "validation_feedback" },
    { "version": "0.0.3", "timestamp": "...", "score": 0.89, "trigger": "citation_enrichment" }
  ]
}
```
→ Alpha 的 `ResearchArtifact` 应实现类似的版本控制——研究工作区会话中的每次保存都创建一个新的产物版本。

---

## 3. 综合建议：按模块推荐方案

### 3.1 判断/前提假设数据模型

**最佳参考项目：** `upcomingsimplecoder/vantage`（不可变版本化）、`youngseongshin/thesis-investment-os`（论点卡片 Schema）、`kgajjala/rwh`（变更日志模式）

**推荐 Schema：**
```typescript
// 核心判断实体
interface Judgment {
  id: string;
  userId: string;
  subjectTicker: string;    // 来自 Ghostfolio 的 SymbolProfile
  subjectName: string;
  status: 'active' | 'monitoring' | 'paused' | 'closed';
  latestVersionId: string;
  createdAt: Date;
  updatedAt: Date;
}

// 版本化快照（一旦创建即不可变）
interface JudgmentVersion {
  id: string;
  judgmentId: string;
  version: number;           // 单调递增
  thesisStatement: string;   // 顶层论点陈述
  premises: PremiseSnapshot[]; // 所有前提假设的完整快照
  disposition: ReviewDisposition | null;  // 触发本版本的事件
  agentModelVersion?: string; // 来自 vantage 模式
  createdAt: Date;           // 一旦创建即不可变
  diff: JudgmentDiff | null; // v1 为 null
}

// 版本内的单个前提假设
interface PremiseSnapshot {
  id: string;                // 跨版本保持稳定
  text: string;              // 前提假设陈述
  status: 'active' | 'invalidated' | 'confirmed';
  evidenceIds: string[];     // 针对本前提评估的证据
}
```

**关键决策：** 采用 `upcomingsimplecoder/vantage` 的模式：**`JudgmentVersion` 一旦创建绝不更新**。始终创建新版本。显式存储差异（`JudgmentDiff`），以支持高效渲染"发生了什么变化"。

---

### 3.2 证据评估 Schema

**最佳参考项目：** `byteseek/Mira`（证据分类法）、`TradingAgents`（`investment_debate_state`）、`thesis-investment-os`（证据层）

**推荐 Schema：**
```typescript
type EvidenceMaterialRole = 'supporting' | 'contra' | 'reference' | 'neutral';
type EvidenceImpact = 'supports' | 'weakens' | 'conflicts' | 'undetermined';
type EvidenceVerification = 'verified' | 'pending' | 'expired' | 'conflict' | 'unavailable';
type EvidenceMateriality = 'high' | 'medium' | 'low';  // 来自 Mira

interface PremiseEvidence {
  id: string;
  premiseId: string;          // 影响的是哪个前提假设
  judgmentId: string;
  
  // 内容
  text: string;               // 证据陈述
  source: EvidenceSource;     // 结构化来源引用
  
  // 评估维度（Alpha 的核心模型）
  materialRole: EvidenceMaterialRole;
  impactOnPremise: EvidenceImpact;
  verificationStatus: EvidenceVerification;
  materiality: EvidenceMateriality;   // 来自 Mira 的补充维度
  
  // 归因
  addedByAI: boolean;
  reviewItemId: string | null;  // 由哪个审阅会话添加
  
  // 时间维度
  observedAt: Date;
  createdAt: Date;
  expiresAt: Date | null;     // 用于时效性证据
}

interface EvidenceSource {
  type: 'filing' | 'earnings_call' | 'news' | 'data' | 'management_statement' | 'research_report' | 'user_note';
  url: string | null;
  title: string | null;
  publishedAt: Date | null;
  author: string | null;
  dataProvider: string | null;  // 'yahoo', 'fmp', 'polygon' 等
}
```

**来自 TradingAgents 的核心洞察：** `investment_debate_state` 存储完整的辩论记录（`bull_history`、`bear_history`）——Alpha 应将其作为原始 AI 生成的证据评估记录，与结构化的 `PremiseEvidence` 记录并行存储。这样用户可以直接阅读 AI 的推理过程，同时不丢失结构化数据。

---

### 3.3 监控条件引擎

**最佳参考项目：** Ghostfolio 的 `Rule` 抽象类、Maybe Finance 的 `rule_conditions` 树

**推荐架构：**

```typescript
// 自然语言条件（用户输入）
interface MonitorCondition {
  id: string;
  judgmentId: string;
  naturalLanguage: string;   // "当毛利率跌破 40% 时提醒我"
  status: 'active' | 'paused' | 'triggered' | 'expired';
  latestRuleVersionId: string;
  createdAt: Date;
}

// 已编译规则（不可变，类似 vantage 的版本化评分）
interface MonitorRuleVersion {
  id: string;
  conditionId: string;
  version: number;
  compiledAt: Date;
  
  // 已编译的条件树（来自 Maybe Finance 的 rule_conditions）
  conditions: RuleConditionNode;
  
  // 评估元数据
  dataRequirements: DataRequirement[];  // 需要获取哪些金融数据
  evaluationFrequency: 'real_time' | 'daily' | 'weekly' | 'earnings';
  compiledByModel: string;             // 由哪个 AI 编译
}

// 条件树节点（来自 Maybe Finance 的 parent_id 模式）
interface RuleConditionNode {
  type: 'leaf' | 'and' | 'or';
  // 叶节点字段：
  metric?: string;           // 例如 "gross_margin_ttm"（滚动十二个月毛利率）
  operator?: '>' | '<' | '>=' | '<=' | '==' | 'crosses_below' | 'crosses_above';
  threshold?: number;
  // 复合节点字段：
  children?: RuleConditionNode[];
}

// 条件评估器抽象基类（来自 Ghostfolio 的 Rule 模式）
abstract class MonitorConditionEvaluator {
  abstract evaluate(context: EvaluationContext): TriggerResult;
  abstract getDataRequirements(): DataRequirement[];
  abstract getDescription(): string;
}

interface TriggerResult {
  triggered: boolean;
  triggeredAt: Date;
  reason: string;           // "毛利率降至 38.2%，低于 40% 阈值"
  currentValue: number;
  thresholdValue: number;
  metric: string;
}
```
**编译流程：**
1. 用户在 Alpha 中以自然语言编写条件
2. LLM（低成本/快速模型）解析为 `RuleConditionNode` 树 + `DataRequirement[]`
3. 结果编译为 `MonitorRuleVersion`（不可变）
4. 评估引擎按计划运行 `MonitorConditionEvaluator.evaluate()`
5. 触发时：创建与 `MonitorRuleVersion` 关联的 `ReviewItem`

---

### 3.4 审查工作流状态机

**最佳参考：** TradingAgents（辩论机制、`PortfolioDecision` schema）、FinRobot（IC 备忘录格式）、thesis-investment-os（决策卡）

**状态机：**
```
ReviewItem（已创建）
  → status: 'pending'（待处理）
  → 用户打开审查
  → status: 'in_review'（审查中）
  → 用户查看证据（AI + 用户来源）
  → AI 生成证据评估（改编自 TradingAgents 的辩论机制）
  → 用户提交 ReviewDisposition
  → status: 'completed'（已完成）
  → JudgmentVersion.version++（若 disposition ∈ {keep, adjust, close}）
```

**ReviewItem Schema：**
```typescript
interface ReviewItem {
  id: string;
  judgmentId: string;
  triggeredBy: 'monitor_condition' | 'user_request' | 'scheduled' | 'earnings_event';
  triggerRuleVersionId?: string;   // 若由 MonitorCondition 触发
  triggerReason: string;           // 人类可读的触发原因
  status: 'pending' | 'in_review' | 'snoozed' | 'completed' | 'skipped';
  priority: 'urgent' | 'normal' | 'low';
  createdAt: Date;
  snoozedUntil?: Date;
  completedAt?: Date;
  dispositionId?: string;
}

// 改编自 TradingAgents 的 PortfolioDecision + thesis-investment-os 的决策卡
interface ReviewDisposition {
  id: string;
  reviewItemId: string;
  
  // 核心决策
  action: 'keep' | 'adjust' | 'deep_research' | 'wait' | 'close';
  rationale: string;                 // 来自 TradingAgents 的 executive_summary
  
  // 前提更新（若 action ∈ {adjust}）
  premiseUpdates: PremiseUpdate[];
  
  // 证据评估（来自 TradingAgents 的 investment_debate_state）
  evidenceAssessment: {
    supportingEvidence: string[];
    contradictingEvidence: string[];
    overallVerdict: 'confirmed' | 'weakened' | 'invalidated' | 'unchanged';
    aiDebateTranscript?: string;   // 若 AI 辅助，保存原始多空辩论内容
  };
  
  // 由此创建的新判断版本
  resultingJudgmentVersionId?: string;
  
  // 事后复盘（若 action = 'close'）——来自 Mira
  postmortem?: {
    outcomeVerdict: 'thesis_confirmed' | 'thesis_failed' | 'incomplete' | 'external_factor';
    lessonsLearned: string;
    premisesValidated: string[];
    premisesInvalidated: string[];
  };
  
  createdAt: Date;
  aiAssisted: boolean;
  aiModelVersion?: string;
}
```

---

### 3.5 金融数据组件（图表）

**最佳参考：** react-financial-charts（MIT，模块化）、TradingView Lightweight Charts（Apache-2.0，高性能）、TradingAgents 的领域专用数据函数

**库选型：**

| 组件 | 推荐库 | 理由 |
|---|---|---|
| `KeyMetricTrendChart` | TradingView Lightweight Charts | 高性能、专业外观、针对时间序列优化 |
| `ExpectedVsActualDiff` | Recharts `BarChart` | 简单柱状对比，条件着色方便 |
| `PremiseStatusMatrix` | 自定义 React + SVG/CSS Grid | 无现成库——需自行构建 |
| `JudgmentVersionDiff` | 自定义 React | Git diff 风格——无需图表库 |
| `EvidenceSourceDrawer` | 自定义 React | 抽屉/面板组件——非图表 |

**`KeyMetricTrendChart` 数据契约：**
```typescript
interface KeyMetricTrendChartProps {
  metric: string;                  // 例如 "gross_margin"
  timeSeries: { date: string; value: number; }[];
  annotations: ChartAnnotation[];   // 财报发布、判断版本变更等标注
  expectedBand?: { upper: number; lower: number; date: string }[];
  thresholdLines?: ThresholdLine[]; // 来自 MonitorCondition 的阈值线
}

interface ChartAnnotation {
  date: string;
  type: 'earnings' | 'judgment_version' | 'evidence' | 'monitor_trigger';
  label: string;
  color: string;
}
```

---

### 3.6 AI 研究编排

**最佳参考：** TradingAgents（LangGraph 图结构）、FinRobot（确定性计算 + LLM 叙述）、OpenBB（提供商抽象）

**Alpha 的研究编排 Pipeline：**

```typescript
// 阶段 1：数据采集（工具节点——来自 TradingAgents 模式）
const toolNodes = {
  financials: ToolNode([fetchIncomeStatement, fetchBalanceSheet, fetchCashFlow]),
  metrics:    ToolNode([fetchKeyMetrics, fetchRatios, fetchSegmentData]),
  events:     ToolNode([fetchEarningsCalendar, fetchFilings, fetchNews]),
  estimates:  ToolNode([fetchAnalystEstimates, fetchGuidance]),
};

// 阶段 2：证据生成（改编自 TradingAgents 的分析师 Agent）
// 每个分析师 Agent：
//   1. 接收其领域的财务数据
//   2. 评估判断中的每个前提
//   3. 返回结构化的 EvidenceAssessment（而非纯文本）

// 阶段 3：证据整合（改编自 TradingAgents 的 Research Manager）
interface EvidenceConsolidation {
  premiseAssessments: {
    premiseId: string;
    supportingEvidence: GeneratedEvidence[];
    contradictingEvidence: GeneratedEvidence[];
    overallImpact: EvidenceImpact;
    confidence: 'low' | 'medium' | 'high';
  }[];
  financialComponents: StandardizedFinancialComponent[];  // Alpha 的渲染组件
  reviewRecommendation: ReviewDisposition['action'];
  reasoning: string;
}

// 阶段 4：确定性计算（来自 FinRobot 原则）
// 证据中的所有数字必须可追溯至函数调用，而非 LLM 生成
function computeGrossMarginTrend(incomeStatements: IncomeStatement[]): MetricTrend {
  // 确定性计算——传给 LLM 进行叙述
  return incomeStatements.map(q => ({
    date: q.period,
    value: (q.grossProfit / q.revenue) * 100
  }));
}
```

---

### 3.7 投资组合/观察列表管理

**最佳参考：** Ghostfolio（`SymbolProfile` + `watchedBy`）、Maybe Finance（`securities` + `holdings`）、cupel（观察列表文件夹结构）

**推荐 Schema：**
```typescript
// 改编自 Ghostfolio 的 SymbolProfile + Maybe Finance 的 securities
interface InvestmentSubject {
  id: string;
  userId: string;
  ticker: string;
  name: string;
  currency: string;
  exchange?: string;            // 来自 Maybe Finance 的 exchange_mic
  country?: string;
  assetClass: 'equity' | 'etf' | 'fixed_income' | 'commodity' | 'crypto' | 'other';
  
  // 数据提供商映射（来自 Ghostfolio 的 DataSource 枚举）
  dataSource: 'yahoo' | 'fmp' | 'polygon' | 'manual';
  logoUrl?: string;
  
  // 判断关联
  activeJudgmentId?: string;    // 该标的当前有效判断
  judgmentStatus?: JudgmentStatus;
  
  // 标签（来自 Ghostfolio 的 Tag 模型）
  tags: string[];
  
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 4. 技术采纳路线图

### 第一层：直接采纳（低风险，高价值）

| 内容 | 来源 | 采纳方式 |
|---|---|---|
| **`Rule` 抽象类模式** | Ghostfolio | 移植为 TypeScript，用于 `MonitorConditionEvaluator`；接口完全一致 |
| **`rule_conditions` 树 Schema** | Maybe Finance | 将 `condition_type`/`operator`/`value` + `parent_id` 映射为 TypeScript；使用 Prisma |
| **`Fetcher` 抽象类** | OpenBB | 将 `transform_query → extract_data → transform_data` 移植为 TypeScript 泛型 |
| **`PortfolioDecision` Pydantic Schema** | TradingAgents | 转换为 Zod schema，用于 Alpha 的 `ReviewDispositionOutput`；字段相同 |
| **`investment_debate_state` 结构** | TradingAgents | 以 JSONB 存储于 `ReviewItem`，用于 AI 生成的辩论记录 |
| **`SentimentBand` 6 级枚举** | TradingAgents | 用于 `EvidenceImpact`——`BULLISH/MILDLY_BULLISH/NEUTRAL/MIXED/MILDLY_BEARISH/BEARISH` |
| **证据日志分类体系** | Mira | 采纳 `materialRole` + `materiality` + `verificationStatus` 三个维度 |
| **`postmortem` 概念** | Mira | 在 `action = 'close'` 时添加至 `ReviewDisposition` |
| **论文卡 Schema** | thesis-investment-os | 直接作为 `JudgmentVersion` 字段的模型 |
| **不可变版本化** | vantage | 永不修改 `JudgmentVersion`；始终追加并附带 `prompt_version` |
| **分数历史追踪** | vantage | 向 `JudgmentVersion` 添加 `agentModelVersion` + `formulaVersion` |
| **`data_enrichments` 多态** | Maybe Finance | 用于任意实体上 AI 生成的元数据 |
| **`chats`/`messages` AI 历史** | Maybe Finance | 用于快速验证会话的持久化 |
| **断点续传** | TradingAgents | 使用 LangGraph `SqliteSaver` 实现深度研究工作区的会话恢复 |

### 第二层：改造采纳（中等工作量，高价值）

| 内容 | 来源 | 所需改造 |
|---|---|---|
| **LangGraph 图结构** | TradingAgents | 将交易 Agent（买入/卖出/持有）替换为证据评估 Agent（支持/反对）；改造状态 Schema |
| **多分析师工具节点** | TradingAgents | 更换领域专用工具：`financials`、`metrics`、`events`、`estimates`，替代原有市场/社交/新闻/基本面 |
| **`SymbolProfile` Schema** | Ghostfolio | 添加 `activeJudgmentId`、`judgmentStatus` 字段；移除交易专用字段 |
| **`DataSource` 枚举** | Ghostfolio | 为 Alpha 的数据提供商（Polygon、FMP、Intrinio 等）扩展 |
| **Prisma Schema 约定** | Ghostfolio | 作为索引模式、UUID 主键、`@@unique` 约束的参考 |
| **"确定性计算"** | FinRobot | 构建 TypeScript 金融计算库；所有指标在 LLM 处理前完成计算 |
| **制品追踪** | lossless-group/memo-orchestrator | 改造用于研究工作区中的 `ResearchArtifact` 版本化 |
| **记忆/反思日志** | TradingAgents | 将 `TradingMemoryLog` 改造为 `JudgmentMemoryLog`：每次 AI 审查时注入逐判断的历史记录 |
| **`instrument_context` 解析** | TradingAgents | 在任何 AI 推理之前进行确定性公司身份解析 |
| **Provider/Fetcher TypeScript 泛型** | OpenBB | 完整移植为 TypeScript，使用 `QueryParams` + `StandardizedData` 泛型 |
| **react-financial-charts 组合** | react-financial-charts | 利用其图表原语组合构建 Alpha 的 `KeyMetricTrendChart` |

### 第三层：从零构建（无开源参考）

| 内容 | 原创原因 | 备注 |
|---|---|---|
| **`JudgmentVersion` Diff 渲染** | 现有金融工具均无显式判断 diff | 参考 Git diff UI 模式；构建自定义 React 组件 |
| **`PremiseStatusMatrix`** | Alpha 独有 | 二维网格：前提 × 证据维度；自定义 SVG |
| **监控条件编译器** | 基于 LLM 的自然语言→结构化编译是新方向 | 使用 GPT-4o/Claude 进行结构化输出的 Prompt 工程；通过测试套件验证 |
| **`ReviewItem` 分诊仪表板** | Alpha 核心 UX 创新 | "3 秒扫视"视图——无开源类比 |
| **证据来源抽屉** | Alpha 来源追踪专有 | 简单面板组件；无需额外库 |
| **判断版本 Diff 视图** | Alpha 专有 | Git diff 风格，应用于投资前提 |
| **前提预期追踪** | 最接近：thesis-investment-os 预测账本 | 构建带实际值 vs. 预测值对比的 `PremiseExpectation` |

---

## 5. 许可证兼容性矩阵

| 项目 | 许可证 | 商业使用 | 修改 | 分发 | 备注 |
|---|---|---|---|---|---|
| **TradingAgents** | Apache-2.0 ✅ | 是 | 是 | 是（需署名） | Alpha 的最佳许可证 |
| **ai-hedge-fund** | MIT ✅ | 是 | 是 | 是 | 宽松许可 |
| **FinRobot** | Apache-2.0 ✅ | 是 | 是 | 是 | 最佳许可证 |
| **byteseek/Mira** | Apache-2.0 ✅ | 是 | 是 | 是 | 仅借鉴概念 |
| **thesis-investment-os** | MIT ✅ | 是 | 是 | 是 | 宽松许可 |
| **cupel** | MIT ✅ | 是 | 是 | 是 | 宽松许可 |
| **kgajjala/rwh** | MIT ✅ | 是 | 是 | 是 | 宽松许可 |
| **vantage** | MIT ✅ | 是 | 是 | 是 | 宽松许可 |
| **tradingcodex** | Apache-2.0 ✅ | 是 | 是 | 是 | 需署名 |
| **lossless-group/memo-orchestrator** | MIT ✅ | 是 | 是 | 是 | 宽松许可 |
| **react-financial-charts** | MIT ✅ | 是 | 是 | 是 | 宽松许可 |
| **TradingView LW Charts** | Apache-2.0 ✅ | 是 | 是 | 是 | 图表最佳选择 |
| **Ghostfolio** | AGPL-3.0 ⚠️ | 需商业许可证 | 是，但须开源 | 需开源或商业许可证 | **禁止复制代码**——仅借鉴模式 |
| **Maybe Finance** | AGPL-3.0 ⚠️ | 同 Ghostfolio | 同上 | 同上 | **禁止复制代码**——仅借鉴 Schema 模式 |
| **OpenBB** | AGPL-3.0 ⚠️（核心） | 同上 | 同上 | 同上 | 扩展包可能为 MIT；请逐包确认 |
| **Portfolio Performance** | EPL-1.0 🟡 | 使用可以 | 是 | 有要求 | 仅借鉴概念 |
| **Firefly III** | AGPL-3.0 ⚠️ | 同 Ghostfolio | 同上 | 同上 | 与 Alpha 无关 |

### 许可证使用指引

**可安全复制代码的项目：** TradingAgents、ai-hedge-fund、FinRobot、Mira、thesis-investment-os、cupel、vantage、lossless-group/memo-orchestrator、react-financial-charts、TradingView LW Charts。

**仅借鉴模式（不可复制代码）：** Ghostfolio、Maybe Finance、OpenBB 核心。这些 AGPL 项目的架构模式、Schema 设计和 API 契约均可自由学习——但将源代码复制进商业产品会触发 AGPL 义务。请在 TypeScript 中独立重新实现。

---

## 附录 A：研究成果指导下的关键设计决策

### A1. "不可变 JudgmentVersion" vs. "可编辑 Premise"

研究发现两种流派：
- **vantage** / **kgajjala/rwh**：不可变版本化记录——每次变更均创建新版本
- **Maybe Finance** / **Firefly III**：可编辑记录，附带审计日志

**Alpha 应采用不可变版本**（vantage 模式），理由如下：
1. 投资判断的完整性要求精确知道某一特定时刻的信念内容
2. 版本间的 Diff 是核心产品价值——不可变记录使计算变得容易
3. 有利于监管合规

### A2. 存储 AI 辩论记录

TradingAgents 将完整的 `bull_history` / `bear_history` 存储为消息列表。Alpha 应采用相同做法：
- 将原始 AI 辩论记录与结构化的 `PremiseEvidence` 记录并排存储
- 允许用户随时查阅 AI 的推理过程
- 不能仅依赖结构化数据——叙述性内容同样具有价值

### A3. 确定性数字原则（FinRobot）

AI 生成的证据陈述中，每个数字都必须可追溯至某次函数调用。Alpha 的实现方式：
1. 从数据提供商获取原始财务数据
2. 执行确定性计算（TypeScript）
3. 将计算结果以明确数值的形式传入 LLM 的 Prompt
4. LLM 负责叙述——绝不自行编造数字
5. 将来源函数调用及其输入作为溯源元数据存储

### A4. 将"监控条件"与"审查触发"分离

Ghostfolio 将规则评估与用户通知混为一谈。Alpha 必须将其分离：
- `MonitorCondition`——描述"什么"（当毛利率低于 40% 时）
- `MonitorRuleVersion`——描述编译后的"如何"（可评估的条件树 + 数据需求）
- `EvaluationRun`——描述"何时/结果"（每次条件被检查时的记录）
- `ReviewItem`——描述需要用户操作的内容（条件触发时创建）

### A5. 3 秒扫视视图

现有项目均未解决 Alpha 的核心 UX 问题：在约 3 秒内判断哪些投资需要关注。最接近的参考：
- Ghostfolio 的投资组合摘要（一瞥显示持仓表现）
- Maybe Finance 的仪表板（一瞥显示账户余额）

Alpha 必须原创构建：一个信息流风格的视图，每张卡片显示：
- 标的代码 + 名称
- 判断状态变化（附可视化 Diff）
- 触发原因（哪个监控条件触发）
- 触发后经过的时间
- 一键"开始审查"按钮

关键技术挑战：要使该视图在 3 秒内加载完毕，需要在触发时预先计算并缓存 Diff，而非在查看时实时计算。

---

## 附录 B：值得持续关注的新兴项目

| 项目 | 关注理由 |
|---|---|
| **monarchjuno/tradingcodex**（Apache-2.0） | 完整的投资 OS，含基于工作区的研究制品与决策记忆；303 颗星，2026 年仍活跃 |
| **byteseek/Mira**（Apache-2.0） | 与 Alpha 概念上最为契合；架构细节或将逐步开源 |
| **upcomingsimplecoder/vantage**（MIT） | 带证据引用的版本化评分及完整 API；或将发布数据库 Schema |

---

*报告生成于 2026-08-06。所有 GitHub 链接已于报告日期验证。星标数量为近似值。许可证信息从各仓库 LICENSE 文件中提取。*
