# AlphaBase 数据源可行性研究：从 Tushare 单源到可商用金融基础设施

**研究日期：** 2026-08-13  
**代码基线：** `packages/alphabase`、`packages/alphax` 当前工作区  
**范围：** 中国 A 股；AlphaBase 通过 MCP/CLI 向 AlphaX 或其他 Agent 提供基础数据与纯计算  
**证据口径：** 数据商、交易所、监管部门和政府部门的一手页面、协议、产品文档与当前仓库源码。除非另行标注，本文所有外部链接的访问日期均为 **2026-08-13**。  
**法律边界：** 本文是产品、工程与采购研究，不构成法律意见。

> **2026-08-13 许可更新：** 项目已取得补充许可：不超过 10 名种子用户可以通过 AlphaX 或本地 Agent 调用部署后的 AlphaBase 加工服务，由 AlphaBase 使用项目统一 Tushare Key；仍禁止将 Tushare 原始接口直接开放、代理转接或等价外放。该更新收窄了本文原先识别的种子试用阻塞，但不授权公开 MCP、通用数据 API、超过 10 人使用或原始数据服务。架构约束见 [ADR 0005](../adr/0005-limit-pre-v1-data-service-boundary.md)。

> **结论先行：技术覆盖基本足够，许可边界必须由代码强制执行。** Tushare Pro 足以覆盖现有 AlphaBase 代码的绝大多数日频数据输入，完整公司页也有相当一部分可由其报表、股东和卖方预测接口补齐；按公开机构价估算，现有 EOD 能力的可验证现金基线约为 **¥12,000–15,000/年**。补充许可允许 AlphaX 与最多 10 名种子用户的本地 Agent 使用 AlphaBase 加工能力，但 AlphaBase 不能成为 Tushare 原始接口代理或通用原始数据网关。

---

## 1. 决策摘要

### 1.1 五个关键判断

1. **当前代码是 EOD 产品，不是实时行情产品。** `/api/market/quote` 返回的是 `daily` 的收盘价和涨跌幅；`/api/market/status` 用交易日历与本地小时推断开闭市，既不处理午间休市，也不能证明实时可交易状态。Tushare 的日线在交易日 15:00–16:00 入库，`daily_basic` 在 15:00–17:00 更新，足以满足当前 EOD 语义，但不能支持盘中“现价”。来源：[Tushare A 股日线](https://tushare.pro/document/2?doc_id=27)（访问：2026-08-13）、[每日指标](https://tushare.pro/document/2?doc_id=32)（访问：2026-08-13）。
2. **现有硬需求可由 Tushare 直接覆盖或本地派生。** `stock_basic`、`trade_cal`、`daily`、`daily_basic`、`adj_factor`、`index_daily`、`fina_indicator`、`forecast`、`anns_d` 与当前适配器一一对应；收益、分位数、组合回放、波动率、最大回撤、Beta、Sharpe 是纯计算，不需要购买独立“分析结果”数据。
3. **公司页十个 tab 的类型定义远大于实际接入。** 当前真正接入的只有证券身份、行业、EOD 价格、市值、PE/PB、两年价格序列、沪深 300、近一年公告/业绩预告；完整报表、主营构成、评级/盈利预测、机构持仓、董监高增减持、北向持股和健康分均为 stub。Tushare 能补齐其中多数底层字段，但“卖方一致预期”需从 `report_rc` 派生聚合，北向日度持股自 2024-08-20 起已停止发布，不能恢复为日频产品。[卖方盈利预测](https://tushare.pro/document/2?doc_id=292)（访问：2026-08-13）、[沪深港股通持股](https://tushare.pro/document/2?doc_id=188)（访问：2026-08-13）。
4. **公开价格不等于商业许可。** Tushare 权限页给出个人价格并注明机构为个人 10 倍；但标准协议同时限定为个人、不可转让、非商业、仅供个人查看。积分/赞助解决调用权限和频率，不解决 AlphaBase 的商用、缓存或再分发权。[积分与频次](https://tushare.pro/document/1?doc_id=290)（访问：2026-08-13）、[数据服务协议](https://tushare.pro/document/1?doc_id=405)（访问：2026-08-13）。
5. **补充许可只关闭了最多 10 名种子用户的 AlphaBase 加工服务闸门。** AlphaX 或本地 Agent 可以调用部署后的 AlphaBase 服务，但不得获得 Tushare token、通用查询入口、原始响应或等价的接口转发能力。超过 10 人、公开服务、收费版本和原始数据输出仍需另行书面授权。

### 1.2 建议

- **MVP：** 保持 EOD 定位；Tushare 仅作为 AlphaX 内部、合同限定用途的 provider；AlphaBase MCP 默认暴露计算型工具和受限单标的查询，不提供 bulk dump、全市场扫描导出或原始响应透传。
- **种子用户：** 依据已取得的补充许可，由 AlphaBase 统一持有 Key；AlphaX 与最多 10 名白名单用户的本地 Agent 通过实名鉴权调用加工工具，禁止原始接口透传与匿名访问。
- **商业化：** 把“可否接口转发、每终端/每客户如何计费、衍生输出是否可外显”作为 Gate 1。并行向 Tushare、深证信/巨潮、上证信息及至少一家企业级综合数据商询价；不要先建设通用 Data API 再补许可。

---

## 2. 当前代码的实际数据需求

### 2.1 审计范围与实际路径

任务描述中的旧路径已迁移：

- `reference-magnifi/lib/domain` → `packages/alphabase/src/domain`
- `reference-magnifi/lib/market` → `packages/alphabase/src/market`
- `reference-magnifi/lib/company/buildFromMarket` → `packages/alphabase/src/company/buildFromMarket.ts`
- `reference-magnifi/lib/analytics` → `packages/alphabase/src/analytics`
- `reference-magnifi/lib/engine/researchEngine.ts` → `packages/alphax/lib/engine/researchEngine.ts`
- API → `packages/alphax/app/api/{market,company,stock,research}`

### 2.2 字段级需求矩阵

| 能力/调用面 | 当前实际字段 | 当前实现数据集 | 必要时效 | 备注 |
|---|---|---|---|---|
| 证券检索 | `ts_code, symbol, name, industry, market` | `stock_basic` | 日更或上市状态变化后；查询需交互级 | 代码有 1 小时进程内缓存 |
| 交易日/状态 | `cal_date, is_open`；输出 `open/closed, asOf` | `trade_cal` + 本地时钟 | 日历可日更；状态若宣称实时应分钟级 | 当前 9–15 点启发式忽略 11:30–13:00、临时休市与真实停牌 |
| 个股 EOD quote | `ts_code, name, close, pct_chg, trade_date` | `daily` + `stock_basic` | 收盘后 15:00–16:00 | API 字段名 `price` 容易被误解为盘中现价 |
| 四大指数卡片 | `ts_code, close, pct_chg, trade_date` | `index_daily` | EOD | 上证、深证成指、创业板、沪深 300 |
| 股票筛选快照 | `industry, close, pct_chg, pe_ttm, pb, ps_ttm, dv_ttm, total_mv, turnover_rate` | `daily` + `daily_basic` + `stock_basic` | 15:00–17:00 | 支持行业/估值/市值/换手/涨跌幅过滤排序 |
| 股票时间序列 | `trade_date, close, pct_chg` | `daily` | EOD；历史修订后需重算 | 当前按单股票窗口获取 |
| 前复权价格 | `trade_date, close, adj_factor` | `daily` + `adj_factor` | 日线 EOD；复权因子盘前更新 | 本地计算 `close × factor / latest_factor` |
| 估值序列 | `trade_date, pe_ttm, pb, ps_ttm, dv_ttm, total_mv, turnover_rate` | `daily_basic` | 15:00–17:00 | 用于历史分位与趋势 |
| 财务指标序列 | `end_date, ann_date, roe, grossprofit_margin, netprofit_yoy, or_yoy` | `fina_indicator` | 披露后日级 | 当前展示点使用 `end_date`，点时回测应改用 `ann_date/f_ann_date` 防止前视偏差 |
| 公告元数据 | `ann_date, ts_code, name, title, url`；理应加 `rec_time` | `anns_d` | Feed 目标应接近披露后分钟级，但公开文档无 SLA | 当前未请求 `rec_time`，只能按日期排序 |
| 业绩预告 | `ann_date, end_date, type, p_change_min, p_change_max` | `forecast` | 官方文档每日 20:00–21:00 | 当前丢弃 `summary/change_reason/net_profit_min/max` |
| 业绩快报 | 类型中有 `express` | 未实现 | 披露后日级 | 领域类型支持，Tushare adapter 未分支处理 |
| 公司页实际输入 | 证券身份、行业、EOD 价格/涨跌、市值、PE/PB、2 年前复权收盘、沪深 300、1 年公告/预告 | 上述组合 | EOD；公告增量 | 其余 tab 均为 stub |
| 研究 Feed | `id, ts_code, securityName, title, date, category, url, summary` | 公告/预告 | 用户打开时交互级；源数据应增量 | 对每只持仓/自选逐只调用，容易放大 API 次数 |
| 纯分析 | 区间收益、相对收益、历史分位、组合贡献、年化波动、最大回撤、Beta、Sharpe | 本地公式 | 输入到齐后即时 | 不需要外部“计算结果”授权，但输出仍继承输入数据许可约束 |

源码依据：`packages/alphabase/src/domain/{types,contracts}.ts`、`packages/alphabase/src/market/{tushareAdapter,tushareHelpers}.ts`、`packages/alphabase/src/company/buildFromMarket.ts`、`packages/alphabase/src/analytics/{returns,portfolioReplay}.ts`、`packages/alphax/lib/engine/researchEngine.ts`、`packages/alphax/app/api/{market,company,stock,research}`。

### 2.3 时效口径必须重命名

- **当前可承诺：** “最近交易日收盘数据”“EOD 快照”“公告日期/发布时间可用时的最新披露”。
- **当前不可承诺：** “实时现价”“实时开市状态”“公告 15 分钟内必达”。Tushare 为实时日线和指数实时日线另设独立权限，公开个人价均为 ¥200/月，机构价按 10 倍规则计算；这反向证明常规 `daily/index_daily` 不能当实时接口。[权限表](https://tushare.pro/document/1?doc_id=290)（访问：2026-08-13）。
- `adj_factor` 官方称盘前 9:15–9:20 完成当日因子入库；日内若发生公司行动，历史前复权序列可能整体变化，缓存键需要包含计算基准日。[复权因子](https://tushare.pro/document/2?doc_id=28)（访问：2026-08-13）。

### 2.4 数据之外的工程缺口

1. `MarketData` 没有 `getMarketStatus`、`getCompanyProfile`、完整三表、主营构成或所有权合同；AlphaBase 初步范围与当前五个方法之间仍有接口鸿沟。
2. 财务序列按报告期 `end_date` 作横轴，会在历史分析中造成“当时尚未披露”的前视偏差；必须保留 `ann_date/f_ann_date/update_flag/report_type`。
3. 组合回放按数组长度而非交易日期键对齐多个证券，停牌或缺数时可能错位；Sharpe 也使用区间总收益/年化波动而非标准年化超额收益定义。这是计算质量问题，不是换数据商能解决的问题。
4. `stock_basic` 已有 1 小时内存缓存；任何后续 Redis/数据库缓存、fixture 录制与历史回放都必须进入授权清单。

---

## 3. Tushare Pro 覆盖核验

### 3.1 当前硬需求覆盖矩阵

| 需求 | Tushare 接口与关键字段 | 门槛/限量/更新 | 判定 |
|---|---|---|---|
| 证券主数据/检索 | `stock_basic`: `ts_code,symbol,name,industry,market,exchange,list_status,list_date,delist_date` | 2,000 积分；50 次/分钟；单次 6,000 行；官方建议本地保存 | **直接提供**。[官方文档](https://tushare.pro/document/2?doc_id=25)（访问：2026-08-13） |
| 交易日历 | `trade_cal`: `exchange,cal_date,is_open,pretrade_date` | 2,000 积分 | **直接提供日历**；真实盘中状态需派生/另购。[官方文档](https://tushare.pro/document/2?doc_id=26)（访问：2026-08-13） |
| 股票 EOD | `daily`: OHLC、`pre_close,change,pct_chg,vol,amount` | 基础积分；500 次/分钟、单次 6,000；15:00–16:00 | **直接提供**。[官方文档](https://tushare.pro/document/2?doc_id=27)（访问：2026-08-13） |
| 估值/市值/换手 | `daily_basic`: `pe_ttm,pb,ps_ttm,dv_ttm,total_mv,turnover_rate` 等 | ≥2,000 积分；单次 6,000；15:00–17:00；5,000 积分无总量限制 | **直接提供**。[官方文档](https://tushare.pro/document/2?doc_id=32)（访问：2026-08-13） |
| 前复权序列 | `daily.close` + `adj_factor.adj_factor` | `adj_factor` ≥2,000；盘前 9:15–9:20 | **可派生计算**；当前公式可用，但需记录基准日。[官方文档](https://tushare.pro/document/2?doc_id=28)（访问：2026-08-13） |
| 指数日线 | `index_daily`: OHLC、`pct_chg,vol,amount` | ≥2,000 积分；5,000 频率更高 | **直接提供**。[官方文档](https://tushare.pro/document/2?doc_id=95)（访问：2026-08-13） |
| 财务指标 | `fina_indicator`: `ann_date,end_date,roe,grossprofit_margin,netprofit_yoy,or_yoy` 等 | ≥2,000；单股单次 100；全市场 VIP 需 5,000 | **直接提供**；点时口径需自行治理。[官方文档](https://tushare.pro/document/2?doc_id=79)（访问：2026-08-13） |
| 业绩预告 | `forecast`: 公告日、报告期、类型、利润区间、摘要、原因 | ≥2,000；单次 3,500；每日 20:00–21:00；VIP 5,000 | **直接提供**。[官方文档](https://tushare.pro/document/2?doc_id=45)（访问：2026-08-13） |
| 全量公告 | `anns_d`: `ann_date,ts_code,name,title,url,rec_time` | 独立权限；单次 2,000；权限表列个人 ¥1,000/年、500 次/分钟 | **直接提供元数据/PDF URL**；PDF 解析、缓存和再分发须合同确认。[官方文档](https://tushare.pro/document/2?doc_id=176)（访问：2026-08-13） |
| 纯计算 | 无须供应商接口 | 本地确定性计算 | **可派生计算**；输入和输出权利需合同覆盖 |

`daily` 接口页写“基础积分每分钟 500 次”，但总权限表把 120/2,000/5,000 积分分别列为 50/200/500 次每分钟。两份官方材料存在频率冲突，工程限流应按账户档位的较严格值执行，并在合同中确认；当前代码固定 400 RPM 只适合已确认的 5,000 积分档。[A 股日线](https://tushare.pro/document/2?doc_id=27)、[积分与频次](https://tushare.pro/document/1?doc_id=290)（访问：2026-08-13）。

### 3.2 公司页扩展覆盖矩阵

| 公司页需求 | 可用 Tushare 能力 | 覆盖判断 |
|---|---|---|
| 公司介绍、官网、主营、管理层摘要 | `stock_company`: 公司全称、统一社会信用代码、董事长、总经理、董秘、介绍、官网、主营、经营范围 | **直接提供基础画像**；无完整高管履历/薪酬。[官方文档](https://tushare.pro/document/2?doc_id=112)（访问：2026-08-13） |
| 利润表、资产负债表、现金流量表 | `income`、`balancesheet`、`cashflow`，含公告/实际公告日、报告类型和更新标识 | **直接提供**；单股 ≥2,000，按季度全市场 VIP 需 5,000。[利润表](https://tushare.pro/document/2?doc_id=33)、[资产负债表](https://tushare.pro/document/2?doc_id=36)、[现金流量表](https://tushare.pro/document/2?doc_id=44)（访问：2026-08-13） |
| 营收按产品/地区/行业拆分 | `fina_mainbz`: `bz_item,bz_code,bz_sales,bz_profit,bz_cost,curr_type` | **直接提供**；≥2,000；单股 100 行，VIP 5,000。[官方文档](https://tushare.pro/document/2?doc_id=81)（访问：2026-08-13） |
| 卖方评级、目标价、盈利预测 | `report_rc`: 机构、作者、报告期、预测营收/利润/EPS/PE/ROE、评级、目标价 | **底层记录直接提供；一致预期需派生**。正式权限 8,000 积分，10,000 无总量限制；每晚 19:00–22:00 更新。[官方文档](https://tushare.pro/document/2?doc_id=292)（访问：2026-08-13） |
| 前十大股东/流通股东 | `top10_holders`、`top10_floatholders`: 名称、数量、占比、变动、类型 | **直接提供**；≥2,000。[前十大股东](https://tushare.pro/document/2?doc_id=61)、[前十大流通股东](https://tushare.pro/document/2?doc_id=62)（访问：2026-08-13） |
| 重要股东/高管增减持 | `stk_holdertrade`: 类型、数量、比例、均价、起止日 | **直接提供**；≥2,000；单次 3,000。[官方文档](https://tushare.pro/document/2?doc_id=175)（访问：2026-08-13） |
| 北向持股 | `hk_hold`: 数量、占比 | **历史/季度可提供，日频缺失**；交易所自 2024-08-20 停止日度披露。[官方文档](https://tushare.pro/document/2?doc_id=188)（访问：2026-08-13） |
| Piotroski、Altman、Beta、波动、回撤、Sharpe | 报表和价格为输入 | **可派生计算**；金融企业、缺失值和口径需专门规则 |
| 公告情绪/摘要 | 标题、PDF URL；当前代码用关键词 | **可派生但非供应商事实**；必须标记模型/规则版本与来源 |
| 新闻舆情 | `news/major_news` | **技术上可购，当前代码不需要**；独立权限，来源含第三方媒体，商用转载权须另议。[新闻快讯](https://tushare.pro/document/2?doc_id=143)（访问：2026-08-13） |

### 3.3 Tushare 权限与商业许可必须分账

公开权限表：

- 2,000 积分：个人 ¥200/年、200 次/分钟、每 API 每日 100,000 次；
- 5,000 积分：个人 ¥500/年、500 次/分钟、常规数据无总量限制；
- 公告独立权限：个人 ¥1,000/年、500 次/分钟；
- 实时日线和指数实时日线：个人各 ¥200/月；
- 所有以上公开价格注明“公司机构为个人的 10 倍”。[Tushare 权限表](https://tushare.pro/document/1?doc_id=290)（访问：2026-08-13）。

但同一官网的标准协议第 2.5 条授予的是“个人的、不可转让的、非商业用途”的许可，并限定“仅可用作个人查看使用”；协议还不保证准确、完整、及时或持续稳定。[Tushare 数据服务协议](https://tushare.pro/document/1?doc_id=405)（访问：2026-08-13）。

因此本文采用如下判定：

- **积分/赞助/机构十倍价：** 只证明公开的访问门槛、频率和价格基准；
- **项目商业合同/书面确认：** 才能证明 AlphaX 指定产品用途；
- **AlphaBase API/MCP 再分发许可：** 目前仓库证据不足，必须单独书面确认；
- **ADR-0003：** 是内部合规记录，不替代供应商合同文本，且其明确限制原始数据缓存/分发。

---

## 4. 差距矩阵与候选数据源

| 差距 | Tushare 状态 | 首选候选 | 结论 |
|---|---|---|---|
| 盘中股票/指数行情与真实市场状态 | 独立实时权限可取实时日线；常规接口仅 EOD | 上证信息、深证信、北交所授权行情；或 Tushare 实时权限 | MVP 不需要；商业化若启用，必须按展示/非展示/接口转发用途采购 |
| 公告分钟级 SLA、权威发布时间、长期 PDF 权利 | `anns_d` 有 `rec_time` 和 PDF URL，但无公开延迟 SLA | 上证信披、深证信/巨潮正式数据服务 | 种子期可用 Tushare 合同；商业承诺前要求 SLA 与 PDF 权利 |
| 深沪北统一、权利链明确的公告/财务主库 | 聚合覆盖但权利链和再分发需合同说明 | 深证信/巨潮 + 上证信披 + 北交所/全国股转正式服务 | 权威但多合同、工程与采购成本高 |
| 卖方一致预期的完整覆盖、去重、可外显权 | `report_rc` 可做底层，但聚合口径和下游权利未说明 | Wind、Choice、iFinD、RQData/JQData 企业合同 | 全部公开价缺失，统一标“询价” |
| 北向持股日频 | 2024-08-20 后源头停止发布 | 无合法数据商能恢复未公开的官方日度事实 | 产品应降级为季度披露，不应“换源解决” |
| 宏观数据 | 当前代码无硬需求 | 国家统计局、央行官方发布；或企业数据商 | 未来范围；官方公开不等于可做商业 API 再分发 |
| 通用 Agent 的原始数据 API | 补充许可仅允许最多 10 名种子用户调用 AlphaBase 加工服务，不允许原始接口外放 | 供应商明确的接口转发/再分发合同 | **原始数据服务仍为硬阻塞；受控加工服务已可试用** |

### 4.1 交易所与官方来源

**上交所/上证信息。** 上证行情许可明确区分展示、非展示、自用和接口转发。公开价包括：境内 Level-1 展示许可费 ¥150,000/年 + 用户使用费 ¥150,000/年；历史日 K 单购 ¥10,000/年；信披公告文件 ¥60,000/年、统计数据 ¥20,000/年；Level-2 非展示接口转发为每用户 ¥50,000/年，另有前置许可/接入条件。更关键的是，历史数据产品说明书明确限定客户内部场所和网络、自身系统自用，**不得转发转存**；所以 ¥10,000/年的日 K 产品不能用于 AlphaBase 对外 MCP。它证明“把数据通过接口给用户”是独立授权类型，不能由内部自用许可推导。[产品服务价格](https://www.sseinfo.com/services/cpfwjg/)（访问：2026-08-13）、[行情历史数据说明](https://www.sseinfo.com/services/assortment/document/product/c/10010539/files/682c5b3b17d34683be0b3f810bdd6b00.pdf)（访问：2026-08-13）、[信披数据服务](https://www.sseinfo.com/services/data/szjr/)（访问：2026-08-13）。

**深交所/深证信/巨潮。** 深交所称深圳证券信息有限公司负责深市数据服务；深证信官方收费页列股票现货基本行情网页/电脑/无线展示许可各 ¥300,000/年，增强行情非展示自用为 ¥240,000/指定机房/年，但这两类都不是 AlphaBase 通用接口转发报价，目标产品仍须询价。[深交所 Data Services](https://www.szse.cn/English/services/dataServices/index.html)、[深市行情授权收费标准](http://www.szsi.cn/cpfw/fwsq/hq/sfbz.htm)、[增强行情收费标准](http://www.szsi.cn/cpfw/fwsq/hq/sfbz-2.htm)（访问：2026-08-13）。巨潮数据库覆盖公司基本面、财务报表历史变化、交易统计和公告，机构须联系数据营销部，公开页面未列目标 API 价格。[深证信数据服务平台](https://webapi.cninfo.com.cn/)、[巨潮数据库](http://www.cninfo.com.cn/fwsq/hq/xxsj/jcsjk.htm)（访问：2026-08-13）。巨潮网页法律声明只允许非商业浏览/下载，未经书面许可不得为牟利进行抓取、存储、转换或传播；网页内部接口不能当免费商业 API。[巨潮法律声明](https://www.cninfo.com.cn/new/snapshot/companyListCn)（访问：2026-08-13）。

**北交所。** 北交所官网可供公众查阅披露，但本次未找到面向 AlphaBase 用途的公开 API 价目、缓存或接口转发许可，统一列 **未公开/待商务确认**，不能用网页抓取补齐。

**证监会。** 证监会规则要求依法披露的信息在交易所网站和符合条件的媒体发布，说明交易所披露是权威事实源；规则本身不授予商业批量抓取或再分发权。[《上市公司信息披露管理办法》](http://www.csrc.gov.cn/csrc/c101953/c7547359/content.shtml)（访问：2026-08-13）。

### 4.2 宏观官方来源

- **国家统计局：** 官网服务条款允许依法下载和使用统计数据，但官方英文 FAQ 又明确免费数据不得用于商业目的，商业用途建议联系中国统计出版社；国家数据库用户协议要求合理引用并标注来源。存在官方文本边界冲突，商业 MCP 输出前必须书面确认。[服务条款](https://www.stats.gov.cn/english/nbs/200701/t20070104_59236.html)、[FAQ](https://www.stats.gov.cn/english/nbs/201312/t20131213_480293.html)、[国家数据用户协议](https://data.stats.gov.cn/english/login.htm?m=toDisclimer)（访问：2026-08-13）。
- **中国人民银行：** 官网主动公开社融、货币、信贷和金融市场统计，并提供依申请公开渠道；未发现面向本项目的通用公共 API、商业缓存或再分发许可。[2026 年统计数据](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/2026ntjsj/index.html)、[政府信息公开指南](https://www.pbc.gov.cn/zhengwugongkai/4081330/4081338/index.html)（访问：2026-08-13）。

这些来源适合事实核验和未来宏观适配器，但不应在无许可时被包装成 AlphaBase 的免费商用数据 API。

### 4.3 商业综合数据商与开源采集库

| 来源 | 一手证据中的产品定位 | 公开价格 | 商用/再分发判断 |
|---|---|---|---|
| Wind Server API | 企业级 API，覆盖市场、财务、宏观、资讯，用于数据落地、量化研究与系统集成 | **询价** | 明确是企业产品，但 MCP 向外部客户转发仍须合同确认。[官方](https://www.wind.com.cn/mobile/WDS/sapi/zh.html)（访问：2026-08-13） |
| 东方财富 Choice API | 多品种基础资料、行情、财报、衍生、资讯，官网可申请试用 | **询价** | 标准最终用户协议只允许个人非商业环境，且未经书面同意禁止爬取、复制和发展衍生产品；终端/API 权利不等于 SaaS 再分发权。[量化接口](http://quantapi.eastmoney.com/)、[官方用户指南](https://choice.eastmoney.com/choicewebfile/UserGuide.pdf)、[最终用户许可协议](https://choice.eastmoney.com/html/userprotocol.html)（访问：2026-08-13） |
| 同花顺 iFinD API | SDK/HTTP，面向金融大数据需求用户和机构；正式账号为购买后开通 | **询价** | 企业级候选；需确认缓存、LLM、衍生输出和接口转发。[官方 FAQ](https://quantapi.10jqka.com.cn/gwstatic/static/ds_web/quantapi-web/help-center/faq.html)、[申请试用](https://quant.10jqka.com.cn/view/dataplatform/detail/419)（访问：2026-08-13） |
| 米筐 RQData | 官方称面向机构的商用 Python 数据工具包，正式账号付费开通 | **询价** | 可作内部数据层候选；对外再分发另议。[官方介绍](https://assets.ricequant.com/welcome/%E7%B1%B3%E7%AD%90RQData%E9%87%91%E8%9E%8D%E6%95%B0%E6%8D%AE%E8%A7%A3%E5%86%B3%E6%96%B9%E6%A1%88%E7%AE%80%E4%BB%8B.a528f1bd.pdf)、[API 文档](https://www.ricequant.com/doc/rqdata/python/index-rqdatac)（访问：2026-08-13） |
| 聚宽 JQData | 本地量化数据服务，覆盖行情、财务、指数等 | **询价** | 标准用户协议禁止未经许可复制、出售、转售或其他商业用途；必须采购企业书面授权。[用户协议](https://cdn.joinquant.com/std/user/protocol/user.pdf)、[官方 SDK](https://github.com/JoinQuant/jqdatasdk)（访问：2026-08-13） |
| AKShare | 开源采集与清洗库；目标站点变化会导致接口失效 | 免费软件 | **不是有数据权利链的商业供应商。** 官方声明数据仅用于学术研究、不可商业使用；MIT 只覆盖代码，不覆盖上游数据。[特别说明](https://akshare.akfamily.xyz/special.html)、[项目介绍](https://akshare.akfamily.xyz/introduction.html)（访问：2026-08-13） |

---

## 5. 成本矩阵

仅列一手公开、可验证价格；“询价”不估数字。

| 阶段/组合 | 公开可验证现金成本 | 能解决什么 | 未计入/限制 |
|---|---:|---|---|
| Tushare 2,000 积分机构 + 公告机构 | **¥12,000/年** | 当前单股/EOD/财务指标 + 公告 | 2,000 机构价 ¥2,000/年；公告机构价 ¥10,000/年；商业合同价与再分发权另议 |
| Tushare 5,000 积分机构 + 公告机构 | **¥15,000/年** | 当前全市场 EOD、较高频、常规数据无总量限制 + 公告 | 推荐工程基线；仍不自动含商用/API 再分发 |
| 在上项增加股票实时日线 | **+¥24,000/年** | 盘中股票实时日线 | 按个人 ¥200/月 × 10；不含指数实时 |
| 再增加指数实时日线 | **+¥24,000/年** | 盘中指数实时日线 | 按个人 ¥200/月 × 10 |
| 上证历史日 K 单购 | **¥10,000/年** | 仅上交所历史日 K | 不含深/北、持续实时、公司财务或对外展示权 |
| 上证信披公告文件 | **¥60,000/年** | 沪市同源公告文件 | 不含深/北；统计数据另 ¥20,000/年 |
| 上证 Level-1 展示许可 | **至少 ¥300,000/年** | 沪市 Level-1 展示 | 公开表为展示许可 ¥150,000 + 用户使用费 ¥150,000；具体终端/接入另核 |
| 深市股票现货基本行情展示许可 | **¥300,000/年/展示类型** | 深市基本行情网页/电脑/无线展示 | 不是非展示或接口转发许可；具体接入另核 |
| 深市增强行情非展示自用 | **¥240,000/指定机房/年** | 指定机房内部非展示 | 不得据此向 AlphaBase 用户转发 |
| 深证信目标 API/巨潮、北交所、Wind、Choice、iFinD、RQData、JQData | **询价** | 视合同覆盖 | 价格、配额、SLA、缓存、衍生、再分发均待确认 |
| 国家统计局/央行官网 | **公开浏览成本 ¥0** | 人工核验/官方事实源 | ¥0 不等于商业自动化 API、缓存或再分发许可 |

**解释：**

- ¥12,000–15,000/年是根据 Tushare 公开“机构为个人 10 倍”规则计算的**价格基线**，不是对现有私下合同价格的判断，也不是商业授权充分性的证明。
- 商业化完整组合无法给出诚实的现金总区间：深证信、北交所和综合数据商均无公开可验证项目价，必须列为“已知公开成本 + 待询价项”，不能用市场传言填数。

---

## 6. MCP/CLI 授权风险清单

| 风险 | 为什么与 AlphaBase 直接相关 | 当前等级 | 控制措施 |
|---|---|---|---|
| 原始数据再分发 | MCP/CLI 返回 Tushare 原始响应、通用查询结果或等价接口转发超出补充许可 | **阻塞** | 只开放 AlphaBase 自有加工工具；禁止透传、通用查询、bulk export 与 Tushare-compatible proxy |
| 缓存权 | 当前已有 1 小时 `stock_basic` 缓存；生产必然需要 Redis/DB、补数和回放 | **阻塞** | 明确缓存字段、期限、位置、备份、退出删除；无权时不落盘 |
| 衍生数据权 | 收益、分位、风险指标虽是本地计算，仍可能被合同定义为 Derived Data | **高** | 约定可创建、保存、展示、商业化衍生数据及不可逆要求 |
| 可逆衍生 | 返回完整前复权序列、每行估值或高精度结果，可能近似重建原始数据 | **高** | 最小化粒度、限制窗口/精度/批量、禁止下载和镜像 |
| LLM/Agent 第三方处理 | 把数据送入 OpenAI/Anthropic 等模型可能构成向处理商披露 | **高** | 合同允许 AI 处理和指定 subprocessors；模型侧零保留/不训练；敏感数据不入 prompt |
| 公告 PDF 与正文 | `anns_d.url` 不证明可批量下载、解析、缓存全文或生成可替代原文的摘要库 | **高** | 单独确认 PDF 下载、OCR/解析、全文保留、摘要、链接和删除同步 |
| 多租户隔离 | 通用 Agent 可跨用户枚举全市场，放大为数据镜像 | **高** | 租户级额度、用途策略、审计日志、禁止 bulk export、异常检测 |
| 来源错误标注 | 当前公司页将披露 source 标成“巨潮资讯”，实际 provider 可能是 Tushare 聚合 | **中** | 区分 `provider`、`original_source`、`dataset`、`license_id` |
| 合同终止后数据 | 历史缓存、向量库、模型日志和备份可能长期残留 | **高** | 约定终止后保留/删除、备份滚动期、衍生成果存续权 |
| ADR 范围误读 | ADR-0003 只覆盖 AlphaX 种子阶段，且保留不缓存/不分发红线 | **阻塞** | 新建 AlphaBase 商业授权 ADR；取得供应商书面附件后再关闭 Gate 1 |

### 6.1 建议的产品级权限分层

1. **`compute_only`：** 用户给标的与窗口，AlphaBase 返回收益/波动/回撤等有限结果，不返回底层序列。
2. **`internal_data`：** 仅 AlphaX 同一受控后端可取单标的数据，禁止第三方 token 与 bulk。
3. **`licensed_display`：** 按合同允许向命名产品/终端展示有限字段。
4. **`licensed_redistribution`：** 只有合同明确包含 API/MCP/接口转发时启用；独立计量、审计和客户授权。

不要用“CLI 在本机运行”作为许可绕过：如果 CLI 的用户、用途或输出属于第三方商业产品，传输形态不会改变再分发实质。

---

## 7. 分阶段路线图

### 阶段 A：MVP（当前至内部可用）

**数据组合**

- Tushare 5,000 积分机构档 + 公告独立权限，前提是现有商业书面确认覆盖 AlphaX 内部产品；
- fixture 用于 CI/演示；不从 AKShare 或交易所网页抓取补盲；
- 纯分析只在 AlphaBase 内计算。

**产品边界**

- 明确标“收盘数据”，移除“实时”措辞；
- MCP 默认 `compute_only`，AlphaX 走 `internal_data`；
- 不向第三方暴露全市场筛选原始表、历史序列下载、公告 PDF 代理或通用 SQL。

**工程成本估算**

- **3–5 工程人周**：provider-neutral schema、point-in-time 字段、缓存/来源元数据、计算修正、额度与审计；
- **1–2 法务/采购人周**：核对现有 Tushare 确认原文并形成权利缺口清单。

**现金成本**

- 已验证公开价基线：**¥15,000/年**；
- 商业授权合同差额：**待 Tushare 确认**。

**决策门 Gate A**

- 现有书面确认是否允许服务器缓存、AlphaX 多用户展示、公告 PDF 解析和模型处理？任何一项否/不明，都只上 fixture 或 compute-only。

### 阶段 B：种子用户

**数据组合**

- 继续 Tushare 作为主源；
- 对公告权威性要求高的场景，向深证信/巨潮和上证信披索取报价与样本；
- 卖方一致预期若进入验收，先比较 Tushare `report_rc` 与 Wind/Choice/iFinD/RQData 企业方案，不使用网页抓取。

**工程成本估算**

- **6–10 工程人周**：增量入库、修订版本、公告 `rec_time`、三表与主营构成、来源血缘、删除/重算、监控和供应商切换测试；
- **2–4 法务/采购人周**：合同谈判与安全评审。

**现金成本**

- 已验证部分：Tushare **¥15,000/年**；若采购上证公告文件则再加 **¥60,000/年**；
- 深证信/北交所/综合数据商：**询价**。

**决策门 Gate B**

- Tushare 必须书面回答：AlphaBase MCP 是否属于被许可产品、是否允许第三方 Agent、是否按用户/终端计费、是否允许衍生结果外显。未通过则 MCP 不对种子用户开放数据型工具。

### 阶段 C：商业化

**推荐组合**

- **基础/EOD：** 在 Tushare 企业再分发合同与交易所/综合商正式合同中择优，不预设 Tushare 一定最便宜；
- **公告：** 上证信披 + 深证信/巨潮 + 北交所正式授权，或由综合数据商提供统一且可追溯的合同链；
- **一致预期/宏观：** 采购明确允许产品内展示和衍生的企业 API；官方源用于交叉核验；
- **实时：** 只有产品真的需要时采购交易所展示/非展示/转发许可。

**工程成本估算**

- **12–24+ 工程人周**：多源主数据映射、版本化仓库、SLA/补数、质量对账、多租户计量、权限策略、审计与退出迁移；
- 持续数据运营与法务采购为常设成本。

**现金成本**

- 可验证下限不能代表完整方案：Tushare EOD+公告公开机构基线 **¥15,000/年**；
- 上证单项公开价按所选产品累加；
- 深证信、北交所、Wind、Choice、iFinD、RQData/JQData 及正式再分发费用均 **待询价**，因此不提供虚假总区间。

**决策门 Gate C**

- 合同、产品架构和 MCP 工具必须对齐四个对象：`谁在调用`、`返回什么粒度`、`是否可缓存`、`是否可再分发/衍生`。任一项未书面覆盖，不上线相应工具。

---

## 8. 待商务询价与书面确认清单

### Tushare

1. ADR-0003 所称书面确认的准确产品范围、主体、期限、用户数和环境是什么？
2. 是否允许 AlphaBase 通过 MCP/CLI/API 向 AlphaX 用户返回单条、批量或历史序列？通用 Agent 是否算第三方？
3. 是否允许 Redis/数据库/对象存储缓存；允许哪些字段、多久、哪些地域、多少备份？
4. 是否允许 PDF 下载、OCR/解析、摘要、向量化、RAG、LLM 处理及把数据交给模型服务商？
5. Derived Data 的定义、可逆性阈值、对外展示、商业化和合同终止后的存续权是什么？
6. 是否允许全市场筛选结果、CSV/JSON 下载、批量导出；是否按终端、客户、API 次数另收费？
7. 数据源权利链、公告/新闻第三方内容权利、修订/删除同步、SLA 和赔偿边界是什么？
8. 公开“机构 10 倍”是否就是本项目合同价，还是仅权限费基线？

### 交易所与官方数据机构

9. 上证历史日 K、信披公告的公开价格是否包含 SaaS 展示、AI 摘要和 MCP/API 返回？若不含，接口转发怎么计费？
10. 深证信/巨潮针对深沪北行情、公司主数据、三表、公告的 API 套餐、调用配额、SLA、缓存与再分发价格。
11. 北交所行情、证券主数据和公告的正式数据服务入口、价格与转发条款。
12. 国家统计局、央行是否允许自动轮询、缓存最小事实、商业产品展示和经 MCP 输出；需何种署名与更新/删除机制？

### 综合数据商

13. Wind、Choice、iFinD、RQData/JQData 对当前字段包的年度报价、最小合同期、并发、历史深度与超额费。
14. 是否允许多租户 SaaS、Agent/MCP、模型处理、结果下载、衍生指标、审计留存和灾备。
15. 卖方报告/一致预期的底层版权、目标价/评级可展示粒度、研报正文/摘要权与删除机制。

---

## 9. 最终建议

**推荐路线不是“替换 Tushare”，而是把已获许可的种子试用边界落实为有身份、配额、输出策略和审计的 AlphaBase 金融计算服务。**

- 近期继续使用 Tushare，产品保持 EOD、免费种子试用、最多 10 人和合同限定；
- AlphaBase 统一持有 Key，允许 AlphaX 与白名单种子用户的本地 Agent 调用加工工具；
- 立即新增 AlphaBase Gate 1：禁止原始接口透传、匿名访问、公开 MCP、bulk export 和超过 10 人使用；
- 先交付 `compute_only` 和最小字段查询；把 bulk、历史下载、PDF 代理、全市场扫描设为默认拒绝；
- 并行向 Tushare、深证信/巨潮、上证信息及一家企业级综合商发同一份字段与权利询价表；
- 把官方/交易所网站用于核验，而不是当作无授权的免费生产 API；
- AKShare 只可作为研究线索或一次性验证，不进入商业生产权利链。

当前许可支持的是**受控种子用户调用 AlphaBase 加工服务**，不是面向任意 Agent 的通用金融数据服务。正式发布、收费、扩容或开放原始数据能力前仍需重新评审。
