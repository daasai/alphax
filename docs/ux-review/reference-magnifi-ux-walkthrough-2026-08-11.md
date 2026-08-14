# reference-magnifi 体验走查汇总 · 2026-08-11

> **评审对象：** `alpha/reference-magnifi`（当前唯一可运行产品，本地 `http://localhost:3000`）  
> **方法：**  
> - 第 1 轮：冷启动剧本 × Magnifi 镜像（不用过时 Spec 作尺子）  
> - 第 2 轮：全壳复走，**重点查假数据**（mock / 写死 / 不能反映真实市场）  
> **环境：** `alphax.sh` 以 live 启动；`.env.local` 为 `MARKET_DATA_PROVIDER=tushare`。仪表盘行情条显示「数据截至 20260811 · Tushare 实时」。  
> **对照：** `docs/research/screenshots/` + Magnifi 登录态走查报告（06/07）。  
> **边界：** 只读走查；未改产品代码。未现场登录 Magnifi。

---

## 0. 一句话结论

壳层长得像 Magnifi，但有两层致命问题叠在一起：

1. **主路径断**：Ask 问得出去，多数情况下答回不来（客户端会话 ID 写库 404）。  
2. **真假混服**：指数/报价/个股序列可以走 Tushare 真实行情，但 Premium 分数、个股叙述档案、自选量能区间、历史预览等仍是写死/fixture——且常**不打样本徽章**，用户无法分辨「市场真值」与「演示剧本」。

Magnifi 赢在即时对象感；Alpha 若要赢在可信研究，必须先让「看见的数字」与「真实市场 / 用户真实持仓」对齐，再谈判断连续性。

---

## 1. 环境与数据模式（第 2 轮核实）

| 项 | 实测 |
|---|---|
| 进程 | `alphax` pm2 online，端口 3000 |
| Provider 配置 | `.env.local` → `tushare` |
| 指数 API | `/api/market/indices` → `"provider":"tushare"`，上证约 3934.09（20260811） |
| 报价 API | `/api/market/quote?codes=300502.SZ` → **现价 415.3**，`_source: tushare` |
| 个股页 API | `/api/stock/300502.SZ` 含 pe/close 序列，响应中**无** fixture 价 181.58 |
| 叙述路径代码 | `useAskSubmit` → `buildStockNarrative` → `getFixtureCompanyProfile`；`PROFILE_300502.price = 181.58`，并写「你持有 4,000 股」 |
| 冲突 | **同标的：行情真价 ≈415 vs 叙述 fixture 价 181.58**；若叙述路径被触发，用户会看到与 Tushare 矛盾的「研究结论」 |

`alphax.sh` 默认 `live`；未设 env 时代码回落 `fixture`。CI/e2e 强制 fixture。本报告以**当前本地 live/tushare 会话**为准。

---

## 2. Magnifi 镜像四镜头（第 1 轮）

| 镜头 | Magnifi | Alpha | 一句对照 |
|---|---:|---:|---|
| 首屏三秒价值 | 5 | 1 | Magnifi 立刻露出「我的钱」；Alpha 冷启动全是空壳 + 卖 Premium |
| 对象优先 | 5 | 2 | 有投资/个股页，但无现价身份栏、个股页无 Ask |
| 输入 → 组件落地 | 5 | 1 | Ask 建标题，筛选路径答案写库失败，画布空白 |
| 下一步召唤 | 4 | 3 | Chip / 引导我很多，与空态、Premium、交易假入口抢戏 |

---

## 3. 冷启动全壳浅读（第 1 轮）

| 路由 | 三秒读感 | 评分 |
|---|---|---|
| `/auth/login` | 测试模式 + 虚拟用户；**壳层与历史已露出** | 信任击穿 |
| `/dashboard` | 空持仓布局完整，价值感知接近零；62→75 Premium | 1/5 |
| `/investments` | 有录入入口，主区大块灰占位 | 2/5 |
| `/research` | 研究卡与方法论充实；Hero 暗示可解锁券商研报全文 | 3/5 |
| `/search` | 四路径清楚；热门空态合理；首屏骨架偏久 | 3/5 |
| `/trade` | 合规说得清；IA 像假交易台 | 2/5（有意差异外形） |
| `/notifications` | 空态文案干净 | 4/5 |
| `/stock/300502.SZ` | 有真序列数据；缺现价栏与 Ask；露出工程字段名 | 2/5 |
| `/conversations`（Ask） | 标题有了，筛选答案经常没有 | 0/5 主路径 |
| `/history` | 混有真实对话标题与**演示预览文案**（见假数据章） | 1/5 可信度 |

---

## 4. 问题清单（两轮合并）

严重度：

- **P0**：主路径断、把假数据当成市场/用户真相、信任击穿  
- **P1**：明显弱于 Magnifi、冷启动必卡、或假数据有部分披露但仍污染信任  
- **P2**：抛光 / 死代码 / 品牌

类型：

- **缺陷** · **假数据** · **冷启动** · **有意差异**

### 4.1 P0

| ID | 轮次 | 类型 | 路由 / 位置 | 问题 | 证据 |
|---|---|---|---|---|---|
| F01 | 1 | 缺陷 | Ask → `/conversations` | 自然语言黄金路径断裂：有问无答 | `POST /api/ask` 200，随后 `POST /api/conversations/conv-…/messages` **404**（客户端临时 ID）；会话仅存 user 消息；画布空白 |
| F02 | 1+2 | 假数据 | `/dashboard` PremiumUpsell | 空持仓仍卖「覆盖度 **62→75**」 | `PremiumUpsell.tsx`：`const PORTFOLIO_SCORE = 62`；Coach 写「预览示例」，分数句**不标明虚构**；冷启动无组合仍展示 |
| F03 | 1 | 缺陷 | `/auth/login` | 登录页露出完整壳层与历史 | 未登录即可见侧栏导航、历史条目、「退出登录」；并伴 hydration error |
| F11 | 2 | 假数据 | Ask 叙述路径 | **Tushare 真价与 fixture 叙述同屏矛盾** | 报价 API 新易盛 **415.3**；`lib/company/data/300502.ts` fixture **181.58**、涨跌 +4.58%、「你持有 4,000 股」；`useAskSubmit` 命中叙述后**不经** `/api/ask`，直接 `buildStockNarrative` |
| F12 | 2 | 假数据 | `/history` + localStorage | 历史页残留 Magnifi 风格演示预览 | 持久化 history 含「相对沪深300 **+0.39%**」「持仓上涨 **1.78%**」「8 条结果 · 工业富联…」——与 `lib/mockData.ts` `HISTORY_ITEMS` 一致；新用户/空仓也会看见 |

### 4.2 P1

| ID | 轮次 | 类型 | 路由 / 位置 | 问题 | 证据 |
|---|---|---|---|---|---|
| F04 | 1 | 有意差异 | `/trade` | 「交易」IA 与「不提供交易执行」打架 | 侧栏「交易」+ Tab（清单/待成交/流水/资金）+「新建」；正文红盾说明不做下单。合规内核应留，假交易外形应去 |
| F05 | 1 | 冷启动 | `/investments` | 空态是灰块不是行动 | 摘要三灰块 + 列表灰块；Magnifi 同屏是 Total Value / linked account |
| F06 | 1 | 缺陷 | `/stock/[code]` | 个股页像调试台：无现价、无全局 Ask | DOM：`ask=false`；无「现价/涨跌」身份栏；露出 `qfq` 公式、`daily_basic.pe_ttm`、`fina_indicator`；ROE 日期重复 |
| F07 | 1 | 缺陷 | 壳层 | Hydration / 问候闪烁 | `DashboardGreeting` hydration；问候先「研究者」再变真实昵称；Dev「1 Issue」 |
| F08 | 1 | 冷启动 | `/search` | 发现密度弱、骨架偏久 | 对照 Magnifi trending + Results 数字卡；Alpha 四路径清楚但缺结果数冲击 |
| F10 | 1 | 冷启动 | `/dashboard` | 「引导我」过多，空态不收敛 | 导入持仓 / 多条引导我 / 指数追问 chip 同屏 |
| F13 | 2 | 假数据 | `/investments` 自选 | `WATCH_META` 写死量能与区间收益 | `model.ts`：茅台 1Y **12.6%**、比亚迪 3Y **44.5%** 等；**无**「样本」标注；价变可走行情，量能/区间仍静态 |
| F14 | 2 | 假数据 | `/research` Hero | 声称 Wind/中信免费全文、国君/招商 Premium 解锁 | `ResearchHero.tsx` 文案；实际研究流主要是披露/行情适配，未见对应授权研报正文 |
| F15 | 2 | 假数据 | `/research` LatestResearch | 永远「本周已更新」 | `LatestResearch.tsx` 硬编码 freshness chip，与卡片真实日期脱钩 |
| F16 | 2 | 假数据 | `/upgrade` | 写死 Premium 示例回答与组合权重 | `EXAMPLES`：光模块权重 40%/35%/75%、回撤 ~15% 等；有「示例」字样，但仍像「你的组合」 |
| F17 | 2 | 假数据 | 仪表盘事实变化 | 空仓仍出现大量未读 PE 提醒 | 冷启动「暂无持仓」同时「**20+ 未读** PE_TTM=53.9158」；zustand persist 跨会话污染，像「系统记得不存在的监控」 |
| F18 | 2 | 假数据 | 披露与动态 | 空仓仍推光模块三标的预告 | 新易盛/中际旭创/寒武纪业绩预告列表；来源可为行情新闻 API，但语境像「与我有关」，空仓时个性化虚假 |

### 4.3 P2

| ID | 轮次 | 类型 | 路由 / 位置 | 问题 | 证据 |
|---|---|---|---|---|---|
| F09 | 1 | 缺陷 | 品牌 | Alpha / AlphaX 分裂 | document title「Alpha」vs 侧栏/登录「AlphaX」 |
| F19 | 2 | 假数据 | `lib/mockData.ts` | 遗留 MARKET_CARDS / NEWS / RESEARCH_CARDS / HISTORY_ITEMS | 生产 import=0，但 HISTORY 内容已进入用户 localStorage；死代码仍是污染源 |
| F20 | 2 | — | fixture 模式 | fixture 行情有「样本数据」徽章 | 诚实披露；live 会话下叙述路径反而**不**打标——比 fixture 模式更危险 |

---

## 5. 假数据专题（第 2 轮主焦点）

### 5.1 分类

| 类别 | 代表 | 是否披露 | 用户危害 |
|---|---|---|---|
| **A. 伪装真市场** | 个股叙述 fixture 价/评级/持仓股数；历史 +0.39%/+1.78% | 否或不充分 | 可能据错误价格/虚假持仓做判断 |
| **B. 伪装真用户状态** | Premium 62→75；空仓未读提醒；空仓「我的」披露流 | 否或部分 | 以为系统已理解自己的组合 |
| **C. 诚实模拟** | 「模拟研究组合市值」「非券商账户余额」 | 是 | 可接受；勿与 A/B 混排抢注意力 |
| **D. 能力超卖** | ResearchHero 券商研报解锁文案 | 脚注式 | 期待落空，伤害 Premium 转化信任 |
| **E. 死代码/残留** | `mockData.ts` HISTORY_ITEMS 进入 persist | — | 新会话仍看见旧演示 |

### 5.2 同屏真假对照（新易盛 300502.SZ）

| 来源 | 价格 / 关键数 | 路径 |
|---|---|---|
| Tushare quote API | **415.3**（20260811） | `/api/market/quote` |
| 个股研究页 API | 真实 pe/close 序列（含 415） | `/api/stock/300502.SZ` → `/stock/300502.SZ` |
| Fixture 公司档案 | **181.58**，+4.58%，3M +62.84%，Piotroski 8/9，持仓 4000 股 | `PROFILE_300502` → `buildStockNarrative` → Ask 叙述 UI |

### 5.3 已诚实披露（不应误杀）

- 仪表盘 / 投资：「模拟研究视图 · 非券商…」  
- 名义规模折算模拟市值（`NOTIONAL_BASE`）  
- fixture provider 下行情「样本数据」徽章  
- 导入向导「示例组合」标签  
- `/trade`「本产品不提供交易执行」

这些是合规与产品边界资产；问题在于 **A/B 类未披露假数据与之并存**，诚实标签被淹没。

---

## 6. 有意差异（不要为对齐 Magnifi 而毁掉）

| 保留 | 理由 |
|---|---|
| 不做交易执行 / 无下单控件 | 合规红线；Magnifi Trade 是真工作面，Alpha 不应抄外形 |
| 不做目标价 / 综合评分荐股 | 与「可核查研究」定位一致；个股页「不能推出买卖时点…」应保留 |
| 来源与口径文案 | 研究页方法论、披露脚注是差异化可信度 |

**改法：** 保留内核文案；改导航命名（如「调仓研究」）、去掉交易假 Tab/「新建」；空态只留一个主 CTA：「导入持仓」。

---

## 7. 修复优先序（合并建议）

| 顺序 | 动作 | 关闭哪些 ID | 为何先做 |
|---|---|---|---|
| 1 | Ask 写回：服务端 conversation id 单一真相；禁止 `conv-*` 客户端 ID 404 | F01 | 主路径不通，其它 polish 无意义 |
| 2 | 叙述路径改接 `buildFromMarket` / 真实行情，或强制「样本档案」徽章并禁止虚构「你持有 N 股」 | F11 | 真假价矛盾是假数据里杀伤力最大的 |
| 3 | 删除或 grounding `PORTFOLIO_SCORE`；空仓隐藏 Premium 分数卡 | F02 | 冷启动三秒信任 |
| 4 | 登录页去壳；问候/日期 hydration 对齐；persist 按 userId 隔离并清理演示 HISTORY | F03 F07 F12 F17 F19 | 身份与状态边界 |
| 5 | 个股页补现价身份栏 + 全局 Ask；隐藏工程字段 | F06 | 对象优先 |
| 6 | `WATCH_META` → 行情 API 或空态；ResearchHero 降调至真实能力；去掉「本周已更新」硬编码 | F13 F14 F15 | 假数据清扫 |
| 7 | 交易改 IA；投资空态改行动清单；收敛「引导我」 | F04 F05 F10 | 外形与节奏 |

---

## 8. 附录

### 8.1 走查范围

浅走：`/auth/login` `/dashboard` `/investments` `/research` `/search` `/trade` `/notifications` `/history` `/stock/300502.SZ` `/conversations` `/upgrade`（代码）  
深挖：Ask 筛选路径网络日志；quote/stock API；叙述与 fixture 源码；localStorage history；PremiumUpsell / ResearchHero / WATCH_META

### 8.2 关键源码锚点

- `components/dashboard/PremiumUpsell.tsx` — `PORTFOLIO_SCORE = 62`  
- `lib/useAskSubmit.ts` — 叙述分支注释：「数据全部来自本地 fixture」  
- `lib/company/data/300502.ts` — fixture 价与持仓话术  
- `components/investments/model.ts` — `WATCH_META`  
- `components/research/ResearchHero.tsx` / `LatestResearch.tsx`  
- `lib/mockData.ts` — `HISTORY_ITEMS`  
- `app/upgrade/page.tsx` — `EXAMPLES`

### 8.3 相关文档

- 早期原型差距：[`prototype-gap-v0.1.md`](./prototype-gap-v0.1.md)（对象为 `prototype-alpha`，**不是**本汇总的评审对象）  
- Magnifi 对照：`docs/research/06-magnifi-logged-in-ux-audit-2026-08-04.md`、`07-magnifi-individual-stock-research-page-2026-08-04.md`  
- 可视化副本（会话 Canvas）：`~/.cursor/projects/Users-shawn-Nexus-Alpha/canvases/alphax-ux-walkthrough-2026-08-11.canvas.tsx`

---

> **后续：** 第 3 轮全功能深度细查见 [reference-magnifi-deep-walkthrough-2026-08-11-r3.md](./reference-magnifi-deep-walkthrough-2026-08-11-r3.md)（新增 F21–F32，含热力图写死 0%、投资页假无行情、Company overlay 错空态）。

*整理日期：2026-08-11 · 两轮走查合并稿*
