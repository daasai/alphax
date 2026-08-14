# 03 — Home (Dashboard)

> 覆盖度：**已穷尽（默认态）** | 证据：S-09（2026-08-09 登录实测 DOM+截图）、L-01、U-01

## 1. 路由与入口

| 路由 | 左栏 | 证据 |
| --- | --- | --- |
| `https://app.magnifi.com/dashboard` | Home（Grid 图标） | S-09 |

## 2. 页面骨架

```text
main.flex.h-screen.w-screen.flex-col
└─ section.flex-1
   └─ div.max-w-5xl.mx-auto.pt-[2.5vh].flex.flex-col.gap-8
      ├─ [Date + Greeting + FREE badge]
      ├─ [Horizontal market ticker strip]
      ├─ [Card: PORTFOLIO VALUE]        (chat icon ↗)
      ├─ [Card: PORTFOLIO SCORE]          (chat icon ↗)
      ├─ [Card: ALERTS]                   (chat icon ↗)
      ├─ [Holdings treemap section]
      │    ├─ tabs: HOLDINGS | WATCHLIST
      │    └─ toggle: % | $
      ├─ [Horizontal suggestion chips]
      └─ [Global composer — 02]
```

DOM 容器（S-09）：`relative z-9 mx-auto w-full max-w-5xl pt-[2.5vh] flex flex-col justify-center gap-8 sm:gap-5`，bounds 约 `left=96px width=889px`（侧栏宽约 96px）。

## 3. 区块清单

### 3.1 页头

| 字段 | 原文 | 样式 |
| --- | --- | --- |
| 日期 | `SUNDAY, AUGUST 9TH, 2026` | 小号全大写浅灰 |
| 问候 | `Welcome Back, Xarles Ma!` | 大号粗体黑 |
| 套餐徽章 | `FREE` | 圆角 pill，浅灰边框 |

证据：S-09

### 3.2 市场/板块条（水平滚动）

每个 capsule 含：**类型标签** + 名称 + 数值 + 箭头 + 百分比。

| 类型 | 名称 | 数值 | 涨跌 | 证据 |
| --- | --- | --- | --- | --- |
| MARKET | S&P 500 | 773.26 | 0.61% ↑ | S-09 DOM |
| MARKET | Dow Jones | 539.62 | 0.27% ↑ | S-09 DOM |
| MARKET | US Total Market | 381.78 | 0.71% ↑ | S-09 DOM |
| SECTOR | Technology Sector | 187.97 | 1.42% ↑ | S-09 DOM |
| SECTOR | Financial Sector | 57.60 | -0.36% ↓ | S-09 截图 |
| PROXY | Crude Oil | 117.98 | -0.75% ↓ | S-09 截图 |
| COMMODITY | Gold | 398.47 | +2.26% ↑ | S-09 截图 |

类型标签枚举：`MARKET` | `SECTOR` | `COMMODITY` | `PROXY`（图标各异：油滴、金条等）。

交互：水平滚动；点击后果 **TODO-未验证**。

### 3.3 组合摘要卡（三行卡片，浅蓝分隔）

每张卡片右上角有 **灰色对话气泡图标**（点击 → 针对该指标发起 Ask，**TODO-未验证**）。

#### PORTFOLIO VALUE

| 字段 | 值 |
| --- | --- |
| 标签 | `PORTFOLIO VALUE`（小号全大写灰） |
| 主值 | `$2,133.88`（大号粗体） |
| 变化 | `+$47.42 (+2.22%)` + 绿色 ↑ |

#### PORTFOLIO SCORE

| 字段 | 值 |
| --- | --- |
| 标签 | `PORTFOLIO SCORE` |
| 主值 | `63 - Fair` |
| 变化 | `+63 pts` + 绿色 ↑ |

#### ALERTS

| 字段 | 值 |
| --- | --- |
| 标签 | `ALERTS` |
| 文案 | `All caught up! We'll notify you of any new alerts` |

有未读提醒时的差异：**TODO-未验证**（见 04-notifications）。

证据：S-09

### 3.4 持仓 Treemap

| 属性 | 值 |
| --- | --- |
| Tab | `HOLDINGS`（黑下划线选中）\| `WATCHLIST` |
| 右上控件 | `%` \| `$` 切换（显示权重或金额） |
| 右上 | 对话气泡图标（同摘要卡） |
| 可视化 | 横向 treemap/heatmap 条 |
| 块大小 | ≈ 持仓权重 |
| 块颜色 | 绿=当日涨，红/橙=当日跌 |

S-09 可见块：`PLTR`（大绿）、`SKHY`（小红/橙）、`NVDA`（中绿）。

交互：点击块 → 个股页 overlay（10）；切换 Watchlist → 显示观察列表标的。

证据：S-09、L-01

### 3.5 建议问题 Chips（composer 上方）

水平滚动 pill 按钮，浅蓝底：

| # | 原文 |
| --- | --- |
| 1 | `What is Magnifi Premium?` |
| 2 | `How am I doing?` |
| 3 | `How would a rate hike impact my portfolio?` |
| 4 | `Daily Snapshot` |

点击 → 填入 composer 并发送（或立即触发 Ask）。

证据：S-09

### 3.6 新闻区

L-01 可见新闻 feed；S-09 当前视口可能需下滚。**TODO-未验证** S-09 是否仍保留独立 News 区块。

### 3.7 Premium upsell

Home 上通过 chip `What is Magnifi Premium?` 间接引导；侧栏有 `Upgrade to Premium?`（01）。

## 4. 全部可点击元素矩阵

| 元素 | 类型 | 点击后果 |
| --- | --- | --- |
| 市场 capsule | button/link | **TODO** 详情/筛选 |
| PORTFOLIO VALUE 卡 | card | **TODO** Investments? |
| 卡片的 chat 图标 | button | 带指标上下文 Ask |
| HOLDINGS/WATCHLIST tab | tab | 切换 treemap 数据 |
| % / $ toggle | toggle | 切换 treemap 标注 |
| Treemap 块 | button | 个股页 |
| 建议 chip | button | 触发 Ask |
| Composer | 见 02 | |

## 5. 状态矩阵

| 状态 | 差异 |
| --- | --- |
| 默认（S-09） | 三摘要卡 + treemap + chips |
| Alerts 有未读 | 卡文案变为计数/摘要 **TODO** |
| 空组合 | 引导 Connect **TODO** |
| 市场闭市 | Investments 页显示 CLOSED；Home ticker 仍显示 **S-09 无 CLOSED 标签** |
| 加载 | 中心 M 动画 **TODO** |

## 6. 深层分支树

```text
Home
├─ 市场条 capsule → [TODO]
├─ 摘要卡 chat → Ask（组合指标语境）
├─ Treemap 块 → 个股页（10）
├─ HOLDINGS/WATCHLIST → 切换视图
├─ 建议 chip → 回答态（11）
└─ Composer
    ├─ 图表图标 → Holdings 选择器（02）
    └─ Magnifi 图标 → My Asks（02）
```

## 7. 复刻验收点

- [ ] 日期全大写格式 `DAY, MONTH DTH, YYYY`
- [ ] `Welcome Back, {Name}!` + `FREE` pill
- [ ] 市场条类型标签 MARKET/SECTOR/COMMODITY/PROXY
- [ ] 三摘要卡 + 右上 chat 图标
- [ ] PORTFOLIO SCORE `63 - Fair` 格式
- [ ] Treemap + HOLDINGS/WATCHLIST + %/$
- [ ] 四条建议 chip 原文
- [ ] `max-w-5xl` 居中容器

## 8. 未验证项

| 项 | 原因 |
| --- | --- |
| 摘要卡点击（非 chat 图标） | 未点击 |
| 新闻区在 S-09 布局中位置 | 视口未包含 |
| 有 Alerts 时 HOME 卡态 | 账户当前为空 |

## 9. 截图索引

| 文件 | 描述 |
| --- | --- |
| home-01-dashboard-live-2026-08-09.png | S-09 登录实测 Home |
| magnifi-live-01-dashboard.jpg | L-01 Home |
| magnifi-ux-u01-dashboard.png | U-01 Home |
