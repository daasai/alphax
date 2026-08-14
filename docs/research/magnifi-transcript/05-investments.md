# 05 — Investments

> 覆盖度：**已穷尽（三个一级 tab + 子 tab + 筛选 + 弹层 + 行操作）** | 证据：A-09 自动实测、L-03
> 写操作：临时添加 TSLA 到自选并已还原（见 [settings-restore-ledger.md](./settings-restore-ledger.md)）；Plaid 授权未执行

## 1. 路由

`/investments`

## 2. 一级 Tab

| Tab | 选中态 | 证据 |
| --- | --- | --- |
| `Accounts & Holdings` | 黑下划线 | L-03 |
| `Virtual Portfolios` | | L-03 |
| `Watchlist` | | L-03 |

## 3. Accounts & Holdings — 摘要卡行

| 卡片 | 字段 | 值（L-03） |
| --- | --- | --- |
| **Total Value** | 主值 | `$2,048.45` |
| | 状态 pill | `CLOSED` |
| | 子字段 | `BUYING POWER $0.00` |
| | | `10 holdings` |
| | | `1 account` |
| | | `Prices as of Aug 03 @ 4:00 PM ET` |
| | 操作 | `Sync` 按钮 |
| **Last Session** | 变化 | `^ $36.50`（绿） |
| **Total Return** | 百分比 | `+1.78%`（绿） |

## 4. 操作栏

| 控件 | 文案/作用 |
| --- | --- |
| 账户下拉 | `All Accounts` |
| 主 CTA | `Add Investments`（金色按钮） |

## 5. 二级 Tab

| Tab | 默认 |
| --- | --- |
| `Accounts` | ✅ L-03 |
| `Holdings` | |
| `Top Positions` | |

## 6. Accounts 列表

表头排序：`Value`（选中↓）\| `Name` \| `Status`

| 字段 | 值 |
| --- | --- |
| 机构数 | `1 institution` |
| 账户名 | `MyLover` |
| 状态 | `Linked`（绿色 pill） |
| 后缀 | `...0101` |
| 图标 | 圆形银行图标 |
| 市值 | `$2,048.45` |
| 表现 | `^ $36.50 (+1.78%)` 绿 |
| 同步 | `Synced 2h ago` |
| 行菜单 | ⋮ meatball |

## 7. Holdings 表（A-09 已穷尽）

摘要行（A-09 最新值）：`TOTAL VALUE $2,133.88` · `CLOSED` · `LAST SESSION $47.42` · `TOTAL RETURN +2.22%` · `BUYING POWER $0.00` · `10 holdings` · `1 account` · `Prices as of Aug 07 @ 4:00 PM ET` · `Sync`

控件行：

| 控件 | 值 / 选项 |
| --- | --- |
| 视图切换 | `Table` \| `Heatmap` |
| 涨跌筛选 | `All` \| `Gainers` \| `Decliners`（下拉，非并列按钮） |
| 类型筛选 | `Positions` \| `All`（下拉） |
| 账户筛选 | `All Accounts`（下拉） |
| 主 CTA | `Add Investments` |

表列：`POSITION` / `VALUE` / `AVG COST` / `RETURN` / `QTY`

行结构（TSLA 示例）：Ticker `TSLA` + 当前价 `$328.58` + 公司名 `Tesla, Inc.` / 市值 `$328.58` + 权重 `15.4%` / 均价 `$1.00` / 回报 `$327.58` + `+$9.05 prev close` / 数量 `1`

> 注意 `IVY`、`SKEW` 两行价格显示 `$0.00` 但市值非零 — 无报价标的的降级显示。

Heatmap 态控件：`Today's Return` · `Top Holdings` · `Top Sectors` · `Top Regions` · `% $` 切换。

## 8. Top Positions（A-09）

排名列表，行 = Ticker + 市值 + `#N` 排名（`TSLA $328.58 #1` … `BABA $128.41 #10`）。
面板内另有 `Ownership` / `Overview` / `Performance` 分组视图。

**行点击 → 打开对话**（非公司页 overlay），见 [10-company-page.md §1](./10-company-page.md)。

## 9. Virtual Portfolios（A-09）

列表表头：`PORTFOLIO` / `HOLDINGS` / `MKT VALUE` / `TODAY`
实测一条：`Tech Investments` · `3` · `$10,021.78` · `$21.78`
页头：`Market Closed` · `Prices as of Aug 07 @ 4:00 PM ET` · `Sync now` · `Create New Virtual Portfolio`

### 关键发现：创建流程是对话式

点击 `Create New Virtual Portfolio` **不打开表单向导**，而是跳转到 `/conversations/<uuid>` 并以 `Create New Virtual Portfolio` 为 prompt 启动对话（A-09 实测 URL + `Understanding your question...` 过程标签）。

这与 My Asks → Fast Actions → `Build a Virtual Portfolio` 是同一条对话式创建路径。**复刻时虚拟组合创建必须走对话，而非模态表单。**

## 10. Watchlist（A-09 已穷尽）

标题 `XARLES'S WATCHLIST`（`<用户名大写>'S WATCHLIST`）

| 控件 | 值 |
| --- | --- |
| 视图 | `Table` \| `Heatmap` |
| `Analysis` 下拉 | 默认 `Custom` |
| `Timeline` 下拉 | 默认 `1Y` |
| 搜索 | `Search your watchlist...` |
| 添加 | `+ Add Ticker`（aria-label `Add ticker to watchlist`） |

表列（每列带 `Column info` ⓘ + `Sort ascending` / `Sort descending` 双按钮）：
`TICKER` / `PRICE` / `1D CHANGE` / `VOLUME` / `ADDED` / `RETURNS`

行结构：Logo + Ticker（+ `Owned` 徽章，若持仓）+ 公司名 / 价格 / `$0.40 (+0.67%)` 带涨跌箭头 / 成交量 `4.99M` + `1.01× avg daily` / 加入日期 `Aug 3, 2026` / 区间回报 `21.04%` + 色块

分页：`Previous` `1 2 3 4 5 6` `Next`（每页 5 行）

### 行操作菜单（⋮，A-09）

| 菜单项 | 作用 |
| --- | --- |
| `Buy / Sell` | 进入交易 |
| `Unfollow` | 移出自选 |

### Add Ticker 弹层

| 元素 | 原文 |
| --- | --- |
| 标题 | `Add Ticker` |
| 输入 | `Search ticker...` |
| 结果列 | `TICKER NAME` |
| 按钮 | `Cancel` · `Add to Watchlist` |

实测写入：搜索 `TSLA` → 选 `Tesla, Inc.` → `Add to Watchlist` → 立即出现在列表首行，带 `Owned` 徽章、`ADDED Aug 9, 2026`。**已通过 ⋮ → `Unfollow` 还原**（见台账）。

## 11. Add Investments 向导（A-09，停在授权前）

| 元素 | 原文 |
| --- | --- |
| 标题 | `Add Your Investments` |
| 说明 | `Connect your brokerage accounts to see all your investments in one place.` |
| 渠道标题 | `Select from 12,000+ Institutions via Plaid` |
| 渠道说明 | `Connect securely to your investment accounts` |
| 机构快捷 | `Fidelity www.fidelity.com` · `PNC Bank www.pnc.com` · `E*TRADE us.etrade.com` |
| 手动入口 | `Manually add investments` / `Simply upload a file, statement, or create a portfolio manually` |
| 按钮 | `Continue` · `Cancel` |
| 安全脚注 | `Your credentials are encrypted and never stored on our servers.` |

Plaid 授权**未点击**（安全黑名单）。

## 12. 状态矩阵

| 状态 | 差异 | 证据 |
| --- | --- | --- |
| 市场闭市 | `CLOSED` pill + `Market Closed` + `Prices as of <date>` | A-09 |
| 已连接 | `Linked` 绿 pill + `Synced 4d ago` | A-09 |
| 无报价标的 | 价格列 `$0.00`，市值仍显示 | A-09 |
| 持仓且自选 | 自选行显示 `Owned` 徽章 | A-09 |
| 无账户 | **未验证**（当前账户已连接，无法触发） | — |

## 13. 复刻验收点

- [ ] 三一级 tab + 三摘要卡字段
- [ ] `Add Investments` 金按钮 → Plaid 向导全文案
- [ ] Accounts 行：`Linked` pill、`Synced Xd ago`、⋮
- [ ] Holdings 表 5 列 + Table/Heatmap + 三个下拉筛选
- [ ] Holdings 行的「价格/权重/均价/回报+prev close/数量」复合排布
- [ ] Heatmap 的 `Today's Return / Top Holdings / Top Sectors / Top Regions` + `% $`
- [ ] Top Positions 的 `#N` 排名 + 行点击进对话
- [ ] Watchlist 6 列 + 每列 ⓘ 与双向排序 + 每页 5 行分页
- [ ] Watchlist 行 ⋮ = `Buy / Sell` + `Unfollow`
- [ ] `Add Ticker` 弹层四元素
- [ ] **虚拟组合创建 = 对话式**（非表单）

## 14. 截图

| 文件 | 描述 |
| --- | --- |
| magnifi-live-03-investments.jpg | Accounts 默认态 |
| magnifi-ux-u03-investments.png | U-03 |
