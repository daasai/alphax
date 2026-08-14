# 11 — Answer Surfaces (AI 回答态)

> 覆盖度：**已穷尽（检索表 + Guide me + 组合/个股叙述）** | 证据：L-06~L-07、L-11、L-17、用户图01

## 1. 呈现位置

主工作区流式内容；底部 composer 始终可见。

## 2. 生成过程标签（Gold ETF，L-06）

| 阶段（英文） |
| --- |
| `Starting search` |
| `Scanning the web` |
| `Processing criteria` |
| `Filtering for Gold exposure` |

## 3. 检索回答 + 结果表（A-09 端到端实测）

A-09 用 `Show me Gold ETFs` 完整跑通一次，得到答复的**七段固定骨架**：

```text
1. 用户问题回显（大标题）
2. 开场句：I searched for <主题> to <目的>.
3. 主体段：实体 token 内联 + 定量事实
4. 综述段：方法差异归纳
5. 下一步段：A common next step is to compare these ETFs on … [1] [2] [3]
6. 收束句：Exploring these details can help you align …
7. SOURCES 列表
```

### 3.1 叙述正文

开场句原文：`I searched for gold ETFs to give you a broad view of options focused on physical gold and gold mining exposure.`

实体 token 内联在句中（`GLD`、`IAU`、`GLDM`、`GDX`、`GDXJ`），每个后接括号全名 + 费率事实。

### 3.2 引文与 Sources

| 元素 | 实现 |
| --- | --- |
| 正文角标 | `[1]` `[2]` `[3]`，可访问名 `Open citation 1 preview for ssga.com` |
| 列表 | `SOURCES` → `[1] ssga.com` / `[2] ishares.com` / `[3] vaneck.com` |

> 角标的 aria-label 指明点击是**预览**（preview），不是直接外跳。

### 3.3 结果表头

| 元素 | 原文 |
| --- | --- |
| 计数 | `20 Search Results` |
| 操作 | `Save` · `Export` |
| 副标题 | `Here are your results for Gold ETFs` |

### 3.4 表工具栏

| 控件 | 原文 | 状态 |
| --- | --- | --- |
| 视图 | `View` | — |
| 比较 | `Compare Selections` | 未选时灰显 |
| 列 | `Edit Columns` | — |

### 3.5 列（A-09 完整 11 列）

| # | 列名 | 内容格式 |
| --- | --- | --- |
| 1 | `SECURITY` | Ticker + 全名（+ logo） |
| 2 | `CATEGORY` | `Commodities Focused` / `Equity Precious Metals` |
| 3 | `NET EXPENSE RATIO` | `0.40%` + 黄色进度条 |
| 4 | `NAV` | `$398.47` + `$8.80 (2.26%)` |
| 5 | `INCEPTION DATE` | `11/18/2004` |
| 6 | `INTRADAY CHANGE ($ 1D)` | `+$8.80` |
| 7 | `TRAILING RETURN ANNUALIZED (1Y)` | `+27.26%` |
| 8 | `STANDARD DEVIATION (3Y)` | `20.80%` |
| 9 | `AUM` | `$141.83B` |
| 10 | `MORNINGSTAR RATING` | 无数据时 `-` |
| 11 | `INTRADAY CHANGE (% 1D)` | `+2.26%` |

行末控件：⋮，可访问名 `More options for GLD`（每行按 ticker 定制）。

完整实测数据（可直接作复刻 fixture）：

| SECURITY | CATEGORY | EXP | NAV | INCEPTION | 1Y | SD 3Y | AUM |
| --- | --- | --- | --- | --- | --- | --- | --- |
| GLD SPDR® Gold Shares | Commodities Focused | 0.40% | $398.47 (+2.26%) | 11/18/2004 | +27.26% | 20.80% | $141.83B |
| IAU iShares Gold Trust | Commodities Focused | 0.25% | $81.68 (+2.27%) | 01/21/2005 | +27.47% | 20.69% | $63.82B |
| GLDM SPDR® Gold MiniShares | Commodities Focused | 0.10% | $85.95 (+2.28%) | 06/25/2018 | +27.71% | 20.68% | $29.76B |
| GDX VanEck Gold Miners ETF | Equity Precious Metals | 0.51% | $89.89 (+7.11%) | 05/16/2006 | +56.27% | 39.25% | $27.37B |
| GDXJ VanEck Junior Gold Miners ETF | Equity Precious Metals | 0.52% | $117.62 (+7.51%) | 11/10/2009 | +66.27% | 43.75% | $8.38B |

### 3.6 分页

`Previous` | `1` `2` `3` `4` | `Next` — 当前页黑圈高亮，每页 5 行（共 20 条）。

### 3.7 表下

| 元素 | 原文 / 实现 |
| --- | --- |
| 追问区标题 | `Suggested Follow-ups` |
| 反馈 | `Was this helpful?` |
| 追问 chip | 可访问名 `Send prompt: <文案>` → **点击即发送** |
| 右下 FAB | 可访问名 `Scroll to bottom` |

A-09 实测追问 chip：`What's happening in Gold this week` / `What are the holdings of JEPQ` / `What's the current update on ETFs`

> 追问 chip 会跨主题联想（问 Gold ETF 却推荐 JEPQ 持仓）→ 说明 chip 基于**账户上下文**而非仅当前问题。

### 3.8 生成过程（A-09 分时采样）

| 时点 | 屏幕内容 |
| --- | --- |
| ~0s | 问题回显 + `Understanding your question` |
| ~4s | `Finding relevant articles...` / `Diving into the details...` |
| ~13s | 叙述正文流式出现（句子级增量） |
| ~30s | 正文完成 + SOURCES |
| ~50s | 结果表 + 追问 chip 落地 |

叙述与表格**分两阶段渲染**：正文先完成，结果表后到。复刻时不能一次性渲染。

## 4. Guide me 回答（L-17）

见 [07-search.md §4](./07-search.md)。

## 5. 个股叙述态（用户图01）

| 区块 | 内容 |
| --- | --- |
| 开场 | Magnifi AI + `Let's take a close look at [Tesla] TSLA (Tesla, Inc.) and what it means for your portfolio.` |
| Performance Highlights | 加粗 `$328.58` `2.83%` `$319.53`；长周期 `-27.06%` `-3.07%` |
| Your Portfolio Exposure | 1 share、~$328.58、权重 **15.40%** |
| Risk and Return Context | vs 组合 **3.42%** **-2.98%** **6.99%** |
| Market Sentiment and News | Positive / Neutral / Negative bullets |
| 右上 | `TSLA` 灰 tag |

## 6. 组合表现回答（L-11）

期间/基准对比、持仓归因、Beta、Sharpe、数据边界（不含交易历史/费用/税）。

## 7. 实体 Token

Logo + ticker 可点击 chip → 个股页（10）。

## 8. 引文 Sources

正文 `[1][2]…` + 可展开 Sources 列表（U-05）。

## 9. 复刻验收点

- [ ] 过程标签英文原文（`Understanding your question` → `Finding relevant articles...` / `Diving into the details...`）
- [ ] 叙述七段骨架（开场句 → 主体 → 综述 → next step → 收束 → SOURCES）
- [ ] 结果表 **11 列** + 黄色 expense 条 + 无数据 `-`
- [ ] `Save` / `Export` / `View` / `Compare Selections` / `Edit Columns`
- [ ] 行末 ⋮ 的 `More options for <TICKER>` 语义
- [ ] 引文角标 = **预览**（`Open citation N preview for <domain>`）
- [ ] 分页器每页 5 行
- [ ] `Suggested Follow-ups` + `Was this helpful?` + chip 点击即发送
- [ ] `Scroll to bottom` FAB
- [ ] 正文与结果表**分两阶段**渲染
- [ ] 个股五段叙述结构

## 10. 截图

| 文件 | 描述 |
| --- | --- |
| magnifi-live-09-gold-etf-answer.jpg | 回答+引文 |
| magnifi-live-10-gold-etf-result-table.jpg | 结果表 |
| magnifi-live-11-gold-etf-table-detail.jpg | 表工具栏 |
| magnifi-live-15-portfolio-performance-answer.jpg | 组合表现 |
| user-01-conversation-tsla.png | TSLA 叙述 |
