# 09 — History

> 覆盖度：**已穷尽（列表默认态）** | 证据：L-14、用户图侧栏

## 1. 路由

`/history`

## 2. 页头

| 元素 | 原文 |
| --- | --- |
| 标题 | `Explore your previous conversations` |
| 排序 | `Sort: Newest` ▼ |

## 3. 列表条目

每行：

| 字段 | 说明 |
| --- | --- |
| 标题 | 首问/摘要（粗体） |
| 日期 | 小号灰字，如 `Aug 4, 2026` |
| 置顶 | 📌 pushpin 图标（右） |
| 菜单 | ⋮ kebab（pin 下方） |

### L-14 可见条目

| 标题 | 日期 |
| --- | --- |
| Show me Gold ETFs with expense ratios and sources | Aug 4, 2026 |
| Show me Gold ETFs | |
| Stocks benefiting from AI Boom | |
| BABA | |
| Daily Snapshot | |
| What is Magnifi Premium? | |
| TSLA | |
| Manually add investments | |

## 4. 侧栏 History 子列表（用户图）

快捷入口，选中浅金底：

- `TSLA`
- `Create New Virtual Portf...`
- `AMZN`, `NVDA`, `Good Stocks`
- `How is my portfolio perf...`
- `Show me companies bu...`

与 `/history` 页关系：侧栏为最近子集；全页为完整列表。

## 5. 行操作

| 动作 | 证据 |
| --- | --- |
| 点击行 | 重新打开对话 |
| Pin | L-14 图标可见 |
| Kebab → 重命名/删除/归档 | **TODO-未验证菜单项** |

## 6. 与 Conversations 关系

侧栏无独立 Conversations 图标时，History 承担会话回溯；`+ New Conversation` 新建线程（01）。

## 7. Sort 选项（A-09 已穷尽）

点击 `Sort: Newest` 展开下拉，共三项（选中项金色高亮）：

| 选项 | 说明 |
| --- | --- |
| `Sort: Newest` | 默认，按时间倒序 |
| `Sort: Pinned` | 置顶优先 — 与行内 📌 联动 |
| `Sort: Oldest` | 时间正序 |

> `Sort: Pinned` 的存在证明 pin 不只是标记，而是一个**排序维度**。

## 8. 当前对话高亮

A-09 截图显示列表首行（当前活跃对话）标题呈**金色**，其余为黑色粗体 → 列表内标记「正在进行的会话」。

## 9. 结尾态

滚到底部显示：`You have reached the end of your chat history.`

## 10. 未验证

行内 ⋮ 菜单项文案 — A-09 自动点击未能命中该图标按钮（非标准 button 语义），仅确认图标存在（见 `history-501-sort-dropdown-open.png` 每行右侧的 📌 与 ⋮）。

## 11. 复刻验收点

- [ ] 标题 `Explore your previous conversations`
- [ ] Sort 下拉三项 `Newest / Pinned / Oldest`
- [ ] 行：标题 + 日期 + 📌 + ⋮
- [ ] 当前对话标题金色高亮
- [ ] 底部 `You have reached the end of your chat history.`
- [ ] 侧栏 History 子列表 + 选中态

## 9. 截图

| 文件 | 描述 |
| --- | --- |
| magnifi-live-14-history.jpg | History 列表 |
