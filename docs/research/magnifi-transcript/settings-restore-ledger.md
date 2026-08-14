# Magnifi 设置还原台账

> 转录会话：2026-08-09（A-09 Playwright 自动转录）
> 规则：任何修改前先记录原值 + 截图；模块结束时立即还原并复核。

## 设置类修改记录

| 时间 | 模块 | 设置项 | 原值 | 测试值 | 已还原 | 复核 |
| --- | --- | --- | --- | --- | --- | --- |
| — | Notifications Settings | — | — | — | **未修改**（仅读取全部标签与说明文案） | `notifications-116-settings-baseline.png` |

Notifications 的开关为自定义元素（DOM 无 `input[type=checkbox]` / `role="switch"`），无法程序化读回状态，因此本轮**只读不写**，无需还原。

## 低风险写入记录

| 时间 (UTC) | 操作 | 对象 | 已清理 | 复核证据 |
| --- | --- | --- | --- | --- |
| 2026-08-09 00:17 | 加入自选 | `TSLA`（为打开 **Owned** 形态公司页，取得 Position tab） | ✅ 已通过行 ⋮ → `Unfollow` 移除 | `investments-451-watchlist-restored.png`，`_restore5.json` → `{"step":"final","rowY":null,"removed":true}` |

自选还原前后对照：

| 时点 | 自选第 1 页 |
| --- | --- |
| 修改前 | JEPQ · VALE · XLK · NEE · HASI |
| 修改后（TSLA 插入首位） | **TSLA** · JEPQ · VALE · XLK · NEE |
| 还原后 | JEPQ · VALE · XLK · NEE · HASI |

## 对话产生的副作用（不可撤销，已如实记录）

自动转录会为每次提问创建会话记录，无法删除。本轮新增的 History 条目：

| 条目标题 | 来源 |
| --- | --- |
| `Show me Gold ETFs` | 回答态端到端验证 |
| `Gold ETFs with expense ratios and sources` | 回答态流式采样 |
| `How is my portfolio performing compared with the market, and what is driving the difference?` | 组合分析回答 |
| `Explain TSLA's financial health score in plain terms…` | 公司页 Ask 入口 |
| `Tell me more about whats driving TSLA` ×2 | 行情条/持仓行点击行为验证 |
| `TSLA` ×2 | 持仓行与 Top Positions 行为验证 |
| `Good Stocks` | Search Guide me 验证 |
| `Show me companies built to compound value steadily over many years` | Search 验证 |
| `Create New Virtual Portfolio` | 虚拟组合创建路径验证（发现其为对话式） |

未创建虚拟组合实体（创建流程为对话式，未在对话中确认建仓）。

## 安全边界执行情况

| 边界 | 状态 |
| --- | --- |
| 交易订单提交 | ✅ 未执行（`NEW TRADE` 仅到选券面板，且账户处于券商门禁态） |
| `Create New Brokerage Account` | ✅ 未点击（黑名单） |
| Plaid 券商授权 | ✅ 未点击（`Add Investments` 仅到机构选择屏） |
| 资金转入/转出 | ✅ 未执行 |
| Premium 结账 | ✅ 未执行（升级页仅浏览） |
| 删除账户/历史数据 | ✅ 未执行 |

自动化脚本内置正则黑名单，命中即跳过并记录：

```text
place order | submit | confirm | withdraw | deposit | transfer funds |
log out | sign out | delete | unlink | disconnect | authorize |
cancel subscription | subscribe | checkout | pay now | create new brokerage
```

## 会话结束复核

- [x] Notifications Settings — 未修改
- [x] 自选 — 已还原至原始 5 条
- [x] 虚拟组合 — 未创建
- [x] 保存搜索 — 未创建
- [x] 无未完成交易草稿
- [x] 无待授权券商连接
