# 01 — Shell & Navigation

> 覆盖度：**已穷尽（默认态）** | 证据：S-09、L-01~L-14、用户图

## 1. 路由与入口

全局壳层：`main.flex.h-screen.w-screen`；侧栏宽约 **96px**（S-09 bounds `left=96`）；主内容 `max-w-5xl` 居中。

| 路由 | 左栏激活 | 证据 |
| --- | --- | --- |
| `/dashboard` | Home（Grid） | S-09 |
| `/notifications/alerts` | Notifications（Bell） | L-02 |
| `/investments` | Investments（LineChart） | L-03 |
| `/research` | Research（Document） | L-04 |
| `/search/search` | Search（Magnifier） | L-05 |
| `/trade` | Trade（↕） | L-06 |
| `/history` | History（Folder） | L-14 |
| 个股 overlay | History 子项高亮 | 用户图 |

## 2. 页面骨架

```text
┌────────┬──────────────────────────────────────────────┐
│ [M]    │  Main (max-w-5xl)                            │
│ Collapse│                                             │
│ Upgrade│                                             │
│ + New  │                                             │
│ Conv   │                                             │
│ ─────  │                                             │
│ Home   │                                             │
│ Notif  │                                             │
│ Invest │                                             │
│ Research│                                            │
│ Search │                                             │
│ Trade  │                                             │
│ History│                                             │
│  · TSLA│                                             │
│ ─────  │                                             │
│ [xm]   │                                             │
│ $2,133 │                                             │
└────────┴──────────────────────────────────────────────┘
│ [Composer]                                            │
└───────────────────────────────────────────────────────┘
```

## 3. 区块清单

### 3.1 品牌区

| 属性 | 值 |
| --- | --- |
| Logo | 黑色 stylized `m` / `magnifi` |
| 折叠 | 方框+箭头 / 门形退出 |

### 3.2 Upgrade to Premium?

| 属性 | 值 |
| --- | --- |
| 文案 | `Upgrade to Premium?` |
| 样式 | 金边胶囊 + ⭐ |
| 点击 | 跳转 `/upgrade-premium?source=<来源>` |

Home 上另有 `FREE` 徽章（aria-label `Free plan. Click to learn about Premium.`），点击进同一升级页，`source=dashboard_greeting`。

#### 升级页全文（A-09）

| 元素 | 原文 |
| --- | --- |
| 标签 | `PREMIUM` |
| 定价 | `$99/yr · save vs monthly`，备选 `or $14/mo` |
| 主标题 | `Unlock a new level of personalized investment intelligence.` |
| 副文 | `Premium isn't just smarter answers — it's scenario testing, Moby research, and proactive guidance working together across the accounts you've already linked.` |
| 信任条 | `Cancel anytime` · `Secure checkout` · `Works with linked accounts` |
| 主 CTA | `Continue with Premium — $99/yr` |
| 三步导航 | `1 Preview a Premium answer` · `2 Review Premium FAQs` · `3 Choose your plan` |
| 演示区标题 | `See Premium in action` |
| 演示区说明 | `Pick an example — we'll show a real Premium-style answer, including news headlines turned into holdings impact.` |
| 预览面板 | `Premium Preview` · `Live sample` · `Select an example to start` · `Your question appears first, then Magnifi Premium responds — just like in chat.` |
| FAQ | `Common questions` · `Everything` |

五个示例卡（分类 + 问题 + 说明）：

| 分类 | 问题 | 说明 |
| --- | --- | --- |
| `PORTFOLIO NEWS` | `What does this mean for me?` | `See how headlines connect to your holdings` |
| `STRESS TEST` | `What happens if tech drops 20%?` | `Model how a sector shock affects your book` |
| `SCENARIO ANALYSIS` | `How would I be impacted if rates rose 50bps?` | `Stress-test your portfolio before markets move` |
| `SHOULD I BUY?` | `Should I buy TSLA?` | `Personalized guidance on any position` |
| `PREMIUM RESEARCH` | `What does Moby think about TSLA?` | `Moby's research view on a stock you hold` |

> 这是一个**交互式付费墙**：先在页面内跑一次 Premium 风格回答演示，再引导选套餐。结账流程未进入（安全黑名单）。

另有 Dashboard 顶部的 Premium 引导条（coach-mark）：`PREMIUM  Tap the gold icon to explore Premium — preview sample queries before you upgrade.` + `Got it` 关闭按钮。

### 3.3 + New Conversation

| 属性 | 值 |
| --- | --- |
| 文案 | `+ New Conversation` |
| 样式 | 实心浅金/米色 |

> 注：L 系列侧栏仅图标；用户图显示文字按钮。可能为宽侧栏态。

### 3.4 主导航（图标 + hover/选中标签）

| # | 图标 | 标签 | 选中态 |
| --- | --- | --- | --- |
| 1 | Grid | Home | 金/灰底 |
| 2 | Bell | Notifications | |
| 3 | LineChart | Investments | |
| 4 | Document | Research | |
| 5 | Search | Search | |
| 6 | ↕ | Trade | |

L 系列：窄栏仅图标，选中项 **金色矩形底** + 指示点。

### 3.5 History 子列表

| 属性 | 值 |
| --- | --- |
| 标题 | `History` |
| 选中 | 全宽浅米色底（如 `TSLA`） |
| 示例子项 | TSLA, AMZN, NVDA, Good Stocks, Create New Virtual Portf..., How is my portfolio perf... |

### 3.6 底部用户区

| 字段 | S-09 示例 |
| --- | --- |
| 头像 | 圆形 `x` / `xm` 金底 |
| 姓名 | `xarles ma` |
| 组合 | `$2,133.88 · (+2.22%)` 绿 |

## 4. 侧栏 vs 主内容宽度

| 模式 | 侧栏 | 证据 |
| --- | --- | --- |
| 窄（L 系列截图） | ~48–64px 仅图标 | L-03~L-06 |
| 宽（用户图） | ~200px 文字标签 | 用户图01~04 |
| S-09 | ~96px | DOM bounds |

**TODO-未验证** 折叠切换动画与精确宽度 breakpoint。

## 5. 复刻验收点

- [ ] 6 项主导航 + History 分区
- [ ] Upgrade + New Conversation
- [ ] 窄栏金底选中 + 宽栏文字标签两种态
- [ ] 底部 P&L 与 Home 一致
- [ ] 全局 composer 底锚

## 6. 截图

| 文件 | 描述 |
| --- | --- |
| home-01-dashboard-live-2026-08-09.png | S-09 壳层 |
| user-01-conversation-tsla.png | 宽侧栏 |
| magnifi-live-03-investments.jpg | 窄侧栏 |
