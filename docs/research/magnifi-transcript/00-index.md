# Magnifi 全功能转录 — 总索引

> 转录日期：2026-08-09
> 方法：**A-09 = Playwright 自动驱动登录态浏览器**（5 轮穷尽走查，160 张截图 + 144 份 DOM 全文快照）
> 辅证：L-01~L-17 早期浏览器实测 | U 用户截图 | S-09 内置浏览器 DOM
> 抓取脚本：[walk](../../../scripts/magnifi-walk.mjs) · [walk2](../../../scripts/magnifi-walk2.mjs) · [walk3](../../../scripts/magnifi-walk3.mjs) · [walk4](../../../scripts/magnifi-walk4.mjs) · [walk5](../../../scripts/magnifi-walk5.mjs) · [restore5](../../../scripts/magnifi-restore5.mjs)

## 1. 模块文档索引

| 序号 | 文档 | 覆盖度 | 主要证据 |
| --- | --- | --- | --- |
| 01 | [Shell & Navigation](./01-shell-and-navigation.md) | **已穷尽** + Premium 升级页全文 | A-09, S-09 |
| 02 | [Composer / My Asks](./02-composer-and-my-asks.md) | **已穷尽** 7 tab 全部条目 | **A-09** |
| 03 | [Home](./03-home.md) | **已穷尽** | S-09, A-09 |
| 04 | [Notifications](./04-notifications.md) | **已穷尽** Alerts + Settings 全项 | **A-09** |
| 05 | [Investments](./05-investments.md) | **已穷尽** 三 tab + 筛选 + 弹层 + 行菜单 | **A-09** |
| 06 | [Research](./06-research.md) | **已穷尽** 免费态全部可达 | A-09 |
| 07 | [Search](./07-search.md) | **已穷尽** + Guide me | L-05/17, A-09 |
| 08 | [Trade](./08-trade.md) | **已穷尽至券商门禁边界** | **A-09** |
| 09 | [History](./09-history.md) | **已穷尽** 含 Sort 三选项 | A-09 |
| 10 | [Company Page](./10-company-page.md) | **已穷尽 10 tab 字段级** | **A-09** |
| 11 | [Answer Surfaces](./11-answer-surfaces.md) | **已穷尽** 含 11 列结果表 | **A-09** |
| 12 | [Design Tokens](./12-design-tokens-and-motion.md) | **部分**（布局/字体实测，语义色目测） | A-09 |
| 13 | [复刻缺口 · 施工清单](./13-replication-gap-checklist.md) | **2026-08-10 收口 + 复查修复**：P0/P1 对齐；#5/#21 持仓叙述已接通 | vs `reference-magnifi` |

> 13 号是**实现清单**，不是转录清单。施工收口后它记录的是「已落地 + 有意偏离 + 验证结果」，不再是待办队列。

## 2. 覆盖度矩阵

| 能力域 | 默认态 | 空/错态 | 深层分支 | 写操作 | 设置 |
| --- | --- | --- | --- | --- | --- |
| Shell | ✅ | ⚠️ 折叠动画 | ✅ Premium 升级页 | — | — |
| Composer | ✅ | ✅ | ✅ My Asks 7/7 tab | ⚠️ 保存 ask 未测 | — |
| Home | ✅ | ⚠️ | ✅ treemap | — | — |
| Notifications | ✅ 空态 | ✅ | ✅ Settings 全项 | 未改（只读） | ✅ 已录 |
| Investments | ✅ | ✅ 无报价降级 | ✅ 全筛选/弹层/⋮ | ✅ 自选增删已测并还原 | — |
| Research | ✅ | — | ✅ 付费墙边界 | — | — |
| Search | ✅ | ✅ Saved 空态 | ✅ Guide me | ⚠️ 保存搜索未测 | — |
| Trade | ✅ 门禁态 | ✅ | ✅ 选券面板 | 未执行 | — |
| History | ✅ | ✅ 结尾态 | ✅ Sort 三选项 | — | — |
| 个股 10 tab | ✅ | ✅ 信号 `—` | ✅ **10/10 tab** | — | — |
| 回答态 | ✅ | ✅ | ✅ 表+引文+追问 | ⚠️ Save/Export 未点 | — |

## 3. 本轮关键新发现（会影响复刻架构）

1. **公司页是 overlay，不改 URL** — 无深链，必须由宿主页状态驱动。
2. **同一标的有两条阅读路径**：行情条/持仓行 → **叙述式对话**；自选公司名 → **结构化 10 tab overlay**。这是产品的核心双模设计。
3. **Owned vs Following 决定 tab 数**：10 tab（含 `Position`）vs 9 tab；徽章可共存。
4. **虚拟组合创建是对话式**，不是模态表单 —— 点 `Create New Virtual Portfolio` 直接跳 `/conversations/<uuid>`。
5. **Trade 在无券商时整体被门禁替换**，而不是显示空表。
6. **My Asks `Popular` 是动态「最近使用」**，不是静态模板；各 tab 条目数不等（9/9/9/6/6/3/9）。
7. **回答分两阶段渲染**：叙述正文先完成，结果表后追加（间隔约 20s）。
8. **七类差异化免责文案**按内容类型分派（AI 叙述 / 评分 / 持仓测算 / 公司资料 / 分析师 / 前瞻 / 通用监管）。
9. **建议 chip 点击即发送**（`aria-label="Send prompt: …"`），不是填入输入框。
10. **图标由自建字体 `magnifi-icons-regular` 渲染**，正文字体 `Inter`，描边 `#DEDEDE`，按钮圆角 `6px`。

## 4. 仍未验证项（附原因）

| 项 | 原因 | 可行验证方式 |
| --- | --- | --- |
| Notifications 有提醒的列表态 | 账户无提醒，无法触发 | 等提醒产生，或开启全部推送后等待市场事件 |
| 已连接券商后的下单表单 | 无 E*TRADE / Magnifi 券商账户 | 需真实券商账户；提交前停 |
| Cash & Transfers 有数据态 | 同上（门禁） | 同上 |
| History 行 ⋮ 菜单项 | 该图标非标准 button 语义，自动点击未命中 | 手动点击一次截图即可 |
| Notifications 开关的开/关当前值 | 自定义元素无可访问性状态 | 以截图目视为准 |
| 无账户 / 首次登录空态 | 账户已连接 | 需新账户 |
| 语义色精确 hex | 未逐元素取样 | 扩展 walk 脚本的 `probe` 选择器 |
| 动效曲线与时长 | 未做逐帧采样 | Playwright 录屏 + 逐帧比对 |

## 5. 写入与还原声明

| 操作 | 状态 |
| --- | --- |
| Notifications 设置 | 未修改（只读） |
| 自选添加 TSLA | 已执行 → **已还原** |
| 虚拟组合 / 保存搜索 | 未创建 |
| 交易提交 / 券商授权 / 转账 / Premium 结账 | 未执行 |
| 对话记录 | 新增若干条，不可删除，已在台账逐条列明 |

详见 [settings-restore-ledger.md](./settings-restore-ledger.md)。

## 6. 产出物

| 目录 | 内容 |
| --- | --- |
| [screenshots/](./screenshots/) | 160 张全页截图，命名 `<模块>-<序号>-<状态slug>.png` |
| [capture-output/](./capture-output/) | 144 份 DOM 全文快照（bodyText + 全部按钮/输入/tab/表头 + 计算样式） |
| `capture-output/_coverage*.json` | 每轮走查的覆盖清单与失败原因 |
| `capture-output/_restore*.json` | 还原操作的验证记录 |
