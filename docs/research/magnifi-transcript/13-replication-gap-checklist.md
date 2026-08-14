# Magnifi 复刻缺口 — 施工清单

> 重写日期：2026-08-09（第二版）· **施工收口：2026-08-10** · **复查修复：2026-08-10**
> 对照基准：`alpha/reference-magnifi`（包名 `alphax`）
> 规格来源：[00-index.md](./00-index.md) 及各模块文档
> 状态：**P0/P1 已对齐当前转录**；三项有意偏离（§7）不计入缺口

## 0. 前置决策：合规文案门禁变更 — ✅ 已落地

| 动作 | 状态 |
| --- | --- |
| `FORBIDDEN = ["买入推荐","卖出推荐","稳赚","必涨"]` | ✅ |
| `REQUIRES_ATTRIBUTION = ["目标价","健康分"]` + 逐行否定豁免 | ✅ |
| [ADR 0002](../../adr/0002-copy-gate-relaxation.md) | ✅ |
| 七类免责 `lib/disclaimers.ts` + `DisclaimerNote`/`DisclaimerBlock` | ✅ |

## 1. 分类图例

| 标记 | 含义 |
| --- | --- |
| **A** | 结构/交互差距，可直接照做 |
| **B** | 需本地化改造 |
| **G** | 依赖第 0 项门禁放宽 |
| **D** | 决策项（§7 已定） |

## 2. 施工结果总表（相对转录）

### P0

| # | 规格 | 结果 |
| --- | --- | --- |
| 1–4, 6, 31, 38 | 公司页 overlay + 10 tab + 骨架 + Ask + 状态行 | ✅ `CompanyOverlay` 挂 `layout`；关系决定 10/9 tab |
| 5 | 双阅读路径 | ✅ Home 行情/持仓条 + Investments 持仓/重仓/热力图均走 `stockNarrativeAsk()` → 五段叙述；自选公司名 → overlay |
| 7 | 七类差异化免责 | ✅ |
| 8 | Trade 门禁态 | ✅ 四 tab + 终态门禁；无下单按钮（§7） |
| 9–10, 14, 33–34 | Investments 三栏 + 热力图 + 虚拟组合双入口 | ✅ |
| 11 | Add Investments 向导 | ✅ 本地化为研究组合导入 / `ImportWizard` |
| 12 | Notifications 频率×渠道 | ✅ |
| 13 | Premium 付费墙页 | ✅ `/upgrade` |
| 15–16, 22–23, 32 | 回答 11 列表 + 两阶段 + 工具栏 + FAB + 过程标签 | ✅（两阶段间隔为原型加速 700ms，非转录 ~20s） |

### P1

| # | 规格 | 结果 |
| --- | --- | --- |
| 17–18 | My Asks 条目量 + Popular 动态 | ✅；卡片点击即发送 |
| 20 | 单行 input | **有意偏离** — 保留 textarea（§7） |
| 21 | 个股叙述五段 | ✅ `stockNarrative` 短路；UI 统一经 `stockNarrativeAsk()` |
| 25–27, 40 | History 子列表 / Sort 三档 / 新对话 / 结尾态 | ✅ |
| 28–30, 39 | Guide me / Research providers / Saved CRUD | ✅ |
| 41 | Inter/`#DEDEDE`/6px | **有意偏离** — Kevin 2.0（§7） |

### P2

| # | 规格 | 结果 |
| --- | --- | --- |
| 35 | 移动底栏 | ✅ 转录 6 项 + 「对话」；历史经对话抽屉入口 |
| 36 | 底栏市值与 Home 一致 | ✅ 共用 `lib/simulatedValue.ts` |
| 37 | Premium coach-mark | ✅ `PremiumCoachMark`（`PremiumUpsell` + localStorage） |
| 42 | 骨架加载态 | ✅ 各路由 `loading.tsx` |

## 3. 决策结论（已定，2026-08-09）

| 项 | 结论 |
| --- | --- |
| 8 | **结构对齐，立场不翻转**：门禁终态，不暗示「连接后即可下单」 |
| 20 | **保留 `textarea`** |
| 41 | **保留 Kevin 2.0 视觉体系** |

> History 行菜单与 Notifications 开关使用标准可访问语义（真 `button` / `role="switch"`），优于 Magnifi 的自定义元素。

## 4. 本地化对照（B 类）

| Magnifi | A 股对应物 |
| --- | --- |
| Plaid | 券商 CSV / 持仓截图 / 手工录入 |
| E\*TRADE 等 | 不接入；Trade 门禁终态 |
| Moby 等 | 国内研究源或 Alpha 确定性研究 |
| 13F / Insider / STOCK Act | 十大股东 / 董监高增减持 / **陆股通（北向）** |
| Form CRS / SEC | 证监会/协会披露或 Alpha 方法论 |
| SPY | 沪深300 |

## 5. 验证

| 检查 | 2026-08-10 收口 | 复查修复后 |
| --- | --- | --- |
| `tsc --noEmit` | ✅ | ✅ |
| `vitest run` | ✅ 43 | ✅ 43（叙述契约加严） |
| `check-copy.ts` | ✅ | ✅ |
| playwright | ✅ 39（全量） | ✅ shell+golden+持仓双路径 27 |
| visual baselines | 已重拍 | 未改壳层，未重拍 |

## 6. 已知非缺口遗留

1. 叙述正文仍是 grounded 模板 claim，不是七段自由散文（数字可溯源约束）。
2. 无真实行情源时部分持仓显示「暂无行情」。
3. 个股结构化 fixture 仅 3 只（600519 / 300502 / 002594）；其余进空态。
4. 回答两阶段间隔为原型加速（700ms），非转录约 20s 体感。
