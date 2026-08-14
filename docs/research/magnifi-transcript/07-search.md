# 07 — Search

> 覆盖度：**已穷尽（Search 默认 + Guide me）** | 证据：L-05、L-12、L-17

## 1. 路由

| 路由 | Tab |
| --- | --- |
| `/search/search` | Search |
| `/search/saved-search` | Saved Search **TODO 精确路径** |

## 2. 一级 Tab

| Tab | 选中态 |
| --- | --- |
| `Search` | 黑下划线 |
| `Saved Search` | |

## 3. Search 主区

### 3.1 标题与搜索框

| 元素 | 原文 |
| --- | --- |
| 大标题 | `WHAT INVESTMENTS ARE YOU SEARCHING FOR?` |
| 输入占位 | `What do you want to` |
| 图标 | 左侧放大镜 |

### 3.2 Trending Searches

| # | 文案 |
| --- | --- |
| 1 | `Stocks benefiting from AI Boom` |
| 2 | `Alternatives to NVDA` |
| 3 | `Warren Buffett Stocks` |
| 4 | `Buy Rated Tech Stocks` |

样式：蓝色 pill + 小上升 chart 图标。

### 3.3 范围切换

| Pill | 默认 |
| --- | --- |
| `For You` | ✅ |
| `Stocks` | |
| `Funds` | |

### 3.4 Need some new ideas? — 意图卡

#### For You（紫 tag）

| 卡 | 描述 |
| --- | --- |
| **Guide me** | `Walk through a few questions to build a custom search.` |

#### Investing Motivations（金 tag `Stocks`）

| 标题 | 描述 | Results |
| --- | --- | --- |
| For Long-Term Wealth | Companies built to compound value steadily over many years | 99 Results |
| For Income | Stocks designed to generate consistent cash flow and dividends | 387 Results |
| For Values Alignment | Businesses aligned with sustainability, ethics, or social impact | 19 Results |
| For Stability | Established companies focused on resilience and capital preservation | 132 Results |

#### Major Events（金 tag `Stocks`）

| 标题 | Results |
| --- | --- |
| Major Geo-political Events | 13 Results |
| Rising Rate Beneficiaries | 4 Results |
| Reshoring & Domestic Growth | （部分可见） |
| Defense Growth Playbook | （部分可见） |

卡样式：白底、右下灰色 `N Results` 框。

## 4. Guide me 澄清流（L-17）

用户发送 `Good Stocks` 后：

| 元素 | 内容 |
| --- | --- |
| 用户气泡 | `Good Stocks`（右上灰底） |
| AI 开场 | `I can help with that — 'good stocks' can mean different things...` |
| 澄清问 | `Based on what you shared during onboarding, your primary motivation for investing right now is growth rather than income or value. Is that still what you're looking for right now, or has your objective changed?` |
| 反馈 | `Was this helpful?` 👍👎 |

### Suggested Follow-ups（L-17）

| # | 文案 |
| --- | --- |
| 1 | `Explanation for this week's Consumer Discretionary movement` |
| 2 | `Does TSLA have any AI exposure` |
| 3 | `How are these comparing on fees: IVY and JEPQ` |

## 5. Saved Search

**TODO-未验证** — 列表、打开、重跑、删除。

## 6. 搜索结果

见 [11-answer-surfaces.md](./11-answer-surfaces.md)（Gold ETF 19 条）。

## 7. 复刻验收点

- [ ] 全大写标题 + 占位符
- [ ] 4 条 Trending 原文
- [ ] For You / Stocks / Funds pills
- [ ] 意图卡 + Results 计数
- [ ] Guide me 澄清全文
- [ ] Saved Search CRUD（待补）

## 8. 截图

| 文件 | 描述 |
| --- | --- |
| magnifi-live-05-search.jpg | Search 默认 |
| magnifi-live-16-guide-me.jpg | Guide me 入口 |
| magnifi-live-17-guide-me-clarification.jpg | 澄清回答 |
