# 08 — Trade

> 覆盖度：**已穷尽至券商门禁边界** | 证据：A-09 自动实测、L-06
> 安全边界：**未提交任何订单，未授权任何券商连接**

## 1. 路由

`/trade` → 实际重定向到 `/trade/tradelist`。四个 tab 均为同一路由下的状态切换。

## 2. 一级 Tab

| Tab | 选中态 | 证据 |
| --- | --- | --- |
| `Tradelist` | 黑下划线（默认） | L-06 |
| `Pending` | | L-06 |
| `Transaction History` | | L-06 |
| `Cash & Transfers` | | L-06 |

## 3. 页头

| 元素 | 原文 |
| --- | --- |
| 市场状态 | `● Closed · Opens in 7h 8m` |
| 主 CTA | `+ NEW TRADE >`（金色按钮，白字） |

## 4. 券商门禁（A-09 实测的真实主导状态）

当前账户仅有一个 **手动/非交易型账户**（`MyLover`），因此四个 tab 全部落到同一门禁态：

| 元素 | 原文 |
| --- | --- |
| 标题 | `Connect an account to start trading` |
| 说明 | `On-platform trading supported with E*TRADE and Magnifi Brokerages.` |
| 主按钮 | `Connect an Account` |
| 次按钮 | `Create New Brokerage Account` |
| 市场状态 | `Closed · Opens in 37h 24m`（周日抓取，倒计时到周一开盘） |

> 这是复刻必须优先实现的状态：**没有可交易券商时，Trade 模块的全部内容被门禁替换**，而不是显示空表格。

`Create New Brokerage Account` 属开户流程，本轮**未点击**（安全黑名单）。

## 5. New Trade 表单（A-09，第一步已录）

点击 `NEW TRADE` **即使在门禁态下也会打开选券面板**：

| 元素 | 原文 / 内容 |
| --- | --- |
| 标题 | `New Trade` |
| 搜索区 | `SEARCH FOR A SECURITY` |
| 快捷区标题 | `YOUR HOLDINGS` |
| 快捷项结构 | Ticker + 公司名 + `N shares` |

实测 `YOUR HOLDINGS` 列出全部 10 个持仓：`TSLA / AAPL / IVY / AMZN / NVDA / PLTR / SKEW / SKHY / SPCX / BABA`，每项均为 `1 shares`。

选券之后的下单字段（Buy/Sell、订单类型、数量、有效期、预览）**因券商未连接而不可达** — 这不是转录遗漏，而是产品的真实门禁行为。

## 6. Tab 差异

| Tab | A-09 实测 |
| --- | --- |
| `Tradelist` | 门禁态（默认） |
| `Pending` | 门禁态 |
| `Transaction History` | 门禁态 |
| `Cash & Transfers` | 门禁态 |

## 7. 复刻验收点

- [ ] 四 tab + 市场状态倒计时 `Closed · Opens in Xh Ym`
- [ ] **门禁态**：标题/说明/双按钮全原文
- [ ] `NEW TRADE` 在门禁态下仍可打开选券面板
- [ ] 选券面板 = `SEARCH FOR A SECURITY` + `YOUR HOLDINGS`（Ticker/名称/`N shares`）
- [ ] 已连接券商后的下单表单（**本环境不可达，需 E*TRADE 账户才能验证**）

## 10. 截图

| 文件 | 描述 |
| --- | --- |
| magnifi-live-06-trade.jpg | Trade Tradelist |
