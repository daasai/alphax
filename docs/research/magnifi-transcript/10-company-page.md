# 10 — Company / Stock Page

> 覆盖度：**已穷尽（10 tab 全部字段级）**
> 证据等级：**A-09 = 2026-08-09 Playwright 自动实测**（截图 + DOM 全文），U = 用户截图
> 抓取脚本：[`magnifi-walk4.mjs`](../../../scripts/magnifi-walk4.mjs)

## 1. 路由与入口

公司页是 **overlay 抽屉**，不改变 URL（保持在 `/investments?tab=watchlist` 等宿主路由）。这意味着它没有可直达的深链，必须由宿主页面的状态触发。

| 入口 | 点击对象 | 行为 | 证据 |
| --- | --- | --- | --- |
| Investments → Watchlist | **公司名**（如 `Vale S.A. Sponsored ADR`） | 打开公司页 overlay | A-09 |
| Investments → Watchlist | 行尾 `⋮` → `Buy / Sell` \| `Unfollow` | 行操作菜单 | A-09 |
| Investments → Holdings | 整行（`TSLA $328.58 Tesla, Inc.`） | **打开对话**，非 overlay | A-09 |
| Investments → Top Positions | 行（`TSLA $328.58 #1`） | **打开对话** | A-09 |
| Home 行情条 | `HOLDING Tesla, Inc. 328.58 2.83%` | **打开对话**（prompt = `Tell me more about whats driving TSLA`） | A-09 |
| History 侧栏 `TSLA` | 条目 | 回到该对话 | A-09 |

> **关键区分**：行情条 / 持仓行 → **叙述式对话**；自选公司名 → **结构化 overlay**。复刻时这两条路径必须都存在且行为不同。

## 2. 页头（Identity Bar）

| 字段 | TSLA（Owned） | VALE（Following） |
| --- | --- | --- |
| Ticker | `TSLA` | `VALE` |
| 关系徽章 | `Owned` + `Following` 双徽章 | `Following` |
| 公司名 | `Tesla, Inc.` | `Vale S.A.` |
| 分类 | `Consumer Cyclical · Auto - Manufacturers` | `Basic Materials · Steel` |
| 状态行 | `Market Closed · Updated Aug 07 2026 @ 04:00 PM EST · Mkt cap $1.26T · As of Aug 9, 2026` | 同结构，`Mkt cap $62.64B` |
| 现价 | `$328.58` | `$14.71` |
| 涨跌 | `+$9.05 (+2.83%)` | `-$0.01 (-0.07%)` |

## 3. Tab 导航

| # | Tab | Owned (TSLA) | Following (VALE) |
| --- | --- | --- | --- |
| 1 | `The Bottom Line` | ✅ 默认 | ✅ 默认 |
| 2 | `Position` | ✅ | **不存在** |
| 3 | `Performance` | ✅ | ✅ |
| 4 | `Basics` | ✅ | ✅ |
| 5 | `News` | ✅ | ✅ |
| 6 | `Financials` | ✅ | ✅ |
| 7 | `Ratings` | ✅ | ✅ |
| 8 | `Estimates` | ✅ | ✅ |
| 9 | `Ownership` | ✅ | ✅ |
| 10 | `Health` | ✅ | ✅ |

底部分页器：Owned 显示 `1 / 10`，Following 显示 `1 / 9`，右下角按钮显示**下一个 tab 名**（Owned 首屏为 `Position`，Following 首屏为 `Performance`）。

**每个 tab 内都有金色 `Ask` 按钮**，区块级也有独立 `Ask`。

## 4. Tab 1 — The Bottom Line

| 元素 | 内容 |
| --- | --- |
| 区块标签 | `THE BOTTOM LINE` |
| 结构 | `QUICK READ` → `01 THE TAKE` |
| 四信号卡 | `ANALYST` / `NEWS` / `HEALTH` / `SMART $` |
| 数据源脚注 | `As of 2026-08-09 · Sources: Financial Modeling Prep` |

四信号卡在数据未就绪时显示 `—`（A-09 抓到的即为该态），有数据时显示短结论 + 定量锚点（U-02：`81 analysts · +32.7% to avg`、`12 stories this week · 4 upbeat, 5 cautious, 3 neutral`、`C+ / Piotroski 4/9`、`Distributing`）。

## 5. Tab 2 — Position（仅 Owned）

| 区块 | 字段与原文 |
| --- | --- |
| 标题 | `YOUR POSITION` |
| 一句话 | `You own 1 shares — about 15.39% of your portfolio.` |
| QUICK READ | `You hold 1 shares of TSLA in a linked account., Market value about $328.58, unrealized +32758.0%.` |
| 指标组 | `YOUR POSITION $328.58`（Current market value）· `SHARES 1` · `AVG COST $1.00` · `UNREALIZED P&L $327.58 / +32758.00%` · `PORTFOLIO WEIGHT 15.40%` |
| 成本对比 | `PRICE VS YOUR COST` → `Currently 32758.0% above your average cost of $1.00.` |
| 图表周期 | `1WK / 1M / 3M / YTD / 1Y / 3YR / ALL`，Y 轴 `$250–$450` |
| 组合暴露 | `PORTFOLIO EXPOSURE` → `Of your portfolio 15.40%` · `Direct exposure 15.40%` |
| 持有位置 | `WHERE YOU HOLD IT` → `MyLover - 0101  $328.58` |
| 免责 | 「Position size, portfolio weight, and fund look-through exposure are based on linked brokerage accounts and estimated fund holdings…」 |

## 6. Tab 3 — Performance

| 区块 | 字段与原文 |
| --- | --- |
| 标题 | `HOW IT'S DOING` |
| 一句话 | `TSLA is down 20.2% over three months, lagging the market.` |
| 副标 | `Price, returns, and risk in one view` |
| 价格表现 | `PRICE PERFORMANCE` · `3M · vs SPY` · `-20.21%` · `-26.18% vs SPY` |
| 周期切换 | `1WK / 1M / 3M / YTD / 1Y / 3YR / ALL` |
| 回报表 | `RETURNS BY PERIOD`（`Trailing total returns`），列：`Period` / `TSLA` / `Benchmark (SPY)` / `Relative` |
| 52 周 | `52-WEEK RANGE` · `15% of range` · `$297.38 – $498.83` |
| 风险 | `RISK & LIQUIDITY`：`Beta 1.80` · `Vol · 3M 28.35%` · `Sharpe · 3M -2.61` · `Max drawdown 73.63%` · `Volume 38.84M` · `Avg volume 47.44M` |
| 风险文案 | `Moves more than the market on average (high beta). Quieter than this name's usual volatility.` |

回报表实测值（复刻可直接用作 fixture）：

| Period | TSLA | Benchmark (SPY) | Relative |
| --- | --- | --- | --- |
| 1WK | +5.58% | +3.51% | +2.07% |
| 1M | -18.45% | +3.42% | -21.86% |
| 3M | -20.21% | +5.97% | -26.18% |
| YTD | -26.94% | +14.00% | -40.93% |
| 1Y | +1.96% | +23.66% | -21.70% |
| 3YR | +30.67% | +78.08% | -47.41% |
| ALL | +20,530.38% | +3,109.60% | +17,420.78% |

## 7. Tab 4 — Basics

| 区块 | 字段与原文 |
| --- | --- |
| 标题 | `WHO THEY ARE` |
| 一句话 | `Tesla, Inc. operates at $1.30T mega cap with roughly 134,785 people — a global workforce.` |
| 副标 | `Business, leadership, and how the company fits in the market` |
| 语境段 | `THE COMPANY IN CONTEXT` — 规模句 + `Public since Jun 2010 — about 16 years on the public markets (NASDAQ Global Select).` + 领导层句 |
| 业务描述 | `WHAT THEY DO` + 截断省略号 + `Read more` 展开 |
| 管理层 | `LEADERSHIP TEAM`（`Named executives from public filings; compensation where disclosed.`）：姓名 / 职务 / `$113.81K total pay (2025 filing)`，无数据显示 `Pay not disclosed` |
| 概览 | `AT A GLANCE`：`MARKET CAP $1.30T` · `EMPLOYEES 134,785` · `HEADQUARTERS Austin, TX, US` · `PUBLIC LISTING Public since Jun 2010` · `EXCHANGE NASDAQ Global Select` |
| 尾部标签 | `Consumer Cyclical` / `Auto - Manufacturers` / `tesla.com` |

## 8. Tab 5 — News

| 区块 | 字段与原文 |
| --- | --- |
| 标题 | `WHAT'S MOVING IT` |
| 一句话 | `Negative headlines across 12 recent stories — CEO.` |
| 情绪汇总 | `Mostly cautious coverage — 12 stories this week · 4 upbeat, 5 cautious, 3 neutral` |
| 单条结构 | `来源 · 日期 · 情绪标签` → 标题 → 摘要（截断）→ `What does this mean for me?` + `Read source` |
| 情绪枚举 | `Upbeat` / `Cautious` / `Neutral` |
| 分页 | `Show more stories` |

实测来源包含 `Reuters` / `Invezz` / `24/7 Wall Street` / `TechCrunch`。`What does this mean for me?` 是把新闻转成持仓影响的问答入口——这是复刻的关键交互。

## 9. Tab 6 — Financials

| 区块 | 字段与原文 |
| --- | --- |
| 标题 | `WHAT'S REPORTED` |
| 一句话 | `Revenue grew +26% to $28.24B last period.` |
| 下次财报 | `NEXT EARNINGS Q3 2026` · `Oct 20, 2026 · After close` · `72d UNTIL REPORT` · `EPS ESTIMATE $0.50` |
| 报表 | `01 THE STATEMENTS`（`Quarterly · trailing 5 periods`），切换 `Income / Balance sheet / Cash flow` × `Quarterly / Annual` |
| 报表列 | `METRIC / Q2 26 / Q1 26 / Q4 25 / Q3 25 / Q2 25 / YOY` |
| 报表行 | `Revenue` / `Cost of revenue` / `Gross profit` / `Operating income` / `Net income` / `EPS (diluted)`，利润行附 `16.83% rev` 占比 |
| 趋势图 | `Revenue over time`（Q3 '24 → Q2 '26） |
| 收入拆分 | `02 REVENUE MIX`（`Last 4 quarters`）：`BY PRODUCT`（Automotive 73% $69.53B / Energy Generation And Storage 13% $12.77B / Services And Other 13% $12.53B）· `BY GEOGRAPHY`（UNITED STATES 50% / Other Countries 28% / CHINA 22%） |
| 业绩记录 | `Earnings track record`，列 `Period / Actual / Estimate / Surprise`，如 `Jul 2026  $0.33  $0.50  -34.0% vs est.` |
| 关键比率 | `03 KEY RATIOS`：`VALUATION`（P/E 270.79、P/S 12.18、P/B 11.91、EV/EBITDA 120.68）· `PROFITABILITY`（Gross 18.85%、Net 3.68%、ROE 4.59%、ROIC 2.96%）· `LIQUIDITY`（Current ratio 1.9×）· `LEVERAGE`（Debt/equity 0.1×） |
| 比率组问句 | 每组附引导问句：`What is the market pricing in?` / `Are the margins telling a good story?` / `Can it handle near-term obligations?` / `How much financial risk from debt?` |
| 分数脚注 | `Scores: Overall C+ · Piotroski 4 · Altman Z 14.23` |

## 10. Tab 7 — Ratings

| 区块 | 字段与原文 |
| --- | --- |
| 标题 | `WHAT ANALYSTS THINK` |
| 一句话 | `Analysts are cautious — more holds than conviction buys.` |
| 结论 | `01 THE VERDICT`（`81 analysts · Updated Aug 9, 2026`）：评级 `Buy` · `AVG TARGET $436.08 / +32.7% implied` · `RANGE $370.00–$491.00 / +49.4% / +12.6%` · `COVERAGE 81 analysts · 8 data sources` |
| 目标价分布 | `02 WHERE THE TARGETS LAND`（`12-month price targets · recent updates`）：`NOW $329` / `AVG $436`，轴 `$100–$600`，分布 `33 Buy / 33 Hold / 15 Sell`，`Range $88.00 – $600.00` |
| 分布说明 | `25 recent target updates. Hover a dot for the firm and rating. The shaded ridge shows where Wall Street's targets cluster.` + `The cluster around $377–$443 captures 7 of 25 recent targets.` |
| 三派 | `03 THE THREE CAMPS`（`What each side is actually betting on`）：`BULLS 41% / 33 analysts / AVG TARGET $457.44`、`HOLDS 41% / 33 / $358.36`、`BEARS 18% / 15 / —`，每派一段论点文案 |
| 街面动作 | `04 RECENT STREET MOVES`（`Ratings & price target changes`）：`TARGET LOWERED` / `TARGET RAISED` 标签 + 机构名 + 旧价→新价 + `-4.0% target` + 日期 |

## 11. Tab 8 — Estimates

| 区块 | 字段与原文 |
| --- | --- |
| 标题 | `WHAT'S EXPECTED` |
| 一句话 | `Analysts expect EPS higher — about 223% vs last reported ($0.33).` |
| 下次财报 | 同 Financials 的 `NEXT EARNINGS` 卡 |
| 周期切换 | `Quarterly / Annual` + 季度 chip `Q1 '29 … Q4 '29` |
| 共识 | `EPS CONSENSUS · Q1 '29 $1.06` · `Wide estimate range (28.4% band)` · `8 analysts on EPS` · 区间 `$0.94 / $1.06 / $1.24` |
| 图例 | `Consensus` / `Last reported` / `Vs last reported` |
| 对比表 | 列 `Metric / Reported / Consensus / Implied growth / Uncertainty`，行 `EPS`（$0.33→$1.06 +222.6% Wide, 8 Analysts）、`Revenue`（$28.24B→$59.00B +108.9% Wide, 10 Analysts）、`Net income`、`EBITDA`（Reported `—`） |
| 业绩记录 | 复用 `Earnings track record` 表 |

## 12. Tab 9 — Ownership

| 区块 | 字段与原文 |
| --- | --- |
| 标题 | `SMART MONEY` / `Who is moving the stock?` |
| QUICK READ | 三流合一摘要：13F 汇总 `-$373.86B`、内部人净卖 `113.6M shares (25 sell vs 5 buy)`、国会披露 `12 purchase-style vs 8 sale-style` |
| 导读 | `JUMP TO A SECTION`：`Part 1 Big funds & pensions` / `Part 2 Executives & directors` / `Part 3 Congress` |
| 机构 | `01 INSTITUTIONAL OWNERSHIP`：`QUARTERLY STAKE CHANGE (REPORTED) -$373.9B` · `15.9% Ownership` · `2,959 Funds reporting` · `Total reported stake: $215.63B` |
| 仓位变动计数 | `181 New / 1,553 Increased / 918 Reduced / 1,536 Closed` + `Net fund activity: -720 funds trimming vs exiting (count, not dollars)` |
| 持有人表 | 列 `Holder / Shares / Value / Change`，如 `BLACKROCK, INC.  214.1M  $90.06B  +2.9%` |
| 内部人 | `02 INSIDER ACTIVITY` / `Executives & directors`：`RECENT FILINGS 5 buys / 25 sells` · `NET INSIDER SHARES −113.6M` |
| 关键内部人 | `KEY INSIDERS` 卡：头像缩写 + 姓名 + 职务串 + `+590.4M net` + `3 RECENT FILINGS` 表（列 `TYPE / VALUE / DATE`，类型枚举 `Exempt` / `In-kind` / `Sale`） |
| 国会 | `Part 3 Congress`（STOCK Act 记录，文案强调 `not investment advice`） |

## 13. Tab 10 — Health

| 区块 | 字段与原文 |
| --- | --- |
| 标题 | `FINANCIAL HEALTH` |
| 一句话 | `Financial health grades C+ — models see solid footing.` |
| 复合评级 | `COMPOSITE GRADE C+` · `Average` · `Middle-of-the-road composite`，刻度 `0–100` 与 `F–D / C / B / A` |
| 复合说明 | `A blended letter grade from profitability, balance sheet, and valuation sub-scores.` + `Financial Modeling Prep rolls several automated checks into one A–F style grade…` |
| Piotroski | `PIOTROSKI F-SCORE 4/9` · `Mixed` · `Mixed signals`，刻度 `0–9` 与 `Fragile / Weak / Mixed / Solid / Strong` |
| Altman | `ALTMAN Z-SCORE 14.23` · `Safe zone` · `Lower distress risk (model)`，刻度 `0–5` 与 `Distress / Grey / Safe`，附 `Above 2.99 is the traditional "safe" zone…` |
| 分项 | `WHAT FEEDS THE GRADE`（1–5 分）：`Valuation vs model 2/5 Fair` · `Return on equity 2/5 Fair` · `Return on assets 3/5 Healthy` · `Price vs earnings 1/5 Weak` · `Debt load 4/5 Strong`，每项一句解释 |
| 方法论 | `HOW THIS IS CALCULATED` 编号列表 + `These are third-party model scores — useful for spotting strengths and stress points, not a credit rating or buy/sell signal.` |

## 14. 免责声明体系（每 tab 底部）

Magnifi 对不同内容类型使用**不同的免责文案**，这是合规设计的核心，复刻必须逐类对应：

| 类型 | 出现位置 | 文案要点 |
| --- | --- | --- |
| AI 叙述 | Bottom Line | `Narrative summaries on this tab may be generated with artificial intelligence…AI output may be incomplete, outdated, or inaccurate and has not been reviewed by Magnifi for factual accuracy.` |
| 信号/评分 | Bottom Line | `Summary signals, scores, and thematic tags are model- or rules-based summaries…not a credit rating or guarantee` |
| 持仓测算 | Position | `Position size, portfolio weight, and fund look-through exposure are based on linked brokerage accounts and estimated fund holdings.` |
| 公司资料 | Basics | `Company descriptions, leadership, and factual fields are provided by third parties, may be incomplete or outdated…` |
| 分析师数据 | Ratings | `Analyst ratings, price targets, and consensus estimates reflect third-party aggregations, not Magnifi research.` |
| 前瞻预期 | Estimates | `Forward-looking estimates…are inherently uncertain, and actual results may differ materially.` |
| 通用监管 | 全部 tab | `Advisory services are offered through Magnifi LLC, an SEC-registered investment adviser…` |
| 披露链接 | 全部 tab | `More disclosures` · `Form CRS · Firm Brochure (Form ADV Part 2A) · SEC IAPD` |

## 15. 状态矩阵

| 状态 | 触发 | 可见差异 | 证据 |
| --- | --- | --- | --- |
| Owned | 有持仓 | `Owned` 徽章 + Position tab + `1 / 10` | A-09 |
| Following | 仅自选 | `Following` 徽章，无 Position，`1 / 9` | A-09 |
| Owned + Following | 持仓且自选 | 两个徽章同时出现 | A-09 |
| 市场闭市 | 非交易时段 | `Market Closed · Updated <date>` | A-09 |
| 信号未就绪 | 数据缺失 | 四信号卡显示 `—` | A-09 |
| 字段无数据 | 缺披露 | `Pay not disclosed` / `—` | A-09 |

## 16. 深层分支树

```text
Company Page (overlay，不改 URL)
├─ 页头：Ticker + Owned/Following + 分类 + 状态行 + 价格
├─ Tab 1 The Bottom Line ── QUICK READ → 01 THE TAKE → 四信号卡
├─ Tab 2 Position (仅 Owned) ── 指标组 → 周期图 → 组合暴露 → WHERE YOU HOLD IT
├─ Tab 3 Performance ── PRICE PERFORMANCE → RETURNS BY PERIOD → 52-WEEK RANGE → RISK & LIQUIDITY
├─ Tab 4 Basics ── CONTEXT → WHAT THEY DO(Read more) → LEADERSHIP TEAM → AT A GLANCE
├─ Tab 5 News ── 情绪汇总 → 新闻卡(What does this mean for me? / Read source) → Show more stories
├─ Tab 6 Financials ── NEXT EARNINGS → 01 STATEMENTS(Income/Balance/Cash × Q/A) → 02 REVENUE MIX → track record → 03 KEY RATIOS
├─ Tab 7 Ratings ── 01 VERDICT → 02 TARGETS 分布 → 03 THREE CAMPS → 04 STREET MOVES
├─ Tab 8 Estimates ── NEXT EARNINGS → 周期 chip → EPS CONSENSUS → 对比表 → track record
├─ Tab 9 Ownership ── JUMP TO → 01 INSTITUTIONAL → 02 INSIDER → 03 CONGRESS
├─ Tab 10 Health ── COMPOSITE → PIOTROSKI → ALTMAN → WHAT FEEDS THE GRADE → HOW CALCULATED
├─ 每 tab 金色 Ask + 区块级 Ask
├─ 每 tab 底部分类免责 + 通用免责 + More disclosures
└─ 分页器 1/N + 下一 tab 名按钮
```

## 17. 复刻验收点

- [ ] overlay 形态，不改 URL；`X` 关闭回到宿主页
- [ ] Owned 10 tab / Following 9 tab 的差异（Position 有无）
- [ ] 双徽章 `Owned` + `Following` 可共存
- [ ] 每 tab 有「大写区块标签 + 一句话结论 + QUICK READ + 编号小节」的统一骨架
- [ ] 每 tab 与每区块的 `Ask` 微入口
- [ ] 分页器 `1 / N` + 显示下一 tab 名
- [ ] News 的 `What does this mean for me?` → 转持仓影响问答
- [ ] Financials 的三报表 × 两周期矩阵切换
- [ ] Ratings 的三派对比与目标价分布图
- [ ] Health 的三评分刻度条 + 五项分项打分
- [ ] 七类差异化免责文案 + `Form CRS / ADV / SEC IAPD` 链接
- [ ] 行情条/持仓行 → **对话**，自选公司名 → **overlay** 的双路径分流

## 18. 截图索引

| 文件 | 描述 |
| --- | --- |
| company-305-tsla-owned-tab-01-the-bottom-line.png | Owned Bottom Line |
| company-306-tsla-owned-tab-02-position.png | Position（唯一 Owned 专属 tab） |
| company-307…314-tsla-owned-tab-*.png | Performance→Health 全部 |
| company-103-vale-not-owned-bottom-line.png | Following 态 9 tab |
| company-202…207-vale-*.png | VALE 各 tab |
