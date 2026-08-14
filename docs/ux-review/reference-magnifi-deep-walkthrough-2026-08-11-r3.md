# reference-magnifi 深度体验走查 · 第 3 轮（全功能细查）

> **日期：** 2026-08-11  
> **对象：** `alpha/reference-magnifi` @ `http://localhost:3000`  
> **环境：** `alphax` live · `MARKET_DATA_PROVIDER=tushare` · 测试用户「深度走查官」  
> **有数态：** API 种子组合「深度走查组合」（新易盛 40% / 中际旭创 35% / 茅台 25%）+ 自选平安银行  
> **方法：** 吸收第 1–2 轮教训后的全表面细查（空态 + 有数态 + API 对照 + 交互控件）  
> **尺子：** 不用过时 Spec；三镜头并行——冷启动体感 · Magnifi 镜像 · 假数据/真假混服  
> **前序：** [reference-magnifi-ux-walkthrough-2026-08-11.md](./reference-magnifi-ux-walkthrough-2026-08-11.md)（第 1–2 轮汇总）

---

## 0. 从前两轮学到的走查经验（本轮强制执行）

| # | 教训 | 本轮怎么用 |
|---|---|---|
| 1 | **先清状态再走** | `localStorage.clear()` 后登录，避免跨用户历史/提醒污染误判 |
| 2 | **空态与有数态都要过** | 先空壳读感，再 API 种子组合复走同一路由 |
| 3 | **UI 数字必须对照 API** | 同标的对比 quote / stock / company / 叙述 fixture |
| 4 | **等加载，别信骨架** | 路由切换后等待 2–4s 再取文案；区分 skeleton 与终态 |
| 5 | **Ask 要看网络，不只看标题** | 区分 `/api/ask` 成功 vs `conv-*` 写库 404 vs 客户端叙述短路 |
| 6 | **假数据分「诚实模拟」与「未披露伪装」** | 只把未披露 / 与真行情矛盾的记为 P0–P1 |
| 7 | **有意差异单独记账** | 不做交易执行等不因 Magnifi 有而判缺陷 |
| 8 | **布局级问题优先于文案** | 登录露壳、热力图写死 0%、投资页整页无行情，比品牌用词更优先 |

---

## 1. 一句话结论（第 3 轮）

产品已经接上 **Tushare 真行情**（指数、报价、筛选 Ask API、个股序列），但体验仍像「半接通」：

1. **主路径仍断**：UI Ask 用客户端 `conv-*` ID 写消息 → 404；`/api/ask` 本身能出筛选表与澄清。  
2. **同屏真假撕裂加剧**：仪表盘持仓 ticker 已是真价（新易盛 415.30），热力图却**写死涨跌 0%**；投资页对同一组合报「3 个标的暂无行情」；叙述路径仍可走 fixture 181.58。  
3. **结构化研究 overlay 名存实亡**：点「打开结构化研究视图」得到「暂无结构化研究数据」，而 `/api/company/300502.SZ` 已返回含现价 415.3 的完整档案。

可信度被「能看见真价」与「旁边又是假涨跌/空档案/假分数」同时打击——比纯 fixture 模式更危险。

---

## 2. 本轮范围与执行清单

### 2.1 路由与壳层

| 表面 | 空态 | 有数态 | 交互抽查 | 结果摘要 |
|---|---|---|---|---|
| `/auth/login` | ✓ | — | 测试用户登录 | **仍露壳**（F03） |
| `/` → `/dashboard` | ✓ | ✓ | 指数条、持仓 ticker、热力图、Premium、新闻 | 有数态真价 OK；热力图假涨跌（F21）；62→75（F02） |
| `/investments` | ✓ | ✓ | 刷新行情、Tab、录入/导入入口 | 有数态**整页暂无行情**（F22）；名义 100 万有披露 |
| `/research` | ✓ | — | Hero / 本周已更新 / 提供方 | Wind/中信超卖（F14）；本周已更新（F15） |
| `/search` | ✓ | ✓（trending 随持仓变） | 四路径、热门 | trending 个性化尚可；首屏骨架 |
| `/trade` | ✓ | — | 四 Tab + 新建 | 合规清楚，IA 假交易台（F04） |
| `/notifications` | ✓ | — | 提醒/设置 Tab | 空态尚可；清 persist 后未再现幽灵未读 |
| `/history` | ✓（清库后空） | — | 类型/排序 | 清库后干净；污染依赖 persist（F12） |
| `/conversations` | ✓ | API 层验证 | Ask 筛选/澄清 | API OK，UI 写回仍 404（F01） |
| `/settings` | ✓ | — | 退出、通知链 | 可用；信息极简 |
| `/upgrade` | ✓ | — | 示例/价格 | 写死 EXAMPLES（F16） |
| `/stock/[code]` | ✓ | ✓ | 打开 overlay、加入自选 | 无现价栏（F06）；overlay 空态错误（F31）；Watch 种子价 0（F28）；ROE 重复行 |
| `/stock/999999.XX` | — | — | 非法代码 | **404** 正确 |
| Sidebar / AskBar / Pickers | ✓ | ✓ | 新对话、投资上下文 | 侧栏「¥100,000 · 估算」有披露 |
| CompanyOverlay | — | ✓ | 从个股页打开 | **API 有数、UI 空**（F31） |
| Import / 录入对话框 | 入口可见 | — | 未跑完五步向导 | 入口可达；`SAMPLE_PORTFOLIOS` 已知诚实示例（代码） |

### 2.2 API 探针（同会话）

| API | 结果 |
|---|---|
| `/api/market/indices` | 200 · provider `tushare` |
| `/api/market/quote?codes=300502.SZ` | 200 · **415.3** · +3.93% |
| `/api/stock/300502.SZ` | 200 · 真 pe/close 序列 |
| `/api/company/300502.SZ` | 200 · identity.price **415.3** · 无 181.58/4000 股 |
| `/api/ask` 筛选 | 200 · `result_table`「筛选结果」· 无 fixture 字样 |
| `/api/ask` 澄清 | 200 · `clarify`「毛利率怎么样」 |
| `POST …/conversations/{realId}/messages` | 201 |
| `POST …/conversations/conv-fake-id/messages` | **404** |
| `/api/market/news` | 200 · 固定 `FEATURED_STOCKS` 列表，非用户组合（F30） |
| `/api/search/trending` | 有持仓后出现「新易盛/中际旭创/茅台/平安银行」相关词 | 

---

## 3. 有数态关键对照（新易盛）

| 表面 | 现价/涨跌 | 可信？ |
|---|---|---|
| Dashboard 持仓 ticker | **415.30 ↑ 3.93%** | 真（Tushare） |
| Dashboard 热力图块 | **▲0.00%**（权重 40%） | **假**（代码写死） |
| 投资页摘要 | 「3 个标的暂无行情」· 日变动 +0.00% | **断真**（同会话 quote API 有数） |
| `/stock/300502.SZ` 页首 | 无现价 | **缺** |
| `/api/company` | 415.3 | 真 |
| Company overlay UI | 「暂无结构化研究数据」 | **错空态** |
| Ask 叙述 fixture（代码路径） | 181.58 / 持有 4000 股 | **假**（与真价矛盾） |

---

## 4. 问题清单

编号延续第 1–2 轮（F01–F20）；本轮新增 **F21–F32**。  
完整前序条目仍有效，此处不重复展开，只列指针 + 本轮新证。

### 4.1 P0（阻断 / 真假撕裂）

| ID | 来源 | 问题 | 本轮新证据 |
|---|---|---|---|
| F01 | R1 | Ask UI 写回 404 | 复现：`conv-fake-id` → 404；真实 id → 201；`/api/ask` 筛选/澄清均 200 |
| F02 | R1/R2 | Premium 62→75 | 有数态仪表盘仍展示；分数不随组合计算 |
| F03 | R1 | 登录露壳 | 清库后 `/auth/login` 仍见侧栏+退出登录；layout 全局挂载壳 |
| F11 | R2 | 叙述 fixture vs 真价 | 代码路径仍在；company API 已改真价，叙述仍 `getFixtureCompanyProfile` |
| F12 | R2 | 历史演示污染 | 清 `localStorage` 后本用户历史为空——说明可靠隔离/清理缓解 |
| **F21** | **R3** | **仪表盘热力图涨跌写死 0%** | `HoldingsHeatmap.tsx`：`changePct: 0`；有数态三块全 ▲0.00%，而同页 ticker 已是真涨跌 |
| **F22** | **R3** | **投资页有数态「全部暂无行情」** | 仪表盘同组合有 415/886/1346；投资页「3 个标的暂无行情」「日变动 +0.00%」；点刷新仍长时间无价 |
| **F31** | **R3** | **Company overlay 有 API 却显示空档案** | `/api/company/300502.SZ` 200+headline；UI「暂无结构化研究数据」+「用对话方式研究它」 |

### 4.2 P1

| ID | 来源 | 问题 | 本轮备注 |
|---|---|---|---|
| F04–F08, F10, F13–F18 | R1/R2 | 见前序文档 | 均仍成立 |
| **F28** | **R3** | 加入自选写入 price/changePct **0** | `StockWatchButton.tsx` |
| **F30** | **R3** | 披露新闻用硬编码 `FEATURED_STOCKS` | 即使用户无寒武纪持仓也会出现；非「我的组合动态」 |
| **F32** | **R3** | 个股页 ROE 列表重复 `2025-03-31` | 有数态仍见双行相同日期；像数据未去重 |

### 4.3 P2

| ID | 来源 | 问题 |
|---|---|---|
| F09, F19, F20 | R1/R2 | 品牌分裂 / mockData 残留 / 披露不对称 |
| **F29** | **R3** | 投资页刷新时 a11y 树出现双份「投资」标题（hydration/重渲染闪烁） |

### 4.4 有意差异 / 诚实模拟（不判缺陷）

| 项 | 说明 |
|---|---|
| 不做交易执行 | `/trade` 红盾文案清楚——保留，改 IA |
| 「模拟研究视图 · 非券商」 | 披露充分 |
| 侧栏「¥100,000 · 估算」 | 名义规模，有「估算」 |
| 非法股票 404 | `/stock/999999.XX` 正确 |
| Ask API 澄清 | 「毛利率怎么样」正确要求标的 |

---

## 5. 按表面的细查笔记

### 5.1 登录与壳

- 测试模式横幅 + 虚拟用户：内测可接受。  
- **致命：** 未登录主区登录卡，左侧已是完整产品壳（含「退出登录」）。冷启动用户无法建立「我尚未进入产品」的心智。  
- 根因指向 `app/layout.tsx` 无条件挂载 Sidebar（代码清单确认）。

### 5.2 仪表盘（有数态亮点与坑）

**亮点：** 持仓 ticker 真价、指数 Tushare 实时徽章、相对表现给出 +2.43%（需另验算法，但至少非空）、建议 chip 变成持仓相关公告/估值问句。  

**坑：**  
- 热力图颜色全绿且 0.00%——视觉上像「全线持平」，与 ticker 矛盾（F21）。  
- Premium 62→75 与真实组合同屏（F02）。  
- 新闻区依赖 FEATURED_STOCKS，个性化弱（F30）。

### 5.3 投资

- 空态：灰块问题仍在（F05）。  
- 有数态：组合名、名义市值、标的数正确，但**行情链路失败或未合并进 module cache**，整页退化成「暂无行情」零涨跌（F22）。这是比空态更伤的「假空」——用户知道自己刚导入了标的。  
- `askAboutHolding` 走 `stockNarrativeAsk` → 将触发 fixture 叙述（F11）。

### 5.4 研究 / 升级 / 搜索

- ResearchHero 超卖授权研报（F14）；「本周已更新」硬编码（F15）。  
- Upgrade EXAMPLES 写死权重话术（F16）。  
- Search trending 在有持仓后变好——本轮正向发现。  
- Ask 筛选 API 在 live 下返回真表——正向；UI 落地仍被 F01 卡住。

### 5.5 个股页 + Overlay

- 确定性图表/PE/披露有数据；页首无报价（F06）。  
- 工程字段外露（qfq / daily_basic / fina_indicator）。  
- Overlay：按钮可点，结果空态与 API 矛盾（F31）；页内 hydration error 徽章。  
- Watch 按钮种子 0 价（F28）。

### 5.6 交易 / 通知 / 设置 / 历史

- 交易：四 Tab 假 affordance（F04）。  
- 通知：清库后空态干净；设置矩阵与监控草稿存在（fixture 草稿文案见代码）。  
- 设置：可退出；链到通知设置。  
- 历史：清库后空；曾见演示预览来自 persist（F12）。

---

## 6. 修复优先序（第 3 轮更新）

| 顺序 | 动作 | 关闭 |
|---|---|---|
| 1 | Ask：创建前先 `POST /api/conversations` 拿服务端 id；禁止 `conv-*` 写消息 | F01 |
| 2 | 热力图：复用 `useLiveQuotes`，禁止 `changePct: 0` | F21 |
| 3 | 投资页：修 `refreshLiveQuotes`/`mergeQuotes` 链路，与仪表盘同数据源 | F22 |
| 4 | Company overlay：对齐 `/api/company` 成功响应；修空态误判 | F31 |
| 5 | 叙述路径改 `buildFromMarket` 或强制样本徽章 + 禁止虚构持股 | F11 |
| 6 | 删除/grounding 62→75；空仓与有仓都勿展示伪分数 | F02 |
| 7 | 登录页去壳；persist 按 userId 分桶 | F03 F12 F17 |
| 8 | 个股页首加现价；Watch 勿写 0；新闻改为组合/自选驱动 | F06 F28 F30 |
| 9 | 交易 IA 改名去假 Tab；收敛引导我；ResearchHero 降调 | F04 F10 F14 |

---

## 7. 本轮正向发现（避免只报坏消息）

1. **Tushare 指数/报价/筛选 Ask API 可用**，live 模式不是空壳后端。  
2. **有持仓后** 仪表盘 ticker、建议 chip、search trending 会跟持仓走——对象优先开始出现。  
3. **`/api/company` 已走真行情档案**（415.3），比纯 fixture 叙述前进了一步——问题在 overlay 未接上。  
4. **非法股票 404**、**澄清 Ask**、**交易不可执行文案** 行为正确。  
5. **清 localStorage** 可切断历史演示污染——说明 F12 可工程化解决。

---

## 8. 未覆盖 / 下一轮建议

| 项 | 原因 |
|---|---|
| ImportWizard 五步全流程 | 本轮只确认入口；需单独场景走 CSV/示例/校验 |
| MyAsks 全部分类与自定义 CRUD | 时间盒；代码确认模板来自 `ASK_TEMPLATES` |
| 通知「确认激活」监控条件真触发 | 需稳定条件 + 等待 check |
| 移动底栏 | 未改 viewport |
| 微信登录分支 | 本地测试模式未配置 |
| 叙述 UI 端到端截图 | 代码路径确认；UI 提交仍受 F01/受控输入影响 |

---

## 9. 附录

### 9.1 关键代码锚点（本轮新）

- `components/dashboard/HoldingsHeatmap.tsx` L19 — `changePct: 0`  
- `app/stock/[code]/StockWatchButton.tsx` L15–16 — `price: 0, changePct: 0`  
- `app/api/market/news/route.ts` — `FEATURED_STOCKS`  
- `lib/useAskSubmit.ts` — 叙述本地 fixture 分支  
- `components/company/CompanyOverlay.tsx` — 空态分支  
- `lib/hooks/useLiveQuotes.ts` — 仪表盘 ticker 真行情来源  

### 9.2 产物

- 本文件：第 3 轮深度走查记录  
- 第 1–2 轮汇总：[reference-magnifi-ux-walkthrough-2026-08-11.md](./reference-magnifi-ux-walkthrough-2026-08-11.md)  
- 会话 Canvas（将同步更新编号）：`alphax-ux-walkthrough-2026-08-11.canvas.tsx`

---

*第 3 轮记录：2026-08-11 · 深度走查官会话*
