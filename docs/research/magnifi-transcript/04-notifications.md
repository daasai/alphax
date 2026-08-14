# 04 — Notifications

> 覆盖度：**已穷尽（Alerts 空态 + Settings 全项）** | 证据：A-09 自动实测、L-02、S-09 Home ALERTS 卡
> 唯一剩余未验证：**有提醒列表态**（当前账户无提醒，无法触发）

## 1. 路由

| 路由 | Tab | 证据 |
| --- | --- | --- |
| `/notifications/alerts` | Alerts（默认） | L-02 |
| `/notifications/settings` | Settings | L-02 |

## 2. 二级 Tab

| Tab | 选中态 |
| --- | --- |
| `Alerts` | 黑色下划线 |
| `Settings` | 无下划线 |

## 3. Alerts 页 — 空状态（L-02 已验证）

| 元素 | 原文 |
| --- | --- |
| 主标题 | `You're all caught up!` |
| 副文案 | `You do not have any new alerts. Explore opportunities with Magnifi!` |
| 问题 chip | `Which large cap ETFs have the best 5 year risk-adjusted return?` |
| Chip 图标 | Magnifi M 图标在文案前 |

交互：点击 chip → 触发 Ask（11）。

### Home 联动（S-09）

Dashboard `ALERTS` 卡同步显示：`All caught up! We'll notify you of any new alerts`。

## 4. Alerts 页 — 有提醒态

**TODO-未验证** — 当前账户无提醒。

预期字段：

| 字段 | 说明 |
| --- | --- |
| 类别 | 价格/新闻/组合/研究 |
| 标题 | 触发摘要 |
| 时间 | 时间戳 |
| 未读 | 粗体/蓝点 |
| 点击 | 跳转源对象 |

## 5. Settings 页（A-09 已穷尽）

路由 `/notifications/settings`。DOM 全文抓取结果如下（**未做任何修改**，仅读取）。

### 5.1 结构：两段式

```text
Settings
├─ 摘要类（按频率）
│   ├─ Daily Alerts    → Email | Push
│   └─ Weekly Recap    → Email | Push
├─ 实时类渠道表头        → Push | Real-time
└─ Product（分类开关，6 类）
    每类 = 标题 + 一句说明 + Push/Real-time 开关
```

### 5.2 频率类开关

| 项 | 渠道 |
| --- | --- |
| `Daily Alerts` | `Email` · `Push` |
| `Weekly Recap` | `Email` · `Push` |

### 5.3 Product 分类开关（渠道列 `Push` / `Real-time`）

| 分类标题 | 说明文案（原文） |
| --- | --- |
| — | `Product` / `Unlock features that help you invest with more confidence.` |
| `Market Events` | `Major moves or trends that could shake up your portfolio.` |
| `Portfolio Analysis` | `See which types of investments are making the biggest impact on your portfolio.` |
| `Portfolio Health` | `Insights to keep your portfolio balanced, diversified, and aligned.` |
| `Research` | `Learn the latest updates from your research and how it impacts you.` |
| `Execution` | `Alerts when trade conditions meet your timing or pricing goals.` |
| `Corporate Events` | `Earnings, dividends, and news that affect your investments directly.` |

### 5.4 实现事实

DOM 中**没有** `<input type=checkbox>` / `role="switch"` 节点 → 开关由自定义元素实现，无标准可访问性语义。开关的当前开/关值因此无法从 DOM 属性读出，需以截图为准（见 `notifications-116-settings-baseline.png`）。

**本轮未修改任何设置**，只做读取与截图；无需还原。

## 6. 状态矩阵

| 状态 | Alerts 区 | Home ALERTS 卡 |
| --- | --- | --- |
| 空 | L-02 文案 | S-09 caught up |
| 有未读 | TODO | TODO 计数 |

## 7. 复刻验收点

- [ ] Alerts / Settings 双 tab
- [ ] 空态三行文案 + chip 原文
- [ ] Home 卡与 Notifications 一致
- [ ] Settings：Daily Alerts / Weekly Recap（Email+Push）
- [ ] Settings：Product 6 分类 + 每类说明原文 + Push/Real-time 双渠道

## 8. 截图

| 文件 | 描述 |
| --- | --- |
| magnifi-live-02-notifications.jpg | Alerts 空态 |
