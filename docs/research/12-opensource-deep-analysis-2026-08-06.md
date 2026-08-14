# Open-Source Deep Analysis: Technical Reference for Alpha's Architecture
**Date:** 2026-08-06  
**Purpose:** Inform technical architecture of Alpha — an AI-native investment judgment workbench  
**Scope:** 15 open-source projects across 5 categories, with actual source code analysis

---

## 1. Executive Summary

Alpha's core loop — *open → see which judgment changed in ~3 seconds → complete evidence-backed review in ~10 minutes* — has no direct open-source precedent. Existing tools either focus on portfolio *tracking* (transactions, P&L, allocations) or AI *research generation* (multi-agent reports), but none combine **judgment versioning**, **structured premise-evidence tracking**, **monitor conditions**, and a **review disposition workflow** into a coherent product.

However, specific modules from the projects below can be adopted directly or adapted:

### Top 5 Projects to Borrow From

| Priority | Project | What to Borrow | Why |
|---|---|---|---|
| 🥇 **1** | **TradingAgents** | Bull/bear debate schema, LangGraph graph structure, `investment_debate_state`, structured output Pydantic models | The most complete open-source implementation of adversarial investment reasoning — directly maps to Alpha's evidence assessment and review workflow |
| 🥈 **2** | **byteseek/Mira** | Evidence log taxonomy, thesis system object naming (`expectation_map`, `event_delta`, `decision_log`, `postmortem`) | Only project that explicitly models "evidence-tracked refreshable investment theses" — the closest conceptual overlap with Alpha |
| 🥉 **3** | **Ghostfolio** | `Rule` abstract class pattern for monitor conditions, Prisma schema conventions, `SymbolProfile` + watchlist architecture | Most mature TypeScript/Prisma investment app; its rule evaluation pattern is a direct reference for Alpha's `MonitorRuleVersion` compilation |
| **4** | **FinRobot** | "Deterministic Compute, LLM Narration" principle; 13-chapter traceable report structure; evidence links with numeric provenance | Solves Alpha's core credibility problem: numbers must come from deterministic code, not LLM hallucination |
| **5** | **OpenBB Platform** | `Provider`/`Fetcher` abstract class pattern for financial data connectors; `transform_query → extract_data → transform_data` pipeline | Reference architecture for Alpha's financial data layer — supports multiple data sources with a consistent interface |

### Most Actionable Finding

**TradingAgents' `investment_debate_state` schema and `schemas.py` (Pydantic structured output) is the single most directly borrowable artifact.** The bull/bear → judge → decision pipeline maps 1:1 to Alpha's evidence-assessment workflow. The `ResearchPlan`, `PortfolioDecision`, and `SentimentReport` Pydantic models can be adapted as TypeScript Zod schemas for Alpha's AI-powered quick verification feature.

---

## 2. Per-Project Deep Analysis

### 2.1 Ghostfolio
**GitHub:** https://github.com/ghostfolio/ghostfolio  
**License:** AGPL-3.0 (non-commercial open-source; commercial use requires separate license)  
**Stars:** ~10K | **Stack:** NestJS + Angular + Prisma + PostgreSQL + Redis

#### What It Does
Open-source wealth management platform. Tracks investment transactions, computes portfolio performance, runs portfolio health rules ("X-Ray"), and syncs market data from multiple providers.

#### Relevance to Alpha
Ghostfolio is Alpha's closest structural cousin in the portfolio-tracker space. While it tracks *positions* rather than *judgments*, its architecture contains directly reusable patterns for:
- Symbol/asset profile management (Alpha's watchlist)
- Monitor condition rule engine (Alpha's `MonitorRuleVersion`)
- Data provider abstraction (Alpha's financial data fetching)
- Tag system for annotation (Alpha's evidence labeling)

#### Key Source Files Analyzed

| File | Path | Relevance |
|---|---|---|
| Prisma Schema | `prisma/schema.prisma` | Data model reference |
| Rule Abstract Class | `apps/api/src/models/rule.ts` | Monitor condition engine pattern |
| Concrete Rule Example | `apps/api/src/models/rules/account-cluster-risk/current-investment.ts` | Rule evaluation pattern |
| Portfolio Service | `apps/api/src/app/portfolio/portfolio.service.ts` | Portfolio computation patterns |

#### Key Data Models Worth Borrowing

**Prisma Schema Pattern (rule.ts):**
```typescript
// Ghostfolio's abstract Rule — reference for Alpha's MonitorRuleVersion
export abstract class Rule<T extends RuleSettings> implements RuleInterface {
  private key: string;

  public abstract evaluate(aRuleSettings: T): EvaluationResult;
  public abstract getConfiguration(): Partial<PortfolioReportRule['configuration']>;
  public abstract getName(): string;
  public abstract getSettings(aUserSettings: UserSettings): T;
}
```

**Concrete Rule Implementation Pattern:**
```typescript
// apps/api/src/models/rules/account-cluster-risk/current-investment.ts
// Pattern: evaluate() returns { evaluation: string, value: boolean }
// getConfiguration() returns threshold min/max/step/unit
// getSettings() returns active flag + threshold from user preferences
public evaluate(ruleSettings: Settings) {
  const maxInvestmentRatio = (maxAccount?.investment ?? 0) / totalInvestment || 0;
  if (maxInvestmentRatio > ruleSettings.thresholdMax) {
    return { evaluation: '...', value: false };
  }
  return { evaluation: '...', value: true };
}
```

**SymbolProfile (watchlist/asset model):**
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
→ Alpha can adopt `SymbolProfile` as the base for its `InvestmentSubject` entity.

**Tag System:**
```prisma
model Tag { id String; name String; activities Order[]; accounts TagsOnAccounts[] }
model TagsOnAccounts { accountId String; tagId String; userId String }
```
→ Tags on both orders and accounts — Alpha can use a similar pattern for evidence tagging.

#### Architectural Decisions Worth Adopting
1. **Prisma ORM with PostgreSQL** — mature, type-safe, migration-friendly
2. **Rule as abstract class** — Alpha's `MonitorRuleVersion` should implement a similar `evaluate(context) → TriggerResult` interface
3. **MarketData table** — separate `MarketData` table with `(dataSource, date, symbol)` unique composite key; never mix computed metrics with raw prices
4. **DataSource enum** — enumerate all data providers (YAHOO, ALPHA_VANTAGE, FMP, MANUAL, etc.) at the type level

#### Risks / Limitations
- **AGPL-3.0** — if Alpha is SaaS/commercial, AGPL requires you to open-source any modifications. Must use separately licensed commercial version or avoid direct code copying.
- UI is Angular; Alpha uses React — component code not reusable
- No native AI integration

---

### 2.2 Maybe Finance
**GitHub:** https://github.com/maybe-finance/maybe  
**License:** AGPL-3.0  
**Stars:** ~45K | **Stack:** Ruby on Rails + PostgreSQL + Hotwire

#### What It Does
"Personal finance OS" — tracks accounts, transactions, investments, budgets. Has Plaid integration, AI chat (`chats` + `messages` tables), and an automated rule engine for transaction categorization.

#### Relevance to Alpha
Maybe Finance has the most sophisticated rule-condition architecture of the portfolio trackers. Its `rules → rule_conditions → rule_actions` schema is directly applicable to Alpha's monitor conditions compilation. Also notable: has `data_enrichments` (polymorphic enrichment of any entity) and `chats`/`messages` tables for AI interaction history.

#### Key Data Models Worth Borrowing

**Rule Condition Schema (from `db/schema.rb`):**
```ruby
create_table "rules" do |t|
  t.uuid "family_id"
  t.string "resource_type"   # e.g. "Transaction"
  t.date "effective_date"
  t.boolean "active"
  t.string "name"
end

create_table "rule_conditions" do |t|
  t.uuid "rule_id"
  t.uuid "parent_id"         # hierarchical conditions (AND/OR nesting)
  t.string "condition_type"  # e.g. "amount_greater_than"
  t.string "operator"        # e.g. "and", "or"
  t.string "value"
end

create_table "rule_actions" do |t|
  t.uuid "rule_id"
  t.string "action_type"     # e.g. "set_category", "set_merchant"
  t.string "value"
end
```

This tree-structured condition model (`parent_id`) compiles a human-readable rule into evaluable logic — directly analogous to Alpha's `MonitorRuleVersion` compiling a natural-language condition into a structured check.

**Securities and Holdings:**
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

**AI Chat History:**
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
→ Alpha's "Quick Verification" sessions should persist chat history with `reasoning: boolean` and the underlying financial components returned.

**Data Enrichments (polymorphic):**
```ruby
create_table "data_enrichments" do |t|
  t.string "enrichable_type"    # e.g. "Security"
  t.uuid "enrichable_id"
  t.string "source"             # e.g. "openai", "user"
  t.string "attribute_name"     # e.g. "description", "sector"
  t.jsonb "value"
  t.jsonb "metadata"
end
```
→ Powerful pattern: any entity can receive AI-generated or data-provider enrichments without schema changes. Alpha should adopt this for evidence metadata.

#### Architectural Decisions Worth Adopting
1. **Polymorphic entryable pattern** — `entries` table with `entryable_type`/`entryable_id` for different transaction types; Alpha could use similar for `Evidence` targeting different premise types
2. **`locked_attributes: jsonb`** — attributes synced from Plaid/data providers are "locked" to prevent user overwrite; relevant for Alpha's data integrity
3. **`syncs` table** — tracks sync status (pending/syncing/error) for async data operations; Alpha needs similar for monitor condition evaluation jobs

#### Risks / Limitations
- **AGPL-3.0** — same commercial concern as Ghostfolio
- Ruby/Rails — no reusable code for TypeScript stack
- No investment thesis/judgment concept

---

### 2.3 Portfolio Performance
**GitHub:** https://github.com/buchen/portfolio  
**License:** EPL-1.0 (Eclipse Public License — permissive for use, less so for distribution)  
**Stars:** ~5K | **Stack:** Java + SWT (desktop application)

#### What It Does
Mature Java desktop app for tracking securities portfolios with historical performance, IRR, TWR, benchmarks.

#### Relevance to Alpha
Limited direct relevance due to Java/desktop stack mismatch. However, notable for its **performance calculation methodology**: TWR (time-weighted return) and IRR (internal rate of return) implementations that Alpha's portfolio summary may need to reference. Also has a clean `Transaction` object model with security reference, date, quantity, price, and fees.

#### Key Concepts Worth Understanding
- **TWR calculation** — divides portfolio history into sub-periods between cash flows; relevant if Alpha tracks performance over time
- **Security master** with exchange, currency, ISIN, ticker — multi-identifier security model

#### Risks / Limitations
- Java + SWT desktop — not reusable for web
- EPL-1.0 has distribution requirements

---

### 2.4 Firefly III
**GitHub:** https://github.com/firefly-iii/firefly-iii  
**License:** AGPL-3.0  
**Stars:** ~18K | **Stack:** PHP + Laravel + MySQL/PostgreSQL

#### Relevance to Alpha
Very limited. Firefly III is primarily a personal finance/budgeting tool with transaction categorization. The rule engine is simpler than Maybe Finance's. Not worth deep analysis for Alpha.

**Borrow:** Nothing directly. The concept of "piggy banks" (savings goals) is irrelevant to Alpha's investment judgment workflow.

---

### 2.5 TradingAgents
**GitHub:** https://github.com/TauricResearch/TradingAgents  
**License:** Apache-2.0 ✅ (commercially usable)  
**Stars:** ~8K | **Stack:** Python + LangGraph + Pydantic

#### What It Does
Multi-agent LLM financial trading framework. Deploys specialized agents (Fundamentals Analyst, Sentiment Analyst, News Analyst, Technical Analyst, Bull Researcher, Bear Researcher, Trader, Risk Manager, Portfolio Manager) that collaborate through structured debates to reach investment decisions.

#### Relevance to Alpha
**Highest relevance of all research projects.** The multi-agent debate pipeline maps directly to Alpha's review workflow:

| TradingAgents Concept | Alpha Analog |
|---|---|
| `investment_debate_state.bull_history` | Supporting evidence for a premise |
| `investment_debate_state.bear_history` | Contra evidence for a premise |
| `investment_debate_state.judge_decision` | `ReviewDisposition` recommendation |
| `ResearchPlan` (structured output) | Evidence assessment summary |
| `PortfolioDecision.investment_thesis` | Updated `JudgmentVersion` body |
| `SentimentReport.overall_band` | Directional indicator in Alpha's `KeyMetricTrendChart` |
| Checkpoint resume (LangGraph SqliteSaver) | Alpha's research workspace persistence |

#### Key Source Files Analyzed

| File | Path | Content |
|---|---|---|
| Structured Output Schemas | `tradingagents/agents/schemas.py` | Pydantic models for all agent outputs |
| Graph Orchestration | `tradingagents/graph/trading_graph.py` | LangGraph setup, agent orchestration |
| State Structure | `tradingagents/graph/trading_graph.py` | `_log_state()` shows full state schema |

#### Specific Data Models Worth Borrowing

**`PortfolioDecision` — adapt as Alpha's `ReviewDisposition` structured output:**
```python
class PortfolioDecision(BaseModel):
    rating: PortfolioRating  # Buy/Overweight/Hold/Underweight/Sell
    executive_summary: str   # 2-4 sentence action plan
    investment_thesis: str   # Detailed reasoning anchored in evidence
    price_target: float | None
    time_horizon: str | None # "3-6 months"
```

**Adapt to Alpha's TypeScript:**
```typescript
// Alpha's ReviewDisposition structured output (adapted from TradingAgents)
interface ReviewDispositionOutput {
  disposition: 'keep' | 'adjust' | 'deep_research' | 'wait' | 'close';
  executive_summary: string;     // what changed
  premise_updates: PremiseUpdate[]; // which premises to update
  evidence_assessment: {
    supporting: string[];        // evidence that supports the premise
    contradicting: string[];     // evidence that weakens it
    verdict: 'confirmed' | 'weakened' | 'invalidated' | 'unchanged';
  };
  confidence: 'low' | 'medium' | 'high';
}
```

**`investment_debate_state` — adapt as Alpha's `EvidenceAssessment` state:**
```python
# Full debate state stored per-run
{
  "bull_history": [...],    # list of bull arguments
  "bear_history": [...],    # list of bear arguments
  "history": [...],         # interleaved debate transcript
  "current_response": "...",
  "judge_decision": "..."   # final verdict
}
```

**`SentimentReport` with `SentimentBand` enum:**
```python
class SentimentBand(str, Enum):
    BULLISH = "Bullish"
    MILDLY_BULLISH = "Mildly Bullish"
    NEUTRAL = "Neutral"
    MIXED = "Mixed"        # ← important: "Mixed" vs "Neutral" distinction
    MILDLY_BEARISH = "Mildly Bearish"
    BEARISH = "Bearish"
```
→ Alpha's `EvidenceImpact` enum should adopt this 6-tier approach rather than a binary supports/weakens.

**Signal model — for quantitative alpha models:**
```python
class Signal(BaseModel):
    model_name: str
    ticker: str
    date: str
    value: float          # -1.0 (bearish) to +1.0 (bullish)
    reasoning: str | None # human-readable rationale
    components: dict[str, float]  # decomposition
    metadata: dict[str, Any]
```

#### LangGraph Graph Architecture (from `trading_graph.py`)

```python
# Tool nodes by domain — each agent gets only the tools it needs
self.tool_nodes = {
    "market": ToolNode([get_stock_data, get_indicators, get_verified_market_snapshot]),
    "social": ToolNode([get_news]),
    "news":   ToolNode([get_news, get_global_news, get_insider_transactions, get_macro_indicators]),
    "fundamentals": ToolNode([get_fundamentals, get_balance_sheet, get_cashflow, get_income_statement]),
}

# State structure logged per run:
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

**Checkpoint Resume Pattern:**
```python
# SqliteSaver per ticker — enables resuming interrupted research sessions
saver = get_checkpointer(data_cache_dir, company_name)
self.graph = self.workflow.compile(checkpointer=saver)
```
→ Alpha's ResearchWorkspace should implement similar persistence for interrupted deep research sessions.

**Memory/Reflection Pattern:**
```python
# Decision log — stores past decisions for same ticker
self.memory_log.store_decision(ticker, trade_date, final_trade_decision)
# Next run: fetch past decisions → inject into Portfolio Manager prompt
past_context = self.memory_log.get_past_context(company_name)
```
→ Alpha's `JudgmentVersion` history is the structured version of this pattern — but Alpha makes it first-class and user-visible rather than hidden in a text log.

#### Architectural Decisions Worth Adopting
1. **Separate "deep_think_llm" and "quick_think_llm"** — use different models for heavy reasoning (debate, final decision) vs. quick classification (signal extraction)
2. **Graph-shape-affecting config invalidates checkpoints** — if the pipeline changes (different analysts, debate rounds), force a fresh start
3. **`resolve_instrument_identity()` before graph runs** — deterministic yfinance lookup prevents all agents hallucinating different company names
4. **`_nullish_float_to_none` validator** — handle LLM's tendency to write "None" or "N/A" into numeric fields

#### Risks / Limitations
- Apache-2.0 ✅ — fully commercially usable
- Python-only — architecture reference only; TypeScript implementation needed
- Focused on trading signals, not investment thesis management
- No native persistence layer for theses

---

### 2.6 virattt/ai-hedge-fund
**GitHub:** https://github.com/virattt/ai-hedge-fund  
**License:** MIT ✅  
**Stars:** ~35K | **Stack:** Python + LangGraph + Pydantic

#### What It Does
Multi-agent hedge fund simulation. Uses specialized alpha-model agents (Warren Buffett style, Peter Lynch style, Ben Graham style, etc.) that each produce `Signal` objects, which are aggregated into portfolio decisions.

#### Relevance to Alpha
Complementary to TradingAgents. The key differentiator: **named alpha models** (each agent has an identity and style). Alpha's premise-evidence system should similarly allow users to tag evidence with a perspective/framework (e.g., "Buffett quality lens", "growth thesis", "technical trigger").

**`Signal` Model — Clean reference for evidence scoring:**
```python
class Signal(BaseModel):
    model_name: str   # which agent produced it, e.g. "buffett", "pead"
    ticker: str
    date: str         # as-of date the view was formed
    value: float      # conviction -1.0 (bearish) to +1.0 (bullish)
    reasoning: str | None
    components: dict[str, float]  # decomposition of the signal
    metadata: dict[str, Any]
```

The `components` field is key: it allows decomposing a conviction score into sub-factors (e.g., `{"gross_margin_trend": 0.3, "management_quality": 0.5, "valuation": -0.2}`). Alpha's evidence should similarly decompose into premise-relevant dimensions.

**FundSpec / Mandate YAML:**
```python
# A fund spec (mandate) separates the "what" from the "who" and "how"
# Alpha equivalent: a JudgmentVersion separates the premise (what)
# from the evidence (who/what supports it) and review cadence (how often)
```

**Pipeline module structure:**
- `hedge_fund/pipeline/` — run_cycle, strategies, signals
- `hedge_fund/signals/` — signal generation per model
- `hedge_fund/portfolio/` — portfolio construction from signals

#### Risks / Limitations
- MIT ✅
- Trading-focused (buy/sell/hold); Alpha doesn't make trade recommendations
- No UI for the research interface

---

### 2.7 OpenBB Platform
**GitHub:** https://github.com/OpenBB-finance/OpenBB  
**License:** AGPL-3.0 (core) — some extensions MIT  
**Stars:** ~40K | **Stack:** Python + FastAPI + TypeScript (frontend)

#### What It Does
Modular financial research terminal / platform. Provides a unified interface to 40+ financial data providers with standardized data models.

#### Relevance to Alpha
**Primary relevance: Provider/Fetcher abstraction** — Alpha needs to connect to multiple financial data sources (Yahoo Finance, FMP, Polygon, etc.) with a consistent interface. OpenBB's architecture is the gold standard reference.

#### Key Source Files Analyzed

| File | Path |
|---|---|
| Provider Abstract | `openbb_platform/core/openbb_core/provider/abstract/provider.py` |
| Fetcher Abstract | `openbb_platform/core/openbb_core/provider/abstract/fetcher.py` |
| Provider Interface | `openbb_platform/core/openbb_core/app/provider_interface.py` |

#### Data Provider Abstraction Pattern

**Provider class — registration:**
```python
class Provider:
    def __init__(self, name: str, description: str, website: str | None,
                 credentials: list[str] | None,
                 fetcher_dict: dict[str, type[Fetcher]] | None):
        self.name = name
        self.fetcher_dict = fetcher_dict or {}  # maps query name → Fetcher class
        self.credentials = [f"{name.lower()}_{c}" for c in credentials or []]
```

**Fetcher abstract class — ETL pipeline:**
```python
class Fetcher(Generic[Q, R]):
    @staticmethod
    def transform_query(params: dict[str, Any]) -> Q:
        """Normalize raw params to provider-specific query."""
        raise NotImplementedError

    @staticmethod
    async def aextract_data(query: Q, credentials: dict | None) -> Any:
        """Fetch raw data from provider API."""
        ...

    @staticmethod
    def transform_data(query: Q, data: Any, **kwargs) -> R | AnnotatedResult[R]:
        """Map provider-specific response to standardized model."""
        raise NotImplementedError
```

**Adapt for Alpha (TypeScript):**
```typescript
// Alpha's FinancialDataProvider interface (adapted from OpenBB Fetcher)
interface FinancialDataFetcher<Q extends QueryParams, R extends StandardizedData> {
  transformQuery(params: RawParams): Q;
  extractData(query: Q, credentials: ProviderCredentials): Promise<unknown>;
  transformData(query: Q, raw: unknown): R;
}

// Provider registry
interface FinancialDataProvider {
  name: 'yahoo' | 'fmp' | 'polygon' | 'manual';
  fetchers: Record<string, FinancialDataFetcher<any, any>>;
  credentials: string[];
}
```

#### Widget System (OpenBB's frontend)
OpenBB's frontend implements a widget-based dashboard where each widget corresponds to a financial data endpoint. This maps to Alpha's **standardized financial data components** (KeyMetricTrendChart, ExpectedVsActualDiff, etc.). The key architectural insight: **each component declares its data contract** (what query params it accepts, what data format it renders) — decoupling the visualization from the data fetching.

#### Architectural Decisions Worth Adopting
1. **`transform_query → extract_data → transform_data` pipeline** — always normalize before fetching, always normalize after; never let provider-specific quirks leak into the application layer
2. **`AnnotatedResult[R]`** — wrap results with metadata (source, timestamp, warnings) alongside the data itself
3. **`require_credentials = True/False` class property** — some fetchers don't need auth (Yahoo Finance), some do; encode this at the type level

#### Risks / Limitations
- AGPL-3.0 for core — commercial use risk
- Python only for the provider layer
- Very large codebase; adopt patterns only, not code

---

### 2.8 FinRobot
**GitHub:** https://github.com/AI4Finance-Foundation/FinRobot  
**License:** Apache-2.0 ✅  
**Stars:** ~6K | **Stack:** Python + PydanticAI + FastAPI + React + Tauri (desktop)

#### What It Does
Multi-agent equity research platform. Desktop app (macOS Apple Silicon) that produces 13-chapter research reports with traceable evidence links and numeric provenance. Multi-agent pipeline: Data Agent → Analysis Agent → Modeling Agent → Synthesis Agent → Report Agent, with Bull/Bear/Judge debate agents.

#### Relevance to Alpha
Two highly relevant architectural principles:

**1. "Deterministic Compute, LLM Narration" Principle:**
```
Numbers are code-calculated.
LLM provides reasoning, synthesis, explanation, and report writing.
All financial numbers (DCF, DDM, LBO, WACC) from deterministic Python — not LLM.
```

This is **Alpha's core credibility principle too**: when Alpha's AI says "gross margin dropped from 42% to 38%", that number must come from a verified data source — not LLM generation. The LLM synthesizes narrative and judgment; the numbers are always from deterministic computation with provenance.

**2. Traceable Report Structure (13 chapters):**
Each research output includes: evidence links, numeric provenance trail, IC memo format. This maps to Alpha's `ResearchArtifact` structure in research workspaces.

**3. Multi-agent Pipeline with Lead Orchestrator:**
```
Lead Agent (orchestrator)
  → Data Agent → Analysis Agent → Modeling Agent → Synthesis Agent → Report Agent
  → Bull Agent ↔ Bear Agent → Judge Agent (investment committee)
```

**Adapt for Alpha's quick verification:**
```typescript
// Alpha's QuickVerificationOrchestrator
// (adapted from FinRobot's lead agent pattern)
interface VerificationRequest {
  question: string;          // user's natural language question
  premiseContext: Premise;   // the premise being assessed
  targetComponents: ('KeyMetricTrendChart' | 'ExpectedVsActualDiff' | 'PremiseStatusMatrix')[];
}
```

#### Architectural Decisions Worth Adopting
1. **Strict separation of computation and narration** — all financial metrics computed by TypeScript functions with test coverage; LLM receives computed values and synthesizes language
2. **Evidence links in every AI output** — every claim should trace back to a source with timestamp
3. **IC memo format** — investment committee memo as a structured artifact (not a chat message)
4. **13-chapter report structure** — as a reference for Alpha's `ResearchArtifact` schema

#### Risks / Limitations
- Apache-2.0 ✅
- Desktop-only (macOS); Alpha is web
- Python/Tauri — not directly reusable
- Modelling agents (DCF, LBO) are overkill for Alpha's scope

---

### 2.9 byteseek/Mira
**GitHub:** https://github.com/byteseek/Mira  
**License:** Apache-2.0 ✅  
**Stars:** ~245

#### What It Does
"Agent-native investment research system for evidence-tracked, refreshable investment theses." Generates first-pass thesis coverage, monitoring updates, daily/weekly market briefings, and specialty analyses (earnings, SEC filings, macro). Explicitly models the "evidence log" and "thesis system" as first-class concepts.

#### Relevance to Alpha
**Conceptually the closest project to Alpha's judgment/premise/evidence architecture.** Mira explicitly separates:
- **Evidence log** — "facts, claims" classified and logged
- **Thesis system** — "expectation maps, event deltas, decision logs, postmortems"

These maps almost perfectly onto Alpha's:
- `Premise` + `PremiseEvidence` → Mira's evidence log entries
- `JudgmentVersion` → Mira's thesis card
- `ReviewItem` → Mira's monitoring update
- `ReviewDisposition` → Mira's event delta + decision log

#### Key Concepts to Adopt

**Evidence Log Taxonomy (from Mira's architecture):**
```
Evidence entry fields:
  - fact/claim text
  - source (filing, news, data, management statement)  
  - date observed
  - classification (supporting, contra, reference, neutral)
  - materiality (high, medium, low)
  - verification status (verified, unverified, disputed)
  - links to specific premise(s) it affects
```

**Thesis System Objects:**
- `expectation_map` — what outcomes are expected if the thesis is correct
- `event_delta` — what changed vs. expectations (monitoring update)
- `decision_log` — record of review decisions with rationale
- `postmortem` — final analysis when a thesis closes (why it worked or didn't)

**Alpha's TypeScript adaptation:**
```typescript
type EvidenceClassification = 'supporting' | 'contra' | 'reference' | 'neutral';
type EvidenceMateriality = 'high' | 'medium' | 'low';
type EvidenceVerification = 'verified' | 'pending' | 'expired' | 'conflict' | 'unavailable';

interface PremiseEvidence {
  id: string;
  premiseId: string;
  text: string;
  source: EvidenceSource;  // structured: type, url, date, author
  observedAt: Date;
  materialRole: EvidenceClassification;     // from Mira
  impactOnPremise: EvidenceImpact;          // supports/weakens/conflicts/undetermined
  verificationStatus: EvidenceVerification; // from Alpha's own model
  materiality: EvidenceMateriality;         // from Mira (add this!)
  createdAt: Date;
  createdByAI: boolean;  // was this AI-generated or user-added?
}
```

**Key insight from Mira**: the `postmortem` concept is missing from Alpha's current design. When a judgment is closed (disposition = 'close'), Alpha should prompt the user to write/generate a brief postmortem explaining why the thesis played out or failed. This creates institutional memory.

#### Risks / Limitations
- Apache-2.0 ✅
- Not a deployable product — more of a reference architecture
- Limited implementation detail available (proprietary aspects may not be open-sourced)

---

### 2.10 youngseongshin/thesis-investment-os
**GitHub:** https://github.com/youngseongshin/thesis-investment-os  
**License:** MIT ✅  
**Stars:** ~7

#### What It Does
"Accountability layer for investment agents." Provides: thesis cards, decision cards, prediction ledgers, screener feedback loops, and a devil's advocate pattern. Explicitly designed as a runnable open-source core for building investment thesis systems.

#### Relevance to Alpha
**Most directly architected for Alpha's use case.** The layer architecture maps cleanly:

| Thesis OS Layer | Alpha Feature |
|---|---|
| Evidence layer (data adapters) | Financial data components + evidence ingestion |
| Judgment layer (thesis cards, decision cards) | JudgmentVersion + ReviewDisposition |
| Prediction ledger | Monitor condition outcomes log |
| Devil's advocate pattern | The "contra evidence" generation in AI review |
| Automation harness (recurring jobs) | Monitor condition evaluation schedule |

**Thesis Card Schema (conceptual):**
```
thesis_card:
  subject: str              # company, ETF, macro theme
  thesis_statement: str     # what you believe will happen
  key_premises: [str]       # supporting claims
  invalidation_conditions: [str]  # what would prove the thesis wrong
  time_horizon: str
  created_at: datetime
  status: "active" | "paused" | "closed"
  version: int
```

**Decision Card (review output):**
```
decision_card:
  thesis_id: str
  trigger: str              # what prompted the review
  evidence_reviewed: [EvidenceRef]
  action_taken: str         # keep / adjust / exit / research
  rationale: str
  next_review_date: date
  created_at: datetime
```

**Prediction Ledger:**
```
prediction_entry:
  thesis_id: str
  metric: str               # e.g., "gross margin"
  predicted_value: float
  predicted_by: date        # when prediction was made
  actual_value: float | None  # filled in later
  measured_at: date | None
  outcome: "correct" | "incorrect" | "pending"
```
→ Alpha should implement this as `PremiseExpectation` — a structured forward-looking claim that gets verified when data arrives.

#### Architectural Decisions Worth Adopting
1. **Three-channel discovery pattern** — separate screener, monitor, and user-initiated research flows
2. **Harness contract schema** — each automation job has explicit input/output/failure-policy contract
3. **Screener feedback loop** — screener candidates that were reviewed and closed should feed back to improve screening criteria

---

### 2.11 SamGalanakis/cupel
**GitHub:** https://github.com/SamGalanakis/cupel  
**License:** MIT ✅

#### What It Does
Obsidian-compatible personal investing research companion. Maintains a `~/cupel/` folder with: `PROFILE.md`, `EDGES.md` (circle of competence), `MANDATE.md`, `watchlist/`, `theses/`, `positions/`, `sources/`. Uses wikilinks for idea lineage: `source → edge → watchlist → thesis → position`.

#### Relevance to Alpha
**UI/UX and information architecture reference.** The file-based system is a working model of how individual investors actually want to organize research. Key insight: **idea lineage** — tracing the origin of an investment idea from a source/heuristic through to a position.

**Information Architecture to Borrow:**
- `watchlist/[ticker].md` — lightweight monitoring note (not a full thesis yet)
- `theses/[ticker]-[date].md` — full thesis write-up with premises, bear case, invalidation conditions
- `positions/[ticker].md` — current position with role and size
- **`sources/`** — trusted people and sources; Alpha's evidence should reference these

**Mandate/Profile concept:**
Users define their own investing philosophy constraints (horizon, risk tolerance, position sizing rules) — Alpha could expose this as a user profile that constrains AI-generated recommendations.

---

### 2.12 kgajjala/rwh (Investment Wiki)
**GitHub:** https://github.com/kgajjala/rwh  
**License:** MIT ✅

#### What It Does
Personal investment knowledge base maintained by Claude Code. Each ticker has: `[TICKER].md` (current thesis) + `changelog.md` (per-ticker event log). Uses Git for versioning; Obsidian for display. Claude Code updates both in-place.

#### Relevance to Alpha
**Directly relevant to Alpha's `JudgmentVersion` implementation.** The per-ticker `changelog.md` is the primitive version of what Alpha's judgment versioning tries to formalize. Key insight: **git diff is the version history** — Alpha's versioning system should produce diffs that are as readable as git diffs.

**Workflow to Borrow:**
1. Source material (earnings transcript, 10-K, news) dropped into `raw/`
2. AI processes `raw/` → updates the thesis `wiki/[TICKER].md` in-place
3. AI updates `wiki/[TICKER]/changelog.md` with what changed and why
4. Git commit captures the exact diff

Alpha's `JudgmentVersion` flow:
1. `ReviewItem` triggers review session
2. User reviews evidence with AI assistance
3. User confirms/updates premises
4. New `JudgmentVersion` created with diff from prior version + rationale

---

### 2.13 upcomingsimplecoder/vantage
**GitHub:** https://github.com/upcomingsimplecoder/vantage  
**License:** MIT ✅

#### What It Does
AI deal-sourcing platform with versioned evidence-cited scoring. Companies are scored against investment theses; scores are **immutable and versioned** — re-scoring always appends a new row, never overwrites.

#### Relevance to Alpha
**The versioning architecture is directly reusable.** Key principle: `scores` table with `prompt_version` and `formula_version` on every row. This ensures that if you change the evaluation prompt or scoring formula, old scores are comparable/traceable.

**Score versioning schema:**
```typescript
interface JudgmentVersionMetadata {
  judgmentId: string;
  version: number;
  createdAt: Date;
  premiseSnapshot: Premise[];    // snapshot of all premises at this version
  dispositionId: string;          // which ReviewDisposition triggered this
  agentModelVersion?: string;     // which AI model assisted (if any)
  formulaVersion?: string;        // version of evaluation logic
  diff: JudgmentDiff;             // what changed from previous version
}
```

**API Design Pattern:**
```
GET /api/companies?thesis_id=&min_score=&status=  → ranked companies for thesis
GET /api/companies/{id}?thesis_id=                → company + decomposed score + evidence
GET /api/companies/{id}/memo?thesis_id=           → generated memo (JSON)
GET /api/theses                                   → all investment theses  
GET /api/ai-outputs                               → every AI judgment, versioned + auditable
```
→ Alpha's API routes should follow this pattern with `judgmentId` replacing `thesis_id`.

---

### 2.14 react-financial-charts
**GitHub:** https://github.com/react-financial/react-financial-charts  
**License:** MIT ✅  
**Stars:** ~3K | **Stack:** React + D3 + TypeScript

#### What It Does
Modular React library for financial charts. Packages: `@react-financial-charts/core`, `series`, `axes`, `indicators`, `annotations`, `interactive`, `scales`, `tooltip`, `coordinates`, `utils`.

#### Relevance to Alpha
**Primary charting library candidate** for Alpha's financial data components. The modular architecture allows composing charts from primitives:

```
ChartCanvas (top-level) 
  → Chart (defines scale, plot area)
    → CandlestickSeries | LineSeries | AreaSeries | BarSeries | ScatterSeries
    → BollingerBandSeries | RSISeries | MACDSeries (from indicators package)
    → XAxis | YAxis (from axes package)
    → MouseCoordinateX | MouseCoordinateY (from coordinates)
    → OHLCTooltip | MovingAverageTooltip (from tooltip)
    → TrendLine | FibonacciRetracement (from interactive)
    → LabelAnnotation | SvgPathAnnotation (from annotations)
```

**Implement Alpha's custom financial components on top:**
```typescript
// Alpha's KeyMetricTrendChart built on react-financial-charts
// Uses LineSeries with annotations for earnings releases, judgment versions
// ExpectedVsActualDiff uses BarSeries with conditional coloring (green/red)
// PremiseStatusMatrix uses a custom SVG grid (not from react-financial-charts)
```

**Key Components for Alpha:**
- `LineSeries` + `ScatterSeries` → `KeyMetricTrendChart` (metric over time + event markers)
- `BarSeries` with conditional fill → `ExpectedVsActualDiff` (comparison chart)
- `BollingerBandSeries` → uncertainty bands around expectations
- `LabelAnnotation` → mark events (earnings, news, judgment version changes)

#### Alternative: TradingView Lightweight Charts
- **License:** Apache-2.0 ✅
- **Stars:** ~15K
- **Pros:** Best performance for large time series; professional look; candlestick support; price lines
- **Cons:** Less compositional than react-financial-charts; D3-independent; harder to customize rendering

**Recommendation for Alpha:** Use **TradingView Lightweight Charts** for the `KeyMetricTrendChart` (time series of financial metrics) where you need performance and professional look. Use **react-financial-charts** or plain Recharts for the `ExpectedVsActualDiff` and `PremiseStatusMatrix` custom components where composability matters more than performance.

---

### 2.15 lossless-group/investment-memo-orchestrator
**GitHub:** https://github.com/lossless-group/investment-memo-orchestrator  
**License:** MIT ✅

#### What It Does
Multi-agent LangGraph system for generating investment memos. Uses a supervisor pattern with Research → Write → Cite → Validate agents. Implements semantic versioning for memo iterations and a complete artifact trail.

#### Relevance to Alpha
**Reference for Alpha's deep research workspace artifact system.**

**Artifact Trail (16+ files per generation):**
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
      versions.json        # version history with scores
```

**Semantic Versioning for Research:**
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
→ Alpha's `ResearchArtifact` should implement similar versioning — each save during a research workspace session creates a new artifact version.

---

## 3. Synthesis: Module-by-Module Recommendations

### 3.1 Judgment/Premise Data Model

**Best References:** `upcomingsimplecoder/vantage` (immutable versioning), `youngseongshin/thesis-investment-os` (thesis card schema), `kgajjala/rwh` (changelog pattern)

**Recommended Schema:**
```typescript
// Core judgment entity
interface Judgment {
  id: string;
  userId: string;
  subjectTicker: string;    // from Ghostfolio's SymbolProfile
  subjectName: string;
  status: 'active' | 'monitoring' | 'paused' | 'closed';
  latestVersionId: string;
  createdAt: Date;
  updatedAt: Date;
}

// Versioned snapshot (immutable once created)
interface JudgmentVersion {
  id: string;
  judgmentId: string;
  version: number;           // monotonically increasing
  thesisStatement: string;   // top-level thesis
  premises: PremiseSnapshot[]; // full snapshot of all premises
  disposition: ReviewDisposition | null;  // what triggered this version
  agentModelVersion?: string; // from vantage pattern
  createdAt: Date;           // immutable once created
  diff: JudgmentDiff | null; // null for v1
}

// Individual premise within a version
interface PremiseSnapshot {
  id: string;                // stable across versions
  text: string;              // the premise statement
  status: 'active' | 'invalidated' | 'confirmed';
  evidenceIds: string[];     // evidence assessed for this premise
}
```

**Key Decision:** Adopt `upcomingsimplecoder/vantage`'s pattern: **never update a `JudgmentVersion` once created**. Always create a new version. Store the diff explicitly (`JudgmentDiff`) to enable efficient rendering of "what changed."

---

### 3.2 Evidence Assessment Schema

**Best References:** `byteseek/Mira` (evidence taxonomy), `TradingAgents` (`investment_debate_state`), `thesis-investment-os` (evidence layer)

**Recommended Schema:**
```typescript
type EvidenceMaterialRole = 'supporting' | 'contra' | 'reference' | 'neutral';
type EvidenceImpact = 'supports' | 'weakens' | 'conflicts' | 'undetermined';
type EvidenceVerification = 'verified' | 'pending' | 'expired' | 'conflict' | 'unavailable';
type EvidenceMateriality = 'high' | 'medium' | 'low';  // from Mira

interface PremiseEvidence {
  id: string;
  premiseId: string;          // which premise this affects
  judgmentId: string;
  
  // Content
  text: string;               // the evidence statement
  source: EvidenceSource;     // structured source reference
  
  // Assessment dimensions (Alpha's core model)
  materialRole: EvidenceMaterialRole;
  impactOnPremise: EvidenceImpact;
  verificationStatus: EvidenceVerification;
  materiality: EvidenceMateriality;   // add from Mira
  
  // Attribution
  addedByAI: boolean;
  reviewItemId: string | null;  // which review session added this
  
  // Temporal
  observedAt: Date;
  createdAt: Date;
  expiresAt: Date | null;     // for time-sensitive evidence
}

interface EvidenceSource {
  type: 'filing' | 'earnings_call' | 'news' | 'data' | 'management_statement' | 'research_report' | 'user_note';
  url: string | null;
  title: string | null;
  publishedAt: Date | null;
  author: string | null;
  dataProvider: string | null;  // 'yahoo', 'fmp', 'polygon', etc.
}
```

**Key Insight from TradingAgents:** The `investment_debate_state` stores the full debate transcript (`bull_history`, `bear_history`) — Alpha should store this as the raw AI-generated evidence assessment transcript alongside the structured `PremiseEvidence` records. This allows users to read the AI's reasoning without losing the structured data.

---

### 3.3 Monitor Conditions Engine

**Best References:** Ghostfolio's `Rule` abstract class, Maybe Finance's `rule_conditions` tree

**Recommended Architecture:**

```typescript
// Natural-language condition (user input)
interface MonitorCondition {
  id: string;
  judgmentId: string;
  naturalLanguage: string;   // "alert me when gross margin falls below 40%"
  status: 'active' | 'paused' | 'triggered' | 'expired';
  latestRuleVersionId: string;
  createdAt: Date;
}

// Compiled rule (immutable, like vantage's versioned scores)
interface MonitorRuleVersion {
  id: string;
  conditionId: string;
  version: number;
  compiledAt: Date;
  
  // Compiled condition tree (from Maybe Finance's rule_conditions)
  conditions: RuleConditionNode;
  
  // Evaluation metadata
  dataRequirements: DataRequirement[];  // what financial data to fetch
  evaluationFrequency: 'real_time' | 'daily' | 'weekly' | 'earnings';
  compiledByModel: string;             // which AI compiled it
}

// Condition tree node (from Maybe Finance's parent_id pattern)
interface RuleConditionNode {
  type: 'leaf' | 'and' | 'or';
  // For leaf nodes:
  metric?: string;           // e.g., "gross_margin_ttm"
  operator?: '>' | '<' | '>=' | '<=' | '==' | 'crosses_below' | 'crosses_above';
  threshold?: number;
  // For composite nodes:
  children?: RuleConditionNode[];
}

// Abstract base for condition evaluators (from Ghostfolio's Rule pattern)
abstract class MonitorConditionEvaluator {
  abstract evaluate(context: EvaluationContext): TriggerResult;
  abstract getDataRequirements(): DataRequirement[];
  abstract getDescription(): string;
}

interface TriggerResult {
  triggered: boolean;
  triggeredAt: Date;
  reason: string;           // "Gross margin fell to 38.2%, below 40% threshold"
  currentValue: number;
  thresholdValue: number;
  metric: string;
}
```

**Compilation Flow:**
1. User writes natural language condition in Alpha
2. LLM (cheap/fast model) parses into `RuleConditionNode` tree + `DataRequirement[]`
3. Result compiled into `MonitorRuleVersion` (immutable)
4. Evaluation engine runs `MonitorConditionEvaluator.evaluate()` on schedule
5. On trigger: create `ReviewItem` linked to the `MonitorRuleVersion`

---

### 3.4 Review Workflow State Machine

**Best References:** TradingAgents (debate mechanism, `PortfolioDecision` schema), FinRobot (IC memo format), thesis-investment-os (decision card)

**State Machine:**
```
ReviewItem (created)
  → status: 'pending'
  → User opens review
  → status: 'in_review'
  → User views evidence (AI + user-sourced)
  → AI generates evidence assessment (adapted from TradingAgents' debate)
  → User submits ReviewDisposition
  → status: 'completed'
  → JudgmentVersion.version++ (if disposition ∈ {keep, adjust, close})
```

**ReviewItem Schema:**
```typescript
interface ReviewItem {
  id: string;
  judgmentId: string;
  triggeredBy: 'monitor_condition' | 'user_request' | 'scheduled' | 'earnings_event';
  triggerRuleVersionId?: string;   // if triggered by MonitorCondition
  triggerReason: string;           // human-readable reason
  status: 'pending' | 'in_review' | 'snoozed' | 'completed' | 'skipped';
  priority: 'urgent' | 'normal' | 'low';
  createdAt: Date;
  snoozedUntil?: Date;
  completedAt?: Date;
  dispositionId?: string;
}

// Adapted from TradingAgents' PortfolioDecision + thesis-investment-os's decision card
interface ReviewDisposition {
  id: string;
  reviewItemId: string;
  
  // Core decision
  action: 'keep' | 'adjust' | 'deep_research' | 'wait' | 'close';
  rationale: string;                 // from TradingAgents' executive_summary
  
  // Premise updates (if action ∈ {adjust})
  premiseUpdates: PremiseUpdate[];
  
  // Evidence assessment (from TradingAgents' investment_debate_state)
  evidenceAssessment: {
    supportingEvidence: string[];
    contradictingEvidence: string[];
    overallVerdict: 'confirmed' | 'weakened' | 'invalidated' | 'unchanged';
    aiDebateTranscript?: string;   // raw bull/bear debate if AI-assisted
  };
  
  // New judgment version created as a result
  resultingJudgmentVersionId?: string;
  
  // Postmortem (if action = 'close') — from Mira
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

### 3.5 Financial Data Components (Charting)

**Best References:** react-financial-charts (MIT, modular), TradingView Lightweight Charts (Apache-2.0, performance), TradingAgents' domain-specific data functions

**Library Selection:**

| Component | Recommended Library | Rationale |
|---|---|---|
| `KeyMetricTrendChart` | TradingView Lightweight Charts | Performance, professional look, time series optimized |
| `ExpectedVsActualDiff` | Recharts `BarChart` | Simple bar comparison, easy conditional coloring |
| `PremiseStatusMatrix` | Custom React + SVG/CSS Grid | No library has this — build custom |
| `JudgmentVersionDiff` | Custom React | Git-diff style — no charting library needed |
| `EvidenceSourceDrawer` | Custom React | Drawer/panel component — not a chart |

**`KeyMetricTrendChart` Data Contract:**
```typescript
interface KeyMetricTrendChartProps {
  metric: string;                  // e.g., "gross_margin"
  timeSeries: { date: string; value: number; }[];
  annotations: ChartAnnotation[];   // earnings releases, judgment version changes
  expectedBand?: { upper: number; lower: number; date: string }[];
  thresholdLines?: ThresholdLine[]; // from MonitorCondition thresholds
}

interface ChartAnnotation {
  date: string;
  type: 'earnings' | 'judgment_version' | 'evidence' | 'monitor_trigger';
  label: string;
  color: string;
}
```

---

### 3.6 AI Research Orchestration

**Best References:** TradingAgents (LangGraph graph structure), FinRobot (deterministic compute + LLM narration), OpenBB (provider abstraction)

**Alpha's Research Orchestration Pipeline:**

```typescript
// Phase 1: Data gathering (tool nodes — from TradingAgents pattern)
const toolNodes = {
  financials: ToolNode([fetchIncomeStatement, fetchBalanceSheet, fetchCashFlow]),
  metrics:    ToolNode([fetchKeyMetrics, fetchRatios, fetchSegmentData]),
  events:     ToolNode([fetchEarningsCalendar, fetchFilings, fetchNews]),
  estimates:  ToolNode([fetchAnalystEstimates, fetchGuidance]),
};

// Phase 2: Evidence generation (adapted from TradingAgents' analyst agents)
// Each analyst agent:
//   1. Receives financial data for its domain
//   2. Assesses each premise in the judgment
//   3. Returns structured EvidenceAssessment (not prose alone)

// Phase 3: Evidence consolidation (adapted from TradingAgents' Research Manager)
interface EvidenceConsolidation {
  premiseAssessments: {
    premiseId: string;
    supportingEvidence: GeneratedEvidence[];
    contradictingEvidence: GeneratedEvidence[];
    overallImpact: EvidenceImpact;
    confidence: 'low' | 'medium' | 'high';
  }[];
  financialComponents: StandardizedFinancialComponent[];  // Alpha's rendered components
  reviewRecommendation: ReviewDisposition['action'];
  reasoning: string;
}

// Phase 4: Deterministic computation (from FinRobot principle)
// All numbers in the evidence must trace to a function call, not LLM generation
function computeGrossMarginTrend(incomeStatements: IncomeStatement[]): MetricTrend {
  // deterministic calculation — passed to LLM for narration
  return incomeStatements.map(q => ({
    date: q.period,
    value: (q.grossProfit / q.revenue) * 100
  }));
}
```

---

### 3.7 Portfolio/Watchlist Management

**Best References:** Ghostfolio (`SymbolProfile` + `watchedBy`), Maybe Finance (`securities` + `holdings`), cupel (watchlist folder structure)

**Recommended Schema:**
```typescript
// Adapted from Ghostfolio's SymbolProfile + Maybe Finance's securities
interface InvestmentSubject {
  id: string;
  userId: string;
  ticker: string;
  name: string;
  currency: string;
  exchange?: string;            // from Maybe Finance's exchange_mic
  country?: string;
  assetClass: 'equity' | 'etf' | 'fixed_income' | 'commodity' | 'crypto' | 'other';
  
  // Data provider mapping (from Ghostfolio's DataSource enum)
  dataSource: 'yahoo' | 'fmp' | 'polygon' | 'manual';
  logoUrl?: string;
  
  // Judgment link
  activeJudgmentId?: string;    // current active judgment for this subject
  judgmentStatus?: JudgmentStatus;
  
  // Tags (from Ghostfolio's Tag model)
  tags: string[];
  
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 4. Technology Adoption Roadmap

### Tier 1: Adopt Directly (Low Risk, High Value)

| What | From | How to Adopt |
|---|---|---|
| **`Rule` abstract class pattern** | Ghostfolio | Port to TypeScript for `MonitorConditionEvaluator`; identical interface |
| **`rule_conditions` tree schema** | Maybe Finance | Map `condition_type`/`operator`/`value` + `parent_id` to TypeScript; use Prisma |
| **`Fetcher` abstract class** | OpenBB | Port `transform_query → extract_data → transform_data` to TypeScript generics |
| **`PortfolioDecision` Pydantic schema** | TradingAgents | Convert to Zod schema for Alpha's `ReviewDispositionOutput`; same fields |
| **`investment_debate_state` structure** | TradingAgents | Store as JSONB on `ReviewItem` for AI-generated debate transcript |
| **`SentimentBand` 6-tier enum** | TradingAgents | Adopt for `EvidenceImpact` — `BULLISH/MILDLY_BULLISH/NEUTRAL/MIXED/MILDLY_BEARISH/BEARISH` |
| **Evidence log taxonomy** | Mira | Adopt `materialRole` + `materiality` + `verificationStatus` dimensions |
| **`postmortem` concept** | Mira | Add to `ReviewDisposition` when `action = 'close'` |
| **Thesis card schema** | thesis-investment-os | Direct model for `JudgmentVersion` fields |
| **Immutable versioning** | vantage | Never mutate a `JudgmentVersion`; always append with `prompt_version` |
| **Score history trailing** | vantage | Add `agentModelVersion` + `formulaVersion` to `JudgmentVersion` |
| **`data_enrichments` polymorphic** | Maybe Finance | Adopt for AI-generated metadata on any entity |
| **`chats`/`messages` AI history** | Maybe Finance | Adopt for Quick Verification session persistence |
| **Checkpoint resume** | TradingAgents | Use LangGraph `SqliteSaver` for deep research workspace sessions |

### Tier 2: Adapt (Medium Effort, High Value)

| What | From | Adaptation Needed |
|---|---|---|
| **LangGraph graph structure** | TradingAgents | Replace trading agents (buy/sell/hold) with evidence-assessment agents (supporting/contra); adapt state schema |
| **Multi-analyst tool nodes** | TradingAgents | Change domain-specific tools: `financials`, `metrics`, `events`, `estimates` instead of market/social/news/fundamentals |
| **`SymbolProfile` schema** | Ghostfolio | Add `activeJudgmentId`, `judgmentStatus` fields; remove trading-specific fields |
| **`DataSource` enum** | Ghostfolio | Extend for Alpha's providers (Polygon, FMP, Intrinio, etc.) |
| **Prisma schema conventions** | Ghostfolio | Use as reference for index patterns, UUID PKs, `@@unique` constraints |
| **"Deterministic compute"** | FinRobot | Build TypeScript financial computation library; all metrics computed before LLM sees them |
| **Artifact trail** | lossless-group/memo-orchestrator | Adapt for `ResearchArtifact` versioning in research workspaces |
| **Memory/reflection log** | TradingAgents | Adapt `TradingMemoryLog` → `JudgmentMemoryLog`: per-judgment history injected into AI reviews |
| **`instrument_context` resolution** | TradingAgents | Deterministic company identity resolution before any AI reasoning |
| **Provider/Fetcher TypeScript generics** | OpenBB | Full port to TypeScript with `QueryParams` + `StandardizedData` generics |
| **react-financial-charts composition** | react-financial-charts | Build Alpha's `KeyMetricTrendChart` as a composed chart using their primitives |

### Tier 3: Build from Scratch (No Open-Source Reference)

| What | Why Original | Notes |
|---|---|---|
| **`JudgmentVersion` diff rendering** | No financial tool has explicit judgment diffs | Reference Git diff UI patterns; build custom React component |
| **`PremiseStatusMatrix`** | Unique to Alpha | 2D grid: premises × evidence dimensions; custom SVG |
| **Monitor condition compiler** | LLM-based NL→structured compilation is new | Prompt engineering with GPT-4o/Claude for structured output; validate with test suite |
| **`ReviewItem` triage dashboard** | Alpha's core UX novelty | The "3-second glance" view — no open-source analog |
| **Evidence source drawer** | Specific to Alpha's source tracking | Simple panel component; no library needed |
| **Judgment version diff view** | Alpha-specific | Git-diff style, applied to investment premises |
| **Premise expectation tracking** | Closest: thesis-investment-os prediction ledger | Build `PremiseExpectation` with actual vs. predicted comparison |

---

## 5. License Compatibility Matrix

| Project | License | Commercial Use | Modification | Distribution | Notes |
|---|---|---|---|---|---|
| **TradingAgents** | Apache-2.0 ✅ | Yes | Yes | Yes (with attribution) | Best license for Alpha |
| **ai-hedge-fund** | MIT ✅ | Yes | Yes | Yes | Permissive |
| **FinRobot** | Apache-2.0 ✅ | Yes | Yes | Yes | Best license |
| **byteseek/Mira** | Apache-2.0 ✅ | Yes | Yes | Yes | Concepts only |
| **thesis-investment-os** | MIT ✅ | Yes | Yes | Yes | Permissive |
| **cupel** | MIT ✅ | Yes | Yes | Yes | Permissive |
| **kgajjala/rwh** | MIT ✅ | Yes | Yes | Yes | Permissive |
| **vantage** | MIT ✅ | Yes | Yes | Yes | Permissive |
| **tradingcodex** | Apache-2.0 ✅ | Yes | Yes | Yes | With attribution |
| **lossless-group/memo-orchestrator** | MIT ✅ | Yes | Yes | Yes | Permissive |
| **react-financial-charts** | MIT ✅ | Yes | Yes | Yes | Permissive |
| **TradingView LW Charts** | Apache-2.0 ✅ | Yes | Yes | Yes | Best for charting |
| **Ghostfolio** | AGPL-3.0 ⚠️ | Requires commercial license | Yes, but must open-source | Requires open-source or commercial license | **DO NOT copy code** — adopt patterns only |
| **Maybe Finance** | AGPL-3.0 ⚠️ | Same as Ghostfolio | Same | Same | **DO NOT copy code** — schema patterns only |
| **OpenBB** | AGPL-3.0 ⚠️ (core) | Same | Same | Same | Extensions may be MIT; check per-package |
| **Portfolio Performance** | EPL-1.0 🟡 | Yes for use | Yes | Has requirements | Adopt concepts only |
| **Firefly III** | AGPL-3.0 ⚠️ | Same as Ghostfolio | Same | Same | Not relevant to Alpha anyway |

### License Guidance

**Safe to copy code from:** TradingAgents, ai-hedge-fund, FinRobot, Mira, thesis-investment-os, cupel, vantage, lossless-group/memo-orchestrator, react-financial-charts, TradingView LW Charts.

**Adopt patterns only (no code copy):** Ghostfolio, Maybe Finance, OpenBB core. The architectural patterns, schema designs, and API contracts from these AGPL projects are freely learnable — but copying source code into a commercial product triggers AGPL obligations. Re-implement independently in TypeScript.

---

## Appendix A: Critical Design Decisions Informed by Research

### A1. "Immutable JudgmentVersion" vs. "Editable Premise"

Research shows two camps:
- **vantage** / **kgajjala/rwh**: immutable versioned records — every change creates a new version
- **Maybe Finance** / **Firefly III**: editable records with audit logs

**Alpha should use immutable versions** (vantage pattern) because:
1. Investment judgment integrity requires knowing exactly what you believed at a specific moment
2. Diffs between versions are the core product value — easy to compute from immutable records
3. Regulatory/compliance friendliness

### A2. Storing AI Debate Transcripts

TradingAgents stores the full `bull_history` / `bear_history` as lists of messages. Alpha should do the same:
- Store the raw AI debate transcript alongside structured `PremiseEvidence` records
- Allow users to read the AI's reasoning at any time
- Do not rely on the structured data alone — the narrative is valuable

### A3. Deterministic Numbers Principle (FinRobot)

Every number in an AI-generated evidence statement must trace to a function call. Alpha's implementation:
1. Fetch raw financial data from provider
2. Run deterministic computation (TypeScript)
3. Pass computed values to LLM with explicit values in the prompt
4. LLM narrates — never invents numbers
5. Store source function call + inputs as provenance metadata

### A4. Separate "Monitor Condition" from "Review Trigger"

Ghostfolio conflates rule evaluation with user notification. Alpha must separate:
- `MonitorCondition` — the what (when gross margin falls below 40%)
- `MonitorRuleVersion` — the compiled how (evaluable condition tree + data requirements)
- `EvaluationRun` — the when/result (each time the condition was checked)
- `ReviewItem` — the user action required (created when condition triggers)

### A5. The 3-Second Glance View

No existing project solves Alpha's core UX: seeing which judgments need attention in ~3 seconds. The closest references:
- Ghostfolio's portfolio summary (shows performance at a glance)
- Maybe Finance's dashboard (account balances at a glance)

Alpha must build this original: a feed-style view where each card shows:
- Subject ticker + name
- Judgment status change (with visual diff)
- Trigger reason (which monitor condition fired)
- Time since trigger
- One-click "Start Review" button

The key technical challenge: making this view load in <3 seconds requires pre-computing the diff and caching it at trigger time, not at view time.

---

## Appendix B: Emerging Projects Worth Monitoring

| Project | Why Watch |
|---|---|
| **monarchjuno/tradingcodex** (Apache-2.0) | Full investment OS with workspace-based research artifacts and decision memory; 303 stars, active 2026 |
| **byteseek/Mira** (Apache-2.0) | Most conceptually aligned with Alpha; architecture details may be open-sourced incrementally |
| **upcomingsimplecoder/vantage** (MIT) | Versioned evidence-cited scoring with full API; may release database schema |

---

*Report generated: 2026-08-06. All GitHub links verified as of report date. Star counts approximate. License information extracted from repository LICENSE files.*
