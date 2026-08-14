# 02 — Composer & My Asks

> 覆盖度：**已穷尽（Popular + Research + Holdings 选择器）** | 证据：S-09、L-08/L-09/L-12、L-13、用户图

## 1. 路由与入口

Composer **非独立路由**；固定于各工作面底部。Dashboard 上位于建议 chips 下方（S-09）。

## 2. 页面骨架

```text
[Suggestion chips row — optional]
┌──────────────────────────────────────────────────────────┐
│ | How can I help?                                         │
│ ┌────────┐ ┌────────┐                        ┌────────┐ │
│ │ 📊/cursor│ │ 🔗/M  │                        │ send ▶ │ │
│ └────────┘ └────────┘                        └────────┘ │
└──────────────────────────────────────────────────────────┘
```

## 3. 三层启动模型

| 层 | 控件 | 角色 | 证据 |
| --- | --- | --- | --- |
| 1 自由输入 | textarea | 自定义 NL 问题 | S-09 |
| 2 对象上下文 | 左下第一按钮（折线图 / 金色 cursor 图标） | Holdings / Watchlist 选择器 | L-13 |
| 3 任务模板 | 左下第二按钮（链环 / Magnifi 图标）或金色 cursor | My Asks 面板 | L-08 |

> S-09 Dashboard：左下为 **折线图图标** + **对话/M 图标**；My Asks 打开时第二按钮呈 **金色 cursor** 选中态（L-08）。

## 4. 主输入区

| 属性 | 值 |
| --- | --- |
| 占位符 | `How can I help?` |
| 光标 | 竖线 `\|` 闪烁 |
| 样式 | 大圆角白底、细灰边框、宽约 60–70% 居中 |
| 发送 | 右下纸飞机；灰色未激活态 |
| 停止生成 | **TODO-未验证** 按钮文案 |
| 反馈 | 回答后 `Was this helpful?` 👍👎（L-17） |

## 5. Holdings / Watchlist 对象选择器（L-13）

浮层白卡，右上角 expand 图标。

| 属性 | 值 |
| --- | --- |
| Tab | `Holdings`（默认）\| `Watchlist` |
| 布局 | 3 列网格卡片 |

### 卡片字段

| 字段 | 示例 |
| --- | --- |
| Logo | 圆角方 |
| Ticker | 粗体 |
| Name | 小号灰字 |
| Price | 右上 |
| Change | `$±X.XX (±X.XX%)` 绿↑/红↓ |

L-13 实测数据：

| Ticker | Price | Change |
| --- | --- | --- |
| TSLA | $322.08 | +$10.87 (+3.49%) |
| AAPL | $303.42 | -$5.49 (-1.78%) |
| AMZN | $284.02 | +$12.44 (+4.58%) |
| NVDA | $206.64 | +$5.89 (+2.93%) |
| IVY | $1.00 | — |
| PLTR | $172.01 | +$16.09 (+10.32%) |
| SKHY | $137.91 | -$5.62 (-3.92%) |
| SPCX | $133.11 | +$18.19 (+15.83%) |

选择后果：上下文 chip 出现在输入区上方 **TODO-未验证 chip 文案格式**。

## 6. My Asks 面板（L-08）

浮层 modal；背景 Dashboard 模糊。右上角 **expand**（双箭头）。

### 6.1 Tab 列表（7 分类 + 标题）

| Tab 文案 | 默认 |
| --- | --- |
| `Popular` | ✅ L-08 |
| `Portfolio` | |
| `Research` | 用户图04 |
| `Ideas` | |
| `Fast Actions` | |
| `Trade` | |
| `Education` | |

### 6.2 Popular — 全录（L-08，3×3 网格）

| # | 图标 | 文案 |
| --- | --- | --- |
| 1 | ⚡ | `Get a recap on the week` |
| 2 | 📰 | `Highlight important news` |
| 3 | 💎♥ | `Check Portfolio Health` |
| 4 | 🔍 | `Discover New Investments` |
| 5 | 📈 | `Check activity today` |
| 6 | 📢 | `Analyze my watchlist` |
| 7 | 📈 | `Assess my Risk Profile` |
| 8 | ⇄ | `Compare me to Market` |
| 9 | 🔌 | `Connect Accounts` |

### 6.3 Research — 全录（用户图04）

| # | 图标 | 文案 | Premium |
| --- | --- | --- | --- |
| 1 | ✨ | `Check Moby Picks` | 👑 |
| 2 | 🏢 | `Highlight Recent Research` | — |
| 3 | 👤 | `Fetch Street Views` | — |
| 4 | 🖥 | `Compare Tech Giants` | — |
| 5 | 📈 | `Latest Market News` | — |
| 6 | 📅 | `Check Economic Events` | — |
| 7 | 🧪 | `Analyze TSLA for me` | — |
| 8 | 🧪 | `Check health of NVDA` | — |
| 9 | 👤 | `Check Senate Activity` | — |

### 6.4 Portfolio — 全录（A-09）

| # | 文案 |
| --- | --- |
| 1 | `Review Performance` |
| 2 | `Check Health` |
| 3 | `Show Gainers & Losers` |
| 4 | `Explain My Risks` |
| 5 | `Check For Total Ownership` |
| 6 | `Simulate Macro Impact` |
| 7 | `P&L by Region` |
| 8 | `P&L by Sector` |
| 9 | `Summarize Investments` |

### 6.5 Ideas — 全录（A-09，6 条）

| # | 文案 |
| --- | --- |
| 1 | `For Growth` |
| 2 | `For Income` |
| 3 | `For Long-term Wealth` |
| 4 | `For Stability` |
| 5 | `For Opportunity` |
| 6 | `Guide Me on Search` |

### 6.6 Fast Actions — 全录（A-09，6 条）

| # | 文案 |
| --- | --- |
| 1 | `Build a Goal` |
| 2 | `Build a Virtual Portfolio` |
| 3 | `Show Virtual Portfolios` |
| 4 | `See All Accounts` |
| 5 | `Add Manual Accounts` |
| 6 | `Connect Accounts` |

### 6.7 Trade — 全录（A-09，3 条）

| # | 文案 |
| --- | --- |
| 1 | `Analyze Trade Impact` |
| 2 | `Generate Sample Tradelist` |
| 3 | `Connect Brokerage` |

### 6.8 Education — 全录（A-09，9 条）

| # | 文案 |
| --- | --- |
| 1 | `Explain Basics of Investing` |
| 2 | `Tell me about ETFs` |
| 3 | `Explain Stock Ratios` |
| 4 | `Explain Buffet Investing` |
| 5 | `Explain Dollar Cost Avg.` |
| 6 | `Explain Crypto Trading` |
| 7 | `Breakdown Risk Profiles` |
| 8 | `Explain "Cheap" stocks` |
| 9 | `Explain "Income Investing"` |

> 注意条目数不统一：Popular/Portfolio/Research/Education 各 9 条，Ideas/Fast Actions 各 6 条，Trade 仅 3 条。复刻时应按分类真实条数排布，而非强制 3×3。

### 6.9 Popular 的动态性（A-09）

A-09 实测 `Popular` tab 显示的不是固定 9 条模板，而是**近期真实用过的 ask**：

```text
TSLA
Gold ETFs with expense ratios and sources
Create New Virtual Portfolio
Tell me more about whats driving TSLA
Good Stocks
Show me companies built to compound value steadily over many years
Show my virtual portfolios
Tech Investments
Save portfolio
Add AAPL, MSFT, GOOGL
```

与 L-08 抓到的固定 9 条模板不同 → **`Popular` 是「最近/常用」动态列表，账户有历史后由历史填充**。这是复刻的重要行为差异。

### 6.10 交互

| 动作 | 后果 |
| --- | --- |
| 点击卡片 | 填入/发送 Ask |
| Expand | 面板全屏 |
| 保存个人 ask | **TODO** |
| 编辑/删除 | **TODO** |

## 7. Dashboard 建议 Chips（S-09）

见 [03-home.md §3.5](./03-home.md)。

## 8. 状态矩阵

| 状态 | UI |
| --- | --- |
| 空输入 | 占位符 + 灰色 send |
| My Asks 打开 | 第二左下按钮金色高亮 |
| 生成中 | 过程标签（11） |
| 回答完成 | `Was this helpful?` + Suggested Follow-ups（L-17） |

## 9. 深层分支树

```text
Composer  (input[placeholder="How can I help?"]，非 textarea)
├─ 自由输入 → Enter 发送
├─ 底栏图标 → Holdings/Watchlist 对象选择器（2 tab）
├─ 底栏图标 → My Asks（7 tab 全录 ✅）
│   ├─ Popular       动态「最近使用」10 条
│   ├─ Portfolio     9 条
│   ├─ Research      9 条
│   ├─ Ideas         6 条
│   ├─ Fast Actions  6 条
│   ├─ Trade         3 条
│   └─ Education     9 条
└─ 建议 chip（aria-label = `Send prompt: <文案>`）→ 直接 Ask
```

> DOM 事实（A-09）：主输入是 `<input placeholder="How can I help?">`；Dashboard 建议 chip 的可访问名为 `Send prompt: <文案>`，说明点击即直接发送而非填入。

## 10. 复刻验收点

- [ ] 占位符 `How can I help?`（单行 input，Enter 发送）
- [ ] 双左下按钮语义分离
- [ ] My Asks 7 tab 全部条目原文（9/9/9/6/6/3/9）
- [ ] `Popular` 为动态「最近使用」而非静态模板
- [ ] Moby Picks 👑
- [ ] Holdings 3 列网格 + 涨跌色
- [ ] 建议 chip 点击即发送（`Send prompt:` 语义）
- [ ] 回答页 `Was this helpful?`

## 11. 截图

| 文件 | 描述 |
| --- | --- |
| magnifi-live-12-my-asks.jpg | Popular 9 卡 |
| magnifi-live-13-investment-quick-actions.jpg | Holdings 选择器 |
| user-04-my-asks-research.png | Research 9 卡 |
| home-01-dashboard-live-2026-08-09.png | Composer S-09 |
