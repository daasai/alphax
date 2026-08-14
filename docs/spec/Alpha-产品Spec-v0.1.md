# Alpha 产品 Spec v0.1

> 版本：v0.1（初版草案）｜ 整理日期：2026-08-07｜ 整理人：产品架构师视角
>
> **这份文档是什么：** 把分散在 [PRD v0.1→v0.4.1](../prd/)、[项目 BP v0.2→v0.4](../bp/)、[原型体验差距报告](../ux-review/prototype-gap-v0.1.md) 和十余份 [前期调研](../research/) 中的产品决策与技术调研，收敛成一份**对内对齐、可直接支撑工程排期**的主文档。它不取代 PRD（PRD v0.4.1 仍是产品需求的权威来源，本文档的产品语义、状态模型、组件与对象定义均**直接引用**而非重写），而是补上 PRD/BP 都没有覆盖的**技术架构层**，并把散落在多份调研文档里的竞品定位、数据源决策、开源选型收敛成同一份契约。
>
> **这份文档不是什么：** 不是最终架构设计文档（ADR 级别的取舍仍需团队评审，本文档在 §13 列出了需要在评审中拍板的事项），不构成投资建议或法律意见。
>
> **如何阅读：** 第 1–7 章是产品语义（浓缩自 PRD v0.4.1，标注了原文出处，需要完整措辞请点进 PRD）；第 8–9 章是本文档新增价值最大的部分（领域对象的工程 Schema + 技术架构）；第 10–13 章是路线图、验收标准和待决策事项。

---

## 0. 本版结论与文档谱系

**Alpha 是什么：** 面向研究型自主投资者的 AI-Native 投资判断工作台——以用户关注的公司、主题和研究组合为起点，用可核查的金融组件持续维护判断，并在新证据影响既有前提时发起复核。核心体验目标：

> **打开产品，三秒看见哪条判断发生了变化；进入复核，十分钟内完成一次有证据的判断更新。**

**产品方向的演进（阅读旧文档时需要注意）：**

```text
BP v0.2 + research/00-03 号调研（2026-07）
  多智能体"AI 对冲基金"范式探索：分析师信号→多空辩论→风控过滤→组合决策
      ↓ 竞品/合规/学术证据显示该方向差异化弱、实证薄弱、监管风险高
PRD v0.2-v0.3（AI-Native 个股/主题研究平台）
      ↓ Magnifi 登录态 UX 走查 + 原型体验差距报告
PRD v0.4 → v0.4.1（当前基线，2026-08）
  "判断—证据—复核—版本"工作台范式：不做 AI 评分/荐股/自动交易
      ↓ 竞品重新定位（AlphaSense/Rogo/Cortex）+ P0 技术方案调研 + MVP 数据源方案（2026-08-06）
本 Spec v0.1（本文档）
```

`research/00-03` 号文档中的**理论基础、开源项目、合规结论仍然有效**（尤其是中美合规红线，见 §10），但其"竞品对标"部分已被 `research/reports/` 中较新的报告（标杆产品设计分析、Alpha 可借鉴的产品实现方案）取代。本 Spec 以 PRD v0.4.1 为产品语义基线，以 2026-08-06 的三份技术调研（P0 技术方案调研、MVP 数据源与技术架构方案、开源深度分析）为技术基线。

---

## 1. 产品定义、用户与边界

> 完整措辞见 [PRD v0.4.1 §1](../prd/v0.4.1-交互与状态收敛.md#1-产品定义用户与边界)。

**一句话定义：** 面向研究型自主投资者的 AI-Native 投资判断工作台：以用户关注的公司、主题和研究组合为起点，用可核查的金融组件持续维护判断，并在新证据影响既有前提时发起复核。

**首要用户：** 已经有自主研究习惯、同时跟踪约 5–30 家公司或 2–8 个主题、会形成自己投资逻辑，但难以持续维护证据、反方和判断版本的个人投资者。他们已经在用行情软件、券商 App、公众号、研报、搜索或通用 AI；Alpha 不替代这些工具，而是解决：

1. 信息分散，难以形成一套可维护的判断；
2. 新信息很多，但不知道哪一条真正影响自己的前提；
3. 研究结论随时间变化，却无法重建"当时为什么这样想"；
4. AI 可以解释，但数字、来源、反方和历史版本不够可靠。

**三层能力：** L1 公司与金融数据 → L2 主题与影响关系 → L3 用户判断与复核。AI 负责理解意图、选择组件、连接对象与解释限制；确定性服务负责数值、计算、排序、图表和数据版本；用户负责确认长期判断、关注条件和研究处置。

**非目标（硬约束，贯穿全文档）：**

- 不做行情、热点或涨跌榜驱动的无限信息流；
- 不用统一 AI 分数替代用户自己的判断；
- 不要求用户连接证券账户（P0 用关注对象和研究组合，后续只读导入可撤销）；
- 不生成买入、卖出、加减仓、目标价、时点或自动交易建议；
- 不将 AI 草稿、一次性对话或未确认条件静默写入长期判断；
- 不把专家、大 V 或人工逐条审核作为产品日常运行前提。

---

## 2. 竞争定位与差异化

> 完整措辞见 [Alpha 可借鉴的产品实现方案](../research/reports/Alpha可借鉴的产品实现方案.html) 与 [BP v0.4 §5](../bp/v0.4.md#5-差异化与竞对边界)。

### 2.1 Alpha 在竞品图谱里的位置

竞品分为三层：专业研究 AI（B2B）、投顾工作流 AI（B2B）、零售端 C 端。Alpha 的目标用户落在三层的接缝处——比零售 C 端更专业、更长期，但没有机构预算。这不是缺陷，而是一个没有被占据的第四格：

| 维度 | 专业研究 AI（AlphaSense/Rogo） | 零售 C 端（Magnifi/问财/妙想/支小宝） | **Alpha** |
|---|---|---|---|
| 核心动作 | 检索、建模、生成材料 | 问答、聚合持仓 | **维护判断前提，随证据复核** |
| 信任机制 | 逐条引用 / 审计轨迹 | 基本无（或仅免责声明） | **证据状态 + 复核状态双轴，判断版本可回溯** |
| 使用频率 | 高频工作日常 | 高频但浅（查一下就走） | 中频但深（每周至少一次有证据的复核） |
| 付费意愿基础 | 企业席位，$3,300+/年 | C 端订阅，约 $99/年量级 | 介于两者：为"记得住我的判断"付溢价，非为"聊天次数"付费 |
| 分发方式 | 销售直销 | 大厂生态嵌入 / 独立获客 | 独立获客，需设计低摩擦触点（见 §11.4） |

**结论：** Alpha 该学 AlphaSense/Rogo 的**信任与工作流设计**，但用 Magnifi/Cortex 的**轻量、零学习成本的界面语言**去包装——不是照抄任何一方的商业模式。

### 2.2 可借鉴机制 → Alpha 落地动作

| 借鉴来源 | 可借鉴机制 | Alpha 落地动作 | 分期 |
|---|---|---|---|
| AlphaSense | "引用即产品"：每条结论挂源文件，可追溯是默认状态 | 证据与来源抽屉做到"两次点击到原文"，作为 P0 硬性验收项，不允许文字占位 | P0 |
| Rogo | 拒绝空对话框，AI 锚定在预置工作流上 | 强化快速核查/深度研究/持续监控三路由分流，修复"所有问题都进计划表单"的当前最大体验短板 | P0 |
| Robinhood Cortex | 摘要卡片前置，降低主动查询门槛 | 首页"今日判断变化"Hero 一屏内回答"变了什么/为什么与我有关/下一步" | P0 |
| Rogo | 审计轨迹：判断可追溯到当时证据快照 | JudgmentVersion/PremiseVersion/复盘视图全部可回溯，不与当前视图混写 | P0 |
| Rogo | "邮件式委派"：异步执行任务，完成后通知 | 深度研究支持异步执行，完成后站内 + 邮件/推送通知 | P1 |
| Robinhood Cortex | 分发即护城河（嵌入高频场景零成本获客） | Alpha 结构性没有大厂分发优势，需从 P1 起做判断变化邮件/消息摘要、证据卡只读分享链接对冲分发风险 | P1 |
| Rogo | Prompt Library（50+ 模板） | "我的方法"从自由文本升级为可保存复用的个人研究方法模板 | P1 |
| AlphaSense | Work Products：研究产出可导出分享 | 研究资产支持导出结构化文档（判断版本 + 证据表） | P2 |
| Robinhood Cortex | 分发轻量化（进阶） | 评估浏览器插件/侧边栏，把提醒叠加到用户已打开的行情/资讯页面 | P2 |

### 2.3 必须避免的三个陷阱

1. **把 Cortex 的"链上买卖"当成交互范式** —— 只取其摘要卡片前置的信息架构，不取其交易入口；与 Alpha 非目标直接冲突。
2. **对标大厂的"免费 + 生态嵌入"分发** —— 问财/妙想/支小宝的分发量级来自亿级生态位，Alpha 没有这个底座；应做"轻量分发触点"而非"免费换量"，不应把 KPI 定义为对标其月活。
3. **过早追求 Rogo 级别的企业治理** —— 单租户部署、SOC2/ISO 27001、细粒度权限是拿机构大单的前提，对 P0 个人产品是过度投入；P0 只需保留"审计轨迹"的产品哲学，治理/权限体系留到 P3。

---

## 3. 核心循环与三路交互

> 完整措辞见 [PRD v0.4.1 §3](../prd/v0.4.1-交互与状态收敛.md#3-三路交互与核心闭环)。

```text
看见对象与变化 → 快速核查事实，或启动深度研究 → 用户确认关键判断与关注条件
  → 新证据命中判断前提 → 系统创建可解释复核 → 用户保持、调整或继续研究
  → 保存判断版本与下次触发条件
```

| 路由 | 适用场景 | 默认体验 | 示例 |
|---|---|---|---|
| **快速核查** | 事实、数值、趋势、比较、公告摘要、组合暴露 | 原地返回 1–3 个标准组件；不创建工作区/判断版本/关注条件，除非用户主动"保存到研究" | "过去四季度毛利率怎样？" |
| **深度研究** | 主题是否成立、经营逻辑是否变化、跨来源归因、反方检查 | 先显示简版理解（对象/时间/来源/待验证前提/预期组件），默认渐进式确认，不先展示完整表单 | "高速互连叙事是否仍成立？" |
| **持续监控** | 把前提、指标或自然语言条件转成未来复核触发 | AI 编译对象/指标/口径/阈值/来源/时间窗，标出不可监测项，用户确认后才创建待复核项 | "毛利率低于某区间时提醒我" |

只有对象歧义、来源权限、时间范围或结论风险会显著改变结果时，系统才阻止开始并要求确认；这三个信号也是 §9.2 路由技术方案的输入。

---

## 4. 统一产品语言与状态模型

> 完整措辞见 [PRD v0.4.1 §2](../prd/v0.4.1-交互与状态收敛.md#2-统一产品语言与状态模型)。这是全产品最核心的契约，UI 文案、数据模型和技术实现必须共用同一套术语，禁止另造并行名称。

### 4.1 用户侧术语 ↔ 内部对象

| 用户侧名称 | 用户理解 | 内部对象 |
|---|---|---|
| 我的研究 | 我正在持续弄清楚的问题 | `ResearchWorkspace` |
| 我的方法 | 我通常如何研究和判断 | `ResearchMethod` |
| 判断前提 | 当前判断依赖什么成立 | `PremiseVersion` |
| 关注条件 | 什么变化出现时需要重新检查 | `MonitorRuleVersion` |
| 提醒 / 待复核 | 哪项新变化需要我处理 | `ReviewItem` |
| 判断版本 | 某一时点我确认了什么以及为什么 | `JudgmentVersion` |
| 研究处置 | 对一次变化的研究性处理 | `ReviewDisposition` |
| 资料库 | 可复用的公共公司、主题、来源和授权数据 | `ResearchLibrary` |
| 研究资产 | 用户保存的证据、比较、图表和研究产物 | `ResearchArtifact` |

### 4.2 证据三层语义（必须分开记录，不可合并）

| 层级 | 标准枚举 | 含义 |
|---|---|---|
| 材料角色 | 支持材料 / 反方材料 / 对照材料 | 用户或系统为何把该材料加入当前研究 |
| 对前提的影响 | 支持 / 削弱 / 冲突 / 无法判断 | 基于当前前提和口径，该证据产生什么影响 |
| 核验状态 | 已核验 / 待验证 / 已过期 / 口径冲突 / 来源不可用 | 该材料当前能否作为可靠依据 |

颜色主要表达"对前提的影响"；核验状态同时用文字或图标；材料角色不单独决定颜色。

### 4.3 判断状态与复核状态分离（不可混用）

| A. 前提的证据状态 `EvidenceStatus` | 谁可写入 | B. 复核工作流状态 `ReviewStatus` | 触发方式 |
|---|---|---|---|
| 支持 | AI 建议，用户确认后进入判断版本 | 无需处理 | 系统计算 |
| 削弱 | 同上 | 待复核 | 系统创建或用户手动发起 |
| 冲突 | 系统标记，用户确认解释 | 复核中 | 用户操作 |
| 证据不足 | 系统或用户标记 | 等待数据 | 系统标记 |
| 已证伪 | **仅用户确认** | 已处理 / 已关闭 | 用户操作 |

一个前提可以是"证据状态＝支持，同时复核状态＝待复核"。系统不能用"待复核"替代对前提证据状态的判断。

### 4.4 三类历史（不可在一个列表中混写）

| 历史 | 记录内容 | 默认位置 |
|---|---|---|
| 研究回合 | 提问、计划、检索过程、临时输出和反馈 | 我的研究时间线 |
| 研究资产 | 已保存来源、图表、计算快照、比较集合和因果链 | 我的研究 / 研究资产 |
| 判断与处置 | 前提状态、判断版本、触发、复核和用户理由 | 提醒 / 我的记录 |

AI 草稿不自动进入判断与处置历史。

---

## 5. 信息架构

> 完整措辞见 [PRD v0.4.1 §4](../prd/v0.4.1-交互与状态收敛.md#4-信息架构与公私边界)。

| 一级入口 | 用户任务 | 关键二级结构 |
|---|---|---|
| **首页** | 看今天什么判断发生变化，并快速开始核查 | 今日判断变化、我的投资结构、继续研究与下一问 |
| **提醒** | 处理新证据触发的复核 | 待复核、等待数据、已处理、已关闭、关注条件 |
| **我的投资** | 管理已持有、已关注、研究、方法和记录 | 总览、我的组合、我的关注、我的研究、我的方法、我的记录 |
| **探索** | 找公司、主题、资料和研究线索 | 搜索、Guide Me、公司/主题资料、资料库、保存的探索 |

**公私边界：** 资料库（公共对象，按数据许可查看）／我的研究 + 我的投资（私有，我的研究可引用资料库对象，但私人判断不反写到公共对象）／受控分享（P3，用户主动选择的脱敏研究资产）。

---

## 6. 标准金融与判断组件系统

> 完整措辞见 [PRD v0.4.1 §5](../prd/v0.4.1-交互与状态收敛.md#5-标准金融与判断组件系统)。

首批 8 个组件（P0/P1 优先实现前 4 个，见 §11.1）：

| 组件 | 核心表达 | 主要场景 | 分期 |
|---|---|---|---|
| 关键指标趋势图 `KeyMetricTrendChart` | 当前值、同比/环比、时间序列、基准、异常点和事件 | 公司页、快速回答、复核 | P0 |
| 前提状态矩阵 `PremiseStatusMatrix` | 前提的证据状态、复核状态和证据结构 | 我的研究、提醒、判断摘要 | P0 |
| 判断版本差异 `JudgmentVersionDiff` | 原判断、触发证据、建议变化和前提状态迁移 | 复核、时间线、我的记录 | P0 |
| 证据与来源抽屉 `EvidenceSourceDrawer` | 证据时间/方向分布、来源列表、原文定位、口径和权限 | 所有重大结论与图表 | P0 |
| 组合状态看板 | 研究组合对象、权重/覆盖、共同变化和最高优先级复核 | 首页、我的组合 | P1 |
| 持仓—驱动因子暴露图 | 持仓/关注对象—共同驱动—关联判断 | 首页、组合分析、主题 | P1 |
| 个股身份与市场状态 Header | 证券身份、主题、价格 mini chart、数据时间 | 公司页、比较 | P1 |
| 预期—实际差异 `ExpectedVsActualDiff` | 预期、实际、差异和解释边界 | 财报、公司页、复核 | P1 |

**组件稳定契约（每个组件必须包含）：** 回答的问题类型；对象/市场/时间/币种/数据权限；当前值/单位/比较基准/更新时间；数据来源/计算快照/口径；加载/空数据/部分覆盖/延迟/冲突/失败状态；筛选/比较/追问/保存/固定到前提/查看来源操作；不得通过颜色、排序或默认动作暗示交易建议。§8.2 给出了对应的 TypeScript 数据契约起点。

---

## 7. 核心页面与关键用户旅程（摘要）

> 完整措辞见 [PRD v0.4.1 §6-7](../prd/v0.4.1-交互与状态收敛.md#6-核心页面需求)。

| 页面 | 一句话职责 | 成功标准 |
|---|---|---|
| 首页｜判断雷达 | 今日判断变化 Hero + 我的投资结构 + 继续研究，只保留三层，不同权重排列 | 回访用户 5 秒内说出"什么变了、为什么与我有关、下一步能做什么" |
| 快速核查画布 | 原地生成 1–3 个标准组件，不跳到研究计划表单 | 普通事实问题不经过计划表单直接得到可核查答案 |
| 深度研究计划 | 一行简版理解 + 可展开完整计划，渐进式确认 | 只在对象歧义/来源权限/关键范围缺失时强制确认 |
| 我的研究｜活的判断画布 | 当前判断 + 前提—证据—反方—未知—证伪条件关系图 + 检查器 + 版本时间线 | 保存新判断创建新 `JudgmentVersion`，不覆盖旧版 |
| 提醒｜变化复核 | 发生了什么 / 影响什么 / 证据够不够 / 判断如何变化 四段式 | 完成复核后用户清楚知道保存了什么、下次为何会再被提醒 |
| 我的投资 | 总览/组合/关注/研究/方法/记录六个二级页 | P0 研究组合不要求真实成本和实时收益 |
| 探索与资料库 | 自然语言/公司主题搜索、Guide Me、条件编译 | 结果显示纳入/排除/未知原因，排序不暗示推荐 |
| 公司页 | 判断摘要 / 经营驾驶舱 / 事件与证据三个工作面 | 深三个工作面优于八个占位页签 |

**首次使用旅程（价值优先于解释）：** 输入一个公司/主题/真实问题 → 获得可核查组件回答 → 打开原文/口径 → 保存一个关注对象 → 用户确认一条关键前提 → 系统说明未来什么变化会再次提醒。用户不需要先建立组合、我的方法或关注条件。

---

## 8. 领域对象与数据契约

### 8.1 对象关系（PRD 定义）

```mermaid
flowchart LR
  PF["Portfolio / Watchlist"] --> O["Company / Theme"]
  I["ResearchIntent"] --> Q["QuickAnswer / ResearchPlan"]
  Q --> W["ResearchWorkspace"]
  W --> PV["PremiseVersion"]
  W --> JV["JudgmentVersion"]
  W --> A["ResearchArtifact"]
  O --> M["MetricSeries"]
  M --> C["CalculationSnapshot"]
  A --> S["SourceSnapshot"]
  S --> EA["EvidenceAssessment"]
  PV --> EA
  PV --> MR["MonitorRuleVersion"]
  EA --> RT["ReviewTrigger"]
  MR --> RT
  PF --> RT
  RT --> RI["ReviewItem"]
  RI --> RD["ReviewDisposition"]
  RD --> JV
```

| 对象 | 关键字段与规则 | PRD 出处 |
|---|---|---|
| `JudgmentVersion` | 判断文本、适用对象、确认人/时间、前提版本集合、证据快照、与上一版差异；用户确认后不可静默改写 | [§8.2](../prd/v0.4.1-交互与状态收敛.md#82-关键对象定义) |
| `PremiseVersion` | 前提原文、证伪条件、证据状态、用户确认时间；内容变化生成新版本 | 同上 |
| `EvidenceAssessment` | 来源快照、前提版本、材料角色、影响、核验状态、理由、操作者/模型版本 | 同上 |
| `MetricSeries` | 对象、指标、单位、币种、时间序列、口径、来源和许可 | 同上 |
| `CalculationSnapshot` | 公式、输入数据快照、基准、计算服务版本和失败状态 | 同上 |
| `MonitorRuleVersion` | 用户原话、对象、指标、口径、阈值、来源、时间窗、不可监测条件、确认和运行状态 | 同上 |
| `ReviewTrigger` | 事件、命中对象、前提/关注条件版本、触发时间、证据快照和合并关系 | 同上 |
| `ReviewDisposition` | 保持/调整/深研/等待/关闭、用户理由、时间、关联判断版本；不得改写为交易建议 | 同上 |
| `ComponentRecipe` | 问题类型、组件组合和呈现状态；仅定义表达，不作为事实或判断来源 | 同上 |

**时间与版本铁律：** 每条事实记录发生/发布/采集/系统可用时间；每次计算绑定输入/口径/基准/服务版本；每次复核绑定触发时可见的来源与数据快照；历史默认回答"当时已知什么"；来源失效不删除历史快照，但必须更新当前可用状态。

**写入权限矩阵：** 前提证据状态、关注条件、待复核项、判断版本——AI/系统均只能"生成草稿/建议/标记"，最终确认权始于用户；"已证伪"仅用户可确认；研究处置的用户理由不可代填。完整表见 [PRD §8.4](../prd/v0.4.1-交互与状态收敛.md#84-写入权限)。

### 8.2 工程 Schema 起点（新增，来自开源深度分析）

> 来源：[research/12-opensource-deep-analysis-2026-08-06.md](../research/12-opensource-deep-analysis-2026-08-06.md)。这些 TypeScript 接口是**工程讨论的起点**，不是最终 Schema——命名与 PRD 对象存在映射差异（见下方"命名对齐"），需要在架构评审中拍板后再落 Prisma/SQL。

**命名对齐（PRD 对象名 ↔ Schema 草案名）：**

| PRD 对象 | Schema 草案中的对应/相关命名 | 差异说明 |
|---|---|---|
| `PremiseVersion` | `PremiseSnapshot`（嵌在 `JudgmentVersion.premises` 里） | 草案把前提做成判断版本内的快照数组，而不是独立可版本化实体；需确认前提是否需要独立于判断版本的版本历史（见 §13） |
| `EvidenceAssessment` | `PremiseEvidence` | 字段基本对齐（材料角色/影响/核验状态），草案额外引入 `materiality`（重要性：高/中/低），来自 Mira 项目，建议采纳 |
| `ReviewTrigger` + `ReviewItem` | 合并为单一 `ReviewItem`（含 `triggeredBy`/`triggerRuleVersionId`） | 草案未单独区分"触发事件"与"待复核项"，PRD 的合并/命中多前提关系需要在 `ReviewItem` 里补建模 |
| `ReviewDisposition` | `ReviewDisposition` | 基本对齐，草案额外建议在 `action='close'` 时补 `postmortem` 结构（来自 Mira），PRD 当前未定义，建议采纳为 P1 增强 |

**核心 Schema 草案：**

```typescript
// 判断（Judgment）与版本 —— 不可变版本化，来自 vantage / thesis-investment-os 模式
interface Judgment {
  id: string;
  userId: string;
  subjectTicker: string;
  subjectName: string;
  status: 'active' | 'monitoring' | 'paused' | 'closed';
  latestVersionId: string;
  createdAt: Date;
  updatedAt: Date;
}

interface JudgmentVersion {
  id: string;
  judgmentId: string;
  version: number;                  // 单调递增，创建后不可变更
  thesisStatement: string;
  premises: PremiseSnapshot[];      // 该版本下全部前提的快照
  disposition: ReviewDisposition | null;
  agentModelVersion?: string;       // 若由 AI 建议辅助生成
  createdAt: Date;
  diff: JudgmentDiff | null;        // v1 为 null
}

interface PremiseSnapshot {
  id: string;                       // 跨版本保持稳定，用于追踪同一条前提的演变
  text: string;
  status: 'active' | 'invalidated' | 'confirmed';
  evidenceIds: string[];
}

// 证据评估 —— 四维评估模型
type EvidenceMaterialRole = 'supporting' | 'contra' | 'reference' | 'neutral';
type EvidenceImpact = 'supports' | 'weakens' | 'conflicts' | 'undetermined';
type EvidenceVerification = 'verified' | 'pending' | 'expired' | 'conflict' | 'unavailable';
type EvidenceMateriality = 'high' | 'medium' | 'low';

interface PremiseEvidence {
  id: string;
  premiseId: string;
  judgmentId: string;
  text: string;
  source: EvidenceSource;
  materialRole: EvidenceMaterialRole;
  impactOnPremise: EvidenceImpact;
  verificationStatus: EvidenceVerification;
  materiality: EvidenceMateriality;
  addedByAI: boolean;
  reviewItemId: string | null;
  observedAt: Date;
  createdAt: Date;
  expiresAt: Date | null;
}

interface EvidenceSource {
  type: 'filing' | 'earnings_call' | 'news' | 'data' | 'management_statement' | 'research_report' | 'user_note';
  url: string | null;
  title: string | null;
  publishedAt: Date | null;
  author: string | null;
  dataProvider: string | null;      // 'tushare' | 'cninfo' | 'xueqiu' | 'akshare' | ...
}

// 关注条件（Monitor Condition）—— 自然语言 → 可评估条件树
interface MonitorCondition {
  id: string;
  judgmentId: string;
  naturalLanguage: string;          // "毛利率低于 40% 时提醒我"
  status: 'active' | 'paused' | 'triggered' | 'expired';
  latestRuleVersionId: string;
  createdAt: Date;
}

interface MonitorRuleVersion {
  id: string;
  conditionId: string;
  version: number;
  compiledAt: Date;
  conditions: RuleConditionNode;    // AND/OR 树，参考 Maybe Finance 的 parent_id 模式
  dataRequirements: DataRequirement[];
  evaluationFrequency: 'real_time' | 'daily' | 'weekly' | 'earnings' | 'calendar_driven';
  compiledByModel: string;
}

interface RuleConditionNode {
  type: 'leaf' | 'and' | 'or';
  metric?: string;
  operator?: '>' | '<' | '>=' | '<=' | '==' | 'crosses_below' | 'crosses_above';
  threshold?: number;
  children?: RuleConditionNode[];
}

// 复核工作流
interface ReviewItem {
  id: string;
  judgmentId: string;
  triggeredBy: 'monitor_condition' | 'user_request' | 'scheduled' | 'earnings_event';
  triggerRuleVersionId?: string;
  triggerReason: string;
  status: 'pending' | 'in_review' | 'snoozed' | 'completed' | 'skipped';
  priority: 'urgent' | 'normal' | 'low';
  createdAt: Date;
  snoozedUntil?: Date;
  completedAt?: Date;
  dispositionId?: string;
}

interface ReviewDisposition {
  id: string;
  reviewItemId: string;
  action: 'keep' | 'adjust' | 'deep_research' | 'wait' | 'close';
  rationale: string;
  premiseUpdates: PremiseUpdate[];
  evidenceAssessment: {
    supportingEvidence: string[];
    contradictingEvidence: string[];
    overallVerdict: 'confirmed' | 'weakened' | 'invalidated' | 'unchanged';
    aiDebateTranscript?: string;    // AI 辅助时的完整推理转录，供用户展开阅读
  };
  resultingJudgmentVersionId?: string;
  postmortem?: {                   // action = 'close' 时建议引导用户填写
    outcomeVerdict: 'thesis_confirmed' | 'thesis_failed' | 'incomplete' | 'external_factor';
    lessonsLearned: string;
    premisesValidated: string[];
    premisesInvalidated: string[];
  };
  createdAt: Date;
  aiAssisted: boolean;
  aiModelVersion?: string;
}

// 研究标的（Watchlist / Portfolio 对象）
interface InvestmentSubject {
  id: string;
  userId: string;
  ticker: string;
  name: string;
  currency: string;
  exchange?: string;
  country?: string;
  assetClass: 'equity' | 'etf' | 'fixed_income' | 'commodity' | 'crypto' | 'other';
  dataSource: 'tushare' | 'cninfo' | 'akshare' | 'manual';
  activeJudgmentId?: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}
```

**评估维度选型建议：** `EvidenceImpact` 建议在 P1 评估是否从当前 4 档（支持/削弱/冲突/无法判断）扩展为 TradingAgents 的 6 档情绪带（`Bullish/Mildly Bullish/Neutral/Mixed/Mildly Bearish/Bearish` 对应"支持/轻度支持/中性/矛盾/轻度削弱/削弱"），"Mixed vs Neutral"的区分对证据冲突场景更精确——**这是待评估项，不是本版决策**，扩展枚举需先验证不会被用户误读为"AI 评分"（违反 PRD 非目标）。

### 8.3 时间与版本的技术实现

> 来源：[research/reports/Alpha-P0技术方案调研.html](../research/reports/Alpha-P0技术方案调研.html) 第四节。

- `JudgmentVersion`、`PremiseVersion` 在 Postgres 中采用**双时态建模**（bitemporal，[Martin Fowler 方法论](https://martinfowler.com/articles/bitemporal-history.html)）：每行带 `valid_from/valid_to` 与 `system_from/system_to`，内容变化只 `INSERT` 新版本，不做 `UPDATE`。这是标准做法，不需要引入额外数据库。
- 生成时证据快照通过接入 **Langfuse**（MIT 核心，开源 LLM 可观测性平台）自动捕获：AI 建议判断变化时使用的检索文档、前提版本、prompt 版本，作为可观测性的自然副产品，不需要额外开发"记录当时用了什么证据"的功能。
- 路由状态机（§9.2）与审计层共用同一套持久化：**LangGraph checkpointer**（`PostgresSaver`）在每个执行步骤持久化完整图状态，天然支持人工确认前后的暂停/恢复（human-in-the-loop）与"时间旅行"式回放。
- 若判断版本 diff 的可视化需求变复杂，评估把 `JudgmentVersion`/`PremiseVersion` 迁移到 **Dolt**（"给数据用的 Git"，原生 `dolt_diff_<table>`），直接复用其 diff 能力，减少自研 diff 逻辑；证据原文快照（PDF/研报）体量增长后可用 **lakeFS** 做对象存储版本化。这两项均为**规模化后的进阶方案**，P0 不需要。

---

## 9. 技术架构

> 本章是 PRD/BP 均未覆盖、本次整合新增价值最大的部分。来源：[Alpha-P0技术方案调研.html](../research/reports/Alpha-P0技术方案调研.html)、[Alpha-MVP数据源与技术架构方案.html](../research/reports/Alpha-MVP数据源与技术架构方案.html)、[research/12-opensource-deep-analysis-2026-08-06.md](../research/12-opensource-deep-analysis-2026-08-06.md)。三份文档整理日期均为 2026-08-06，是当前技术基线；早期 `research/02-03` 号的技术栈调研（LangGraph 多智能体、VectorBT 回测等）背景假设的是更偏"多智能体投研"的产品方向，其**技术选型结论仍可参考**，但优先级判断以本章为准。

### 9.1 架构总览

```text
用户提问 / 定时触发
    │
    ▼
┌─────────────────────────┐
│ 路由状态机 (LangGraph)    │──信号：对象歧义 / 来源权限 / 时间范围 / 结论风险
│  快速核查 │ 深度研究 │ 持续监控
└─────────────────────────┘
    │                    │                      │
    ▼                    ▼                      ▼
原地组件回答      Orchestrator-Subagent      编译 MonitorRuleVersion
(1-3个标准组件)    (参照 Anthropic 架构)         → ReviewTrigger
    │                    │                      │
    └──────────┬─────────┴──────────┬───────────┘
               ▼                    ▼
    证据引用层                  候选管道 (六段式)
    (自建字符偏移 / Citations API)  Source→Hydrator→Filter
               │                  →Scorer→Selector→SideEffect
               │                    │
               └────────┬───────────┘
                         ▼
              审计与版本层
    Postgres 双时态(JudgmentVersion/PremiseVersion)
    + Langfuse(生成时证据快照trace)
    + LangGraph checkpointer(执行过程快照)
                         │
                         ▼
           首页 Hero / 复核详情 / 我的记录
```

四个技术能力块（证据引用、双速路由、首页 Hero 候选管道、审计轨迹）中，路由 → 候选管道存在依赖关系，审计层是全部能力的公共基础设施。**建议实现顺序见 §11.5。**

### 9.2 P0 四项能力的技术方案

| P0 项 | 核心诉求 | 推荐方案 | 定位 |
|---|---|---|---|
| **① 证据与来源抽屉** | 两次点击到原文，引用不可伪造 | **MVP 简化版**（见 §9.4）：结构化数据走计算血缘，文本证据自建字符偏移定位，不引入重型方案 | 自建为主 |
| **② 双速路由** | 按信号分流，避免所有问题都进计划表单 | **LangGraph** 状态机 + 信号驱动分类器（三个信号：对象歧义度/来源权限完整度/结论风险等级，直接对应 PRD §3.2 的三个阻断条件），架构参照 [vLLM Semantic Router](https://vllm-semantic-router.com/) | 自建为主，架构参照开源 |
| **③ 首页判断变化 Hero** | 候选生成→打分→选 Top-1 | **六段式候选管道**（参照 [xai-org/x-algorithm](https://github.com/xai-org/x-algorithm)）：Source→Hydrator→Filter→Scorer→Selector→SideEffect，打分维度＝影响范围×证据质量×时间敏感性×对象权重（规则打分，P0 不需要 ML 排序模型） | 架构参照开源，业务逻辑自建 |
| **④ 判断/前提审计轨迹** | 版本可回溯到具体时点，历史不与当前混写 | **Postgres 双时态建模** + **Langfuse** 记录生成时证据快照（见 §8.3） | 自建为主 + 开源观测层 |

**关于证据引用的两个方案取舍（需团队决策，见 §13）：**

| 方案 | 优点 | 代价 | 适用场景 |
|---|---|---|---|
| Anthropic Claude Citations API | 字符级不可伪造引用，模型不可能编造引用位置，官方基准召回率+15% | 商业 API 依赖；中国大陆直连需评估合规网关 | 若产品接受境外 API 依赖、需要最强引用可信度保证 |
| **自建字符偏移**（MVP 已选定，见 §9.4） | 零 API 成本，数据不出境，工程可控 | 牺牲"模型绝对不会编造引用位置"的强保证 | MVP 阶段：数据源均为结构化接口或原生文本（无扫描件），风险可接受 |

### 9.3 MVP 数据源架构（已决策）

> 完整决策记录见 [MVP 数据源与技术架构方案](../research/reports/Alpha-MVP数据源与技术架构方案.html)。以下为已确定方向：

| 数据类型 | 数据源 | 处理方式 | 状态 |
|---|---|---|---|
| 行情与财务数字 | **Tushare Pro** | 日线/分钟线 + `income`/`balancesheet`/`cashflow`/`fina_indicator`（结构化财务字段，季报/年报数字不需要重新解析 PDF） | 已确定 |
| 公告事件元数据 | 巨潮资讯网 / AKShare | 轻量元数据抓取，事件时间线与触发信号 | 已确定 |
| 公告叙述性文本 | 巨潮资讯网 PDF（可复用 `rollysys/use_cninfo` 开源封装） | PyMuPDF/pdfminer 文本层提取，无扫描件，无需 OCR | 已确定 |
| 研报 | — | 版权/数据商付费成本高，**MVP 阶段不纳入**（已知覆盖边界，需在验收标准中写明） | 已确定不纳入 |
| 舆情 | 雪球等平台爬虫 | LLM few-shot 直接分类（需 embedding 去重预筛控制成本），输出直接映射材料角色/证据影响两层语义，不生成独立情绪分数 | 已确定 |
| 宏观数据（中国+海外） | AKShare `macro_china_*`/`macro_usa_*`/`macro_europe_*` 等；美国核心指标补充 **FRED API** | 双重角色：数据层 `MacroSeries` 统一存储，语义层区分"独立前提"（可监控触发复审）与"背景语境"（弱提示不触发） | 已确定 |

**架构原则：**

1. **可插拔数据源适配器**：舆情/公告/行情财务三类采集器统一接口，任一数据源失效不影响其他数据源与上层分析逻辑（参考 [OpenBB `Provider`/`Fetcher` 抽象](../research/12-opensource-deep-analysis-2026-08-06.md#27-openbb-platform)：`transformQuery → extractData → transformData` 三段式流水线）。
2. **宏观日历驱动调度替代持续轮询**：CPI/FOMC 等发布频率低且可预期，用宏观日历提前建"未来 N 个月预期发布表"，只在预期发布窗口附近检查；重要性分级决定检查频率。MVP 阶段日历只做后台调度依据，不上前端（留作 P1+ 产品化选项）。
3. **知识图谱分级路径**：MVP 先做统计关系（行情共同驱动的相关性/聚类），不需要 NLP 实体抽取；宏观因子—行业映射由人工维护种子版本；语义关系抽取（"A 是 B 的核心供应商"）待研报/公告叙述语料积累充分后再接入，抽取器框架现在就要设计成可扩展，但不在语料不足时重投入 NLP 模型。

### 9.4 证据与来源抽屉的 MVP 简化方案

数据源全部是结构化接口或原生文本（无扫描件）这一约束，使证据抽屉不需要重型 RAG 平台兜底：

| 证据类型 | 典型来源 | 处理方式 | 对应 PRD 对象 |
|---|---|---|---|
| 结构化数据点 | Tushare 行情/财务字段、宏观指标 | 记录取数接口、参数、口径、更新时间——不需要"引用高亮" | `CalculationSnapshot` |
| 文本类证据 | 雪球评论、公告叙述文本、宏观报告全文 | 纯文本/HTML，字符位置匹配定位引用，自建字符偏移记录 | `EvidenceAssessment` 来源快照字段 |

前端"两次点击到原文"的交互契约不变，只是后端定位机制从"商业 API 保证"变为"自建字符偏移"。

### 9.5 开源借鉴清单（摘要）

> 完整的 15 个项目逐项分析、Tier 1/2/3 采纳建议、License 矩阵见 [research/12-opensource-deep-analysis-2026-08-06.md](../research/12-opensource-deep-analysis-2026-08-06.md)。

**Top 5 最值得借鉴：**

| 优先级 | 项目 | License | 借什么 |
|---|---|---|---|
| 🥇 | **TradingAgents** | Apache-2.0 ✅ | Bull/Bear 辩论 Schema、LangGraph 图结构、结构化输出 Pydantic 模型——直接映射 Alpha 的证据评估与复核工作流 |
| 🥈 | **byteseek/Mira** | Apache-2.0 ✅ | 证据日志分类法、`expectation_map`/`event_delta`/`decision_log`/`postmortem` 命名——唯一显式建模"可刷新证据追踪投资论点"的项目 |
| 🥉 | **Ghostfolio** | ⚠️ AGPL-3.0（只learn模式，不copy代码） | `Rule` 抽象类模式（关注条件引擎）、Prisma schema 惯例、`SymbolProfile` + watchlist 架构 |
| 4 | **FinRobot** | Apache-2.0 ✅ | "确定性计算，LLM 叙述"原则；13 章可追溯报告结构 |
| 5 | **OpenBB Platform** | ⚠️ AGPL-3.0（只learn模式） | `Provider`/`Fetcher` 抽象类模式；金融数据连接器的一致接口参考架构 |

**License 红线：** Ghostfolio / Maybe Finance / OpenBB 核心均为 **AGPL-3.0**——可以学习其架构模式和 Schema 设计，**不能直接复制代码**到商业化产品中；需要独立用 TypeScript 重新实现。可放心直接复制代码的项目：TradingAgents、ai-hedge-fund、FinRobot、Mira、thesis-investment-os、cupel、vantage、react-financial-charts、TradingView Lightweight Charts。

**图表库选型：** `KeyMetricTrendChart` 用 **TradingView Lightweight Charts**（Apache-2.0，性能与专业感最好）；`ExpectedVsActualDiff` 用 Recharts `BarChart`（简单条件着色）；`PremiseStatusMatrix`、`JudgmentVersionDiff`、`EvidenceSourceDrawer` 无现成库，需自建。

### 9.6 技术选型总表（Build vs Buy）

| 能力 | 方案 | 类型 | License/形态 | 关键风险 |
|---|---|---|---|---|
| 字符级引用（进阶选项） | Claude Citations API | API | 商业 API | 中国大陆直连需评估合规网关 |
| 证据引用（MVP 已选） | 自建字符偏移 | 自建 | — | 引用可信度保证弱于 API 方案 |
| 路由状态机骨架 | LangGraph | 开源 | MIT | 与 LangChain 生态耦合 |
| 路由信号分类参考架构 | vLLM Semantic Router | 开源（参照架构） | Apache-2.0 | 需改造用于产品路由而非模型推理路由 |
| 候选排序管道架构 | x-algorithm 六段式 | 开源（参照架构） | Apache-2.0 | 需自行填充业务打分逻辑 |
| 判断/前提双时态存储 | Postgres 手写 bitemporal | 自建 | — | 需团队具备事件溯源建模经验 |
| 生成时证据快照自动捕获 | Langfuse | 开源 | MIT 核心 | 企业版功能边界需核实许可条款 |
| 行情/财务数据 | Tushare Pro | API | 商业（积分制） | 商用授权范围需核实（见 §13） |
| 公告采集 | 巨潮资讯网 + `use_cninfo` | 开源工具 + 公开接口 | MIT | 接口非官方文档化，需监控稳定性 |
| 宏观数据 | AKShare + FRED API | 开源库 + 官方 API | 开源/免费 | — |
| 财务数据统一接入层（P1+ 评估） | OpenBB Platform | 开源 | ⚠️ AGPLv3 | SaaS 化需商业法务评估传染性条款 |

### 9.7 遗留技术缺口与风险

| 缺口 | 说明 | 建议 |
|---|---|---|
| 数据整合/冲突消解层 | 行情、舆情、宏观、公告四类数据"新鲜度"和"可信度"不同，同时指向同一前提但结论矛盾时（如舆情转正但宏观转弱），需要统一整合层判定权重与冲突展示方式 | P0 期间需设计，不能让各数据管道直接怼进前提状态 |
| 多源节奏编排 | 行情近实时、舆情准实时、宏观月度/季度、公告事件驱动——四种节奏如何统一驱动"关注条件命中"和"首页候选生成" | 宏观侧已有日历驱动设计，需要设计统一编排层而非每接入新数据源临时加逻辑 |
| 合规与数据许可 | 雪球爬虫 ToS 风险（高）、Tushare 免费数据商用范围（需核实）、巨潮资讯网抓取合规性（相对低，法定披露平台） | 建议 MVP 阶段就过一遍法务视角逐一确认 |

---

## 10. AI、信任与合规

> 完整措辞见 [PRD v0.4.1 §9](../prd/v0.4.1-交互与状态收敛.md#9-ai信任与合规)；合规红线的法律依据见 [research/03-ai-investment-platforms.md §5](../research/03-ai-investment-platforms.md)。

### 10.1 产品强制要求（浓缩自 PRD §9）

| 类别 | 强制要求 |
|---|---|
| 上下文与权限 | 发送前显示带入对象、时间、来源、我的方法和用户材料；默认最小化；可移除 |
| 事实与推断 | 区分原始事实、确定性计算、模型推断、用户判断和未知项 |
| 数值计算 | 由可复现服务生成；显示单位/公式/输入/版本；与模型文本冲突时以计算结果为准 |
| 来源 | 重大结论可到原文定位；显示发生/发布/采集时间、口径、许可和访问状态 |
| 反方与缺口 | 关键前提必须检查反方和替代解释；未找到时说明覆盖范围，不宣称不存在 |
| 记忆 | 一次性回答、AI 草稿和未确认条件不写长期判断；用户可导出和删除私有数据 |
| 触发 | 关注条件只创建待复核；数据不足或计算异常只能进入等待数据 |
| 合规语言 | 不提供买卖、仓位、目标价、时点、自动交易和个性化资产配置建议 |

### 10.2 中美合规红线（为什么这些要求是强制而非建议）

> 详细法律依据与来源链接见 [research/03-ai-investment-platforms.md 第五节](../research/03-ai-investment-platforms.md#五合规与监管要点)、[research/00-overview.md 第二节](../research/00-overview.md#1-合规红线比技术选型更优先决定产品形态)。

**核心结论：中美两国监管口径高度一致——只要产品"对是否买卖某证券提供个性化的具体建议并收费"，就极可能被认定为需持牌的投资顾问/证券投资咨询业务。**

- **美国：** 落入《1940年投资顾问法》定义，需注册 RIA；SEC 2024 年已对"AI-washing"（夸大 AI 能力）开出罚单；2025 年 6 月撤回了专门的 AI 监管提案（PDA Rule），当前监管仍主要依赖既有框架 + 反欺诈执法。
- **中国：** 证监会自 2016 年起未再新增发放证券投资咨询牌照，且**"免责声明"不能豁免无牌照经营的刑事/行政责任**（合同自始无效）——这是一个常见但危险的认知误区。无牌照收费荐股可能构成非法经营罪。

**对产品设计的直接约束：** Alpha 必须在产品形态上（不只是文案免责声明）证明自己是"信息与研究辅助工具"而非"投资建议/投顾服务"——这正是 PRD §1.4 非目标清单和本章强制要求存在的根本原因，也是 §9 技术架构中"证据必须可追溯、数值必须来自确定性计算"这些工程约束的合规意义（不仅是用户体验问题）。任何新功能提案，第一道筛选标准应是"这是否让产品更像持牌投顾"。

---

## 11. 分阶段交付路线图

### 11.1 P0｜验证"判断变化—证据—用户确认"的黄金路径

**必须交付（产品，浓缩自 PRD §10）：**

- 一个公司或主题的公开对象资料；首次使用的快速核查；手工关注对象和最小研究组合；
- 首页判断变化 Hero；简版深度研究和我的研究；
- 4 个 P0 组件：关键指标趋势图、前提状态矩阵、判断版本差异、证据与来源抽屉；
- 一个可人工或测试数据触发的待复核流程；判断 v1 → v2、研究处置和历史快照；
- 来源、数据口径、反方和未知项。

**必须交付（技术，本 Spec 新增）：**

- Postgres 双时态 schema（`JudgmentVersion`/`PremiseVersion`）+ LangGraph checkpointer；
- 路由状态机（快速核查/深度研究/持续监控三分支）+ 三信号分类（对象歧义/来源权限/结论风险）；
- 自建字符偏移证据定位 + Tushare/巨潮资讯网/AKShare 数据接入；
- Langfuse 观测接入（生成时证据快照自动捕获）。

**明确不做：** 完整账户导入、实时收益、复杂组合图谱、通用任务库、八层个股资料、广泛探索、协作和交易、研报数据源、宏观日历前端化、Kafka/Flink 级实时流式基建。

**验收：** 5–10 名目标用户能从一个真实问题进入，在十分钟内完成一次有来源的判断复核，并准确复述什么证据改变或没有改变哪条前提。

### 11.2 P1｜扩展到个人对象、方法和持续提醒

多公司/主题关注清单和研究组合；持仓—驱动因子暴露图、预期—实际差异；我的组合/关注/方法、关注条件管理；多来源事件合并、提醒排序、等待数据和噪声关闭；异步委派深度研究（站内+邮件/推送通知）；"我的方法"模板库；判断变化邮件摘要与证据卡分享链接（分发轻量化）；评估授权可撤销的只读组合导入。

**验收：** 连续四周产生的待复核项中，用户能解释每项为何出现；无关/重复关闭率处于可接受阈值；用户至少完成两次判断版本更新或确认保持原判断。

### 11.3 P2｜扩展对象深度与研究复用

探索、Guide Me、自然语言条件编译；公司判断摘要/经营驾驶舱/事件与证据；主题因果链、比较表、保存探索和资料库；研究资产导出与重用；重新评估研报数据源接入；浏览器插件/侧边栏分发形态评估。

### 11.4 P3｜协作与治理

受控分享、权限、审计、数据许可状态、团队模板和质量监控。私人方法、判断和处置默认隔离；不扩展为代客研究或交易。B2B（独立财顾/研究型自媒体）方向作为远期第二增长曲线选项，不影响当前分期。

### 11.5 建议的技术实现顺序

1. **先搭审计与持久化底座**：Postgres 双时态 schema + LangGraph checkpointer 选型落地——这是其他三项能力的公共基础设施，返工成本最高，应第一个确定。
2. **并行推进路由骨架与证据引用层**：路由决定"走哪条路径"，证据引用层决定"路径终点怎么展示可信来源"，两者可并行开发，通过 `EvidenceAssessment` 接口约定对齐。
3. **接入 Langfuse 做观测**：在路由/证据引用开发过程中同步接入，避免后期为"补录生成时证据快照"重复开发。
4. **最后做候选管道与首页 Hero**：因为它依赖持续监控路由已产出真实的 `ReviewTrigger` 数据，过早做容易在没有真实候选数据时被迫用假数据验证，产出误导性的设计结论。

---

## 12. 指标与验收

> 完整措辞见 [PRD v0.4.1 §11](../prd/v0.4.1-交互与状态收敛.md#11-指标与验收)。

**北极星指标：** 每周完成至少一次"包含新增有效证据、完成来源核查并形成用户确认判断版本或明确保持原判断"的活跃用户数。"完成"要求同时满足：来源可定位、证据影响已标记、反方/缺口可见、用户提交研究处置。**消息数、图表查看数和 AI 调用量不计入北极星。**

| 阶段 | 正指标 | 质量护栏 |
|---|---|---|
| 首次价值 | 首次快速核查完成率、来源展开率、保存关注率 | 无数据回答率、首次设置放弃率 |
| 深度研究 | 简版计划开始率、证据固定率、反方查看率 | 计划表单退出率、长回答无操作率 |
| 判断复核 | 复核打开率、完成率、判断版本确认率 | 无关/重复关闭率、无新增信息率 |
| 信任 | 原文定位成功率、计算可复现率、纠错完成率 | 来源缺失率、数值错误率、口径冲突未提示率 |
| 持续价值 | 30/90 天回访率、二次复核率、判断版本回看率 | 提醒暂停率、关注条件批量关闭率 |

**体验验收清单**（P0 上线前逐项自检，完整清单见 PRD §11.3）：用户能区分三路由且普通问题不被强制送入计划表单；5 秒内说出首页最高优先级变化；重大结论两次点击内到原文或计算；前提证据状态与复核工作流状态不混用；不存在不能解释"为什么与我有关"的待复核项；页面不出现交易入口、收益诱导、目标价、仓位建议或无来源 AI 评分。

---

## 13. 待决策事项清单

> 汇总自 MVP 数据源方案的决策记录表、开源深度分析的命名差异、以及本文档整理过程中发现的空白。建议在下一次架构评审中逐项拍板。

| 事项 | 说明 | 影响范围 | 建议拍板时机 |
|---|---|---|---|
| `PremiseVersion` 是否需要独立于 `JudgmentVersion` 的版本历史 | §8.2 命名对齐已指出：开源 Schema 草案把前提做成判断版本内嵌快照，PRD 语义似乎暗示前提也有自己的版本演变 | 数据模型设计 | P0 架构评审 |
| 自建字符偏移 vs 商业 Citations API | 团队对"引用可信度"保证等级的取舍；MVP 已倾向自建，但需明确这是否为长期方案还是阶段性妥协 | 证据抽屉工程量、合规（境外 API 依赖） | P0 启动前 |
| Tushare 数据商用授权范围 | 免费/付费额度下的商用许可条款需核实，同时要核实"用户数×关注对象数×轮询频率"是否超出积分门槛 | 数据成本、P0 是否可行 | P0 启动前 |
| "报告"对象是否需要独立定义 | MVP 数据源方案指出：用户产出"报告"目前不是 PRD 独立对象，需明确是 `ResearchArtifact` 的渲染形态还是新对象 | PRD 下一轮迭代 | P1 规划前 |
| `EvidenceImpact` 是否扩展为 6 档情绪带 | TradingAgents 的 `Bullish/Mildly Bullish/Neutral/Mixed/Mildly Bearish/Bearish` 对冲突场景更精确，但需验证不会被误读为"AI 评分" | 组件设计、合规风险 | P1 评估 |
| 数据整合/冲突消解层设计 | 行情/舆情/宏观/公告四类数据新鲜度和可信度不同，矛盾时如何统一判定权重 | P0 核心可靠性 | P0 启动前必须设计（非事后补） |
| 多源节奏统一编排层 | 四种数据节奏（近实时/准实时/月度季度/事件驱动）如何统一驱动关注命中与首页候选生成 | P0 架构 | P0 启动前必须设计 |
| 雪球爬虫合规风险 | ToS 限制、反爬升级、账号/IP 封锁；需法务视角评估 | 数据源稳定性、合规 | P0 启动前 |
| 研报数据源重新评估时间点 | 建议在"判断—证据—复核"黄金路径验证后、且有预算支持数据商采购时重新评估 | P2+ 规划 | 黄金路径验证后 |
| 宏观日历前端化 | 首页"近期关键宏观事件"模块，MVP 阶段暂缓 | P1+ 产品化选项 | P1 规划 |

---

## 14. 文档谱系

```text
docs/
├── spec/Alpha-产品Spec-v0.1.md      ← 本文档（对内对齐主文档）
├── prd/v0.1.md → v0.4.1-交互与状态收敛.md   （产品需求权威来源，v0.4.1 为当前基线）
├── bp/v0.2.md → v0.4.md                    （商业与战略叙事）
├── ux-review/prototype-gap-v0.1.md         （原型体验走查，驱动了 PRD v0.4→v0.4.1 的修订）
└── research/
    ├── 00-11 号 + 12-opensource-deep-analysis-2026-08-06.md   （理论/竞品/开源/UI模式/技术调研）
    ├── _magnifi-official-feature-inventory.md
    ├── reports/   （竞品分析、标杆产品设计分析、P0技术方案调研、MVP数据源方案等可视化报告）
    └── screenshots/  （Magnifi 产品截图证据）
```

**版本更新原则：** 本 Spec 应随 PRD 大版本更新（如 v0.5）或技术架构方向发生实质变化时修订；不需要跟随每一份新增调研文档同步更新，避免维护负担超过其价值。下一版（v0.2）预计在 §13 待决策事项被逐项拍板后发布，届时应补充：架构评审结论、P0 详细工程排期、首个可运行原型对照本 Spec 的差距复核。
