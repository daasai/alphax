# 06 — Research

> 覆盖度：**已穷尽（免费态全部可达内容）** | 证据：A-09 自动实测、L-04
> 不可达：Premium 研究正文（需付费订阅）

## 1. 路由

`/research`

## 2. 页面骨架

```text
[Hero: Premium Research 深色卡]
[Latest research — 横滑卡]
[QUESTIONS PREMIUM RESEARCH ANSWERS — 锁定问题列表]
```

## 3. Hero 卡（Premium Research）

| 元素 | 原文 |
| --- | --- |
| 主标题 | `Go deeper on what you hold.` |
| 副标题（金色） | `And surface ideas you wouldn't find on your own.` |
| CTA | `Get Premium Research`（金色按钮，黑字） |

### 研究提供方 Pills

| 提供方 | 标签 |
| --- | --- |
| Moby | `INCLUDED WITH PREMIUM`（金色字） |
| The Dividend Hunter | `SEPARATE SUBSCRIPTION` |
| ETF Income Edge | `SEPARATE SUBSCRIPTION` |
| Zacks Research | `COMING SOON +$10/MO ADD-ON` |

Hero 顶部标签（A-09）：`MAGNIFI PREMIUM · RESEARCH`

Hero 底部小字全文（A-09）：

> `Moby is included with Magnifi Premium. The Dividend Hunter and ETF Income Edge are separate monthly subscriptions through Investors Alley — Magnifi Premium is included when you subscribe to either. Zacks Research from Zacks.com is coming soon as a +$10/mo add-on.`
>
> 尾部外链：`Investors Alley · Zacks.com`

## 4. Latest research（A-09 已穷尽）

| 元素 | 说明 |
| --- | --- |
| 标题 | `Latest research` |
| 状态 | 绿点 + `Updated This week` |
| 布局 | 横向滚动白卡（循环重复，说明卡组会 loop） |
| 卡字段 | Ticker + `\|` + 提供方名 + 公司全名（长名截断为 `NEOS Nasdaq 100 High Inco...`） |

A-09 实测完整卡序列：

| Ticker | 提供方 | 公司名 |
| --- | --- | --- |
| `ORCL` | Moby | Oracle Corporation |
| `JNJ` | The Dividend Hunter | Johnson & Johnson |
| `QQQI` | ETF Income Edge | NEOS Nasdaq 100 High Inco... |
| `AAPL` | Moby | Apple Inc. |
| `PFE` | The Dividend Hunter | Pfizer Inc. |
| `MSFT` | Moby | Microsoft Corporation |

交互：A-09 点击 `ORCL` 卡与点击 `Get Premium Research` **均停留在 `/research`，未打开新弹层或跳转** → 锁定内容在免费态下无正文可达，付费墙由 Hero 的 CTA 承担（跳 `/upgrade-premium`）。

## 5. QUESTIONS PREMIUM RESEARCH ANSWERS

| 元素 | 说明 |
| --- | --- |
| 区标题 | `QUESTIONS PREMIUM RESEARCH ANSWERS`（金色全大写） |
| 行结构 | 左色条 + 提供方 logo/名 + 粗体问题 + 右 🔒 |
| 示例 | `What's Moby's bull / bear case on ORCL?` |

锁定：点击 → Premium 升级 **TODO 弹层全文**。

## 6. 与 Composer Research tab 关系

My Asks → Research 9 卡（02）为快捷入口；本页为内容目录。

## 7. 复刻验收点

- [ ] Hero 双行标题 + 四 provider pill
- [ ] `Get Premium Research` CTA
- [ ] Latest research 横滑 + Updated This week
- [ ] 问题列表色条 + 锁图标

## 8. 截图

| 文件 | 描述 |
| --- | --- |
| magnifi-live-04-research.jpg | Research 全页 |
