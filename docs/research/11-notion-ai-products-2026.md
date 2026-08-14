# Notion AI 产品全景研究（截至 2026-08-06）

> 研究对象：Notion 公司及其正式品牌产品 Notion、Notion Calendar、Notion Mail 中的 AI 产品与功能。  
> 访问日期：2026-08-06。  
> 证据原则：优先使用 Notion 官方产品页、发布日志、帮助中心、官方博客、定价页与安全说明；不以媒体报道作为产品状态依据。  
> 时间口径：“首次公开”指能由 Notion 官方材料确认的首次公开发布/宣布日期，不等同于所有用户完成灰度的日期。  
> 状态口径：以当前帮助中心和定价页为准；历史发布稿中的 “unlimited”“coming soon”等表述不自动视作当前承诺。

## 执行摘要

1. **Notion 的 AI 已从写作插件演变为三层系统：交互式 Agent、后台 Custom Agents、跨应用知识/工具层。** 2022–2023 年的核心是页内写作与改写；2023 年 Q&A 加入工作区检索；2024–2025 年 AI Connectors、Enterprise Search、Research Mode 和 AI Meeting Notes 把检索与采集扩到外部应用；2025-09-18 的 Notion 3.0 又把 AI 重构为能连续执行多步工作的 **Notion Agent**；2026-02-24 的 **Custom Agents** 再把一次性对话升级为由事件或日程触发的后台自动化。[Notion AI alpha](https://www.notion.com/blog/introducing-notion-ai)；[Notion 3.0](https://www.notion.com/releases/2025-09-18)；[Notion 3.3](https://www.notion.com/releases/2026-02-24)
2. **“Notion Agent”和“Custom Agents”不是同一产品。** Notion Agent 是按当前用户身份、继承当前用户权限的个人按需助手；Custom Agent 是独立的共享资源和权限主体，按预设 instructions、triggers、tools/access 在后台运行。后者默认无工作区内容权限，但一旦被授予资源，使用该 Agent 的人可能通过 Agent 得到自己原本无权读取的底层信息，因此部署时必须把“谁能使用 Agent”视为数据授权的一部分。[Notion Agent](https://www.notion.com/help/notion-agent)；[Custom Agents](https://www.notion.com/help/custom-agents)；[Custom Agents permissions](https://www.notion.com/help/custom-agents-sharing-and-permissions)
3. **Notion 官方正式名称是 `Research Mode`，不是 `Deep Research`。** 它做多轮、最长可达约 10 分钟的深度检索和综合报告；Enterprise Search 则面向秒级答案与可追溯引用。两者可查 Notion、已连接应用和 Web，但工作流、耗时和输出形态不同。[Research Mode](https://www.notion.com/help/research-mode)；[Enterprise Search](https://www.notion.com/help/enterprise-search)
4. **当前核心 AI 商业化是“席位套餐 + 用量池 + credits”三层。** Business 当前公开月价为 **US$20/席位/月**，Enterprise 询价；Free/Plus 只有 limited trial。Business/Enterprise 包含 Notion Agent、Basic Autofill、Enterprise Search、Research Mode、AI Meeting Notes 等核心能力，但当前帮助中心已经使用 **usage allowance**（用量额度）而非绝对无限。Custom Agents、Custom Agent Autofill、托管的 Claude External Agents 等按 **Notion credits** 消耗，公开价为 **US$10/1,000 credits**。[Pricing](https://www.notion.com/pricing)；[Usage allowance](https://www.notion.com/help/manage-your-usage-allowance-for-notion-ai)；[Credits](https://www.notion.com/help/buy-and-track-notion-credits-for-custom-agents)
5. **Notion Mail 是当前最大的状态例外。** Notion Mail 于 2025-04-15 正式发布，但官方已宣布其 web/desktop/iOS inbox 将在 **2026-09-22** 停止服务。Mail 内的 AI auto-label、space-bar drafting 等随 inbox 退出；然而 Gmail AI Connector、仍命名为 Notion Mail AI Connector 的 Gmail 访问能力、以及 Agent 的 Gmail 搜索/草拟/发送/标签工具不会随之关闭。[Mail launch](https://www.notion.com/releases/2025-04-15)；[Mail shutdown](https://www.notion.com/help/notion-mail-inbox-is-going-away-what-to-do-next)；[Mail AI Connector](https://www.notion.com/help/notion-mail-ai-connector)
6. **Notion Calendar 没有一个独立正式产品叫“Notion Calendar AI”。** 现有 AI 能力分成三块：Notion Calendar AI Connector（beta，供 AI 检索个人日历）、Notion Agent 的日程读写/调度工具、以及 Calendar 与 AI Meeting Notes 的会前/会中/会后联动。[Calendar connector](https://www.notion.com/help/notion-calendar-ai-connector)；[Agent calendar tools](https://www.notion.com/releases/2026-07-16)；[AI Meeting Notes](https://www.notion.com/help/ai-meeting-notes)
7. **AI Connectors 是检索上下文层，不应与 MCP 工具连接混为一谈。** Slack、Google Drive、Jira、GitHub 等 AI Connectors 主要负责索引、检索和引用，并维持来源系统权限映射；MCP 可让 Agent 实时读写外部工具，通常具有动作能力和更宽风险面。[AI Connectors overview](https://www.notion.com/help/notion-ai-connectors)；[Notion MCP](https://www.notion.com/help/notion-mcp)
8. **旧写作助手没有消失，而是被吸收到 Agent 和页内入口。** 改写、总结、脑暴、翻译、AI blocks、Basic Autofill 仍在；差别是旧版主要变换当前页/选中文本，Agent 能调取工作区、连接器和 Web 上下文并创建、编辑页面、数据库和文件，Custom Agents 则进一步自动触发。[Notion AI FAQ](https://www.notion.com/help/notion-ai-faqs)；[Notion Agent](https://www.notion.com/help/notion-agent)

## 1. 状态总览

| 正式名称 | 首次官方公开 | 截至 2026-08-06 的状态 | 主要入口 | 商业化 |
|---|---:|---|---|---|
| Notion AI（最初为写作助手） | 2022-11-16 private alpha；2023-02-22 GA | 基础页内能力仍在，已纳入 Notion AI/Agent 套件 | 页内选中文字、`/AI Block`、页面 `••• → Translate`、Agent | Business/Enterprise；Free/Plus limited trial |
| Q&A | 2023-11-14 beta | 历史产品名；能力已被 Enterprise Search/Agent 吸收 | 当前主要从 Home/Agent 查询 | 核心 AI 套餐 |
| AI Autofill | 2023-05-31 | Basic Autofill 正式可用；Custom Agent Autofill 为 2026 扩展 | 数据库属性菜单 | Basic 随 Business/Enterprise；Custom Agent Autofill 用 credits |
| Notion AI Connectors | Slack 2024-06；Google Drive beta 2024-09；其后扩展 | 正式连接器框架；部分具体连接器仍 beta | `Settings → Notion AI` 或 `Settings → Connections` | 第三方组织级连接通常需 Business/Enterprise |
| Enterprise Search | 2025-05-13 | 活跃；官方定价页仍可能显示 beta 标记，部分连接器明确 beta | Home 搜索框/侧边栏 Search | Business/Enterprise |
| Research Mode | 2025-05-13 | 活跃；帮助页未标 Beta，pricing 邻近文本出现 Beta，无法仅凭页面线性抓取确定其归属 | Home 搜索框底部 `Research` | Business/Enterprise；受 usage allowance |
| AI Meeting Notes | 2025-05-13 | **Beta**；Meetings 侧栏仍在灰度 | `/meet`、Home upcoming event、Meetings、Notion Calendar 事件 | Business/Enterprise；10 小时/用户/日 |
| Notion Agent | 2025-09-18 | 活跃；web/desktop/mobile；另有 2026-07-08 iOS Agents app | Notion 右下角 Agent、Chat 侧栏、移动端 | Business/Enterprise；受 usage allowance |
| Custom Agents | 2026-02-24 | 活跃；发布时称 beta，当前主帮助页不再显示全局 beta 提示 | 侧栏 `Agents`；或 `Library → Agents` | Business/Enterprise + Notion credits |
| Custom Agent Autofill | 2026-04-14 | 已推出/曾灰度 | 数据库属性的 Autofill 设置 | Notion credits |
| External Agents（Claude、Cursor） | 2026-07-01 | **Beta** | `Agents → New Agent`；管理员先启用 | Claude 用 Notion credits；Cursor 由 Cursor 账户计费 |
| Notion Mail AI | 2025-04-15 | Mail inbox 将于 2026-09-22 下线；Gmail/Agent 连接能力保留 | Mail；或 Notion AI connectors/Agent | Mail app 退出；连接器按对应套餐 |
| Notion Calendar AI 能力 | 连接器后续加入；读写工具 2026-04/07 | Connector 为 **beta**；Agent 桌面日程工具活跃 | Calendar event、Agent、Settings connections | Connector 可由各套餐个人连接；组织 Google Calendar connector 另有要求 |
| 模型选择器 | 多模型入口 2025；明确多选 2026-01-20 | 活跃，型号持续滚动，不构成固定长期清单 | Agent `Auto`；Custom Agent `Settings → Model` | 部分高级模型受套餐、管理员和 allowance 限制 |

状态说明：

- 当前帮助页没有给 Research Mode 加顶部 Beta 提示；pricing 的线性文本在 Research Mode 邻近出现 `Beta`，但表格列归属无法从该文本稳定确认。因此本文只写“当前可用、Business/Enterprise”，不把 Research Mode 的 Beta/GA 状态作确定断言。AI Meeting Notes 的帮助页则明确写着 currently in beta。[Research Mode](https://www.notion.com/help/research-mode)；[Pricing](https://www.notion.com/pricing)；[AI Meeting Notes](https://www.notion.com/help/ai-meeting-notes)
- Custom Agents 的 2026-05 管理员公告回溯称其“launch in beta”，但当前 Custom Agents 主帮助页没有顶部 beta 警示。因此最稳妥描述是“已商用、仍快速迭代；不再以主帮助页统一标 beta”，而不是擅自宣称完全 GA。[Admin controls release](https://www.notion.com/releases/2026-05-05)；[Custom Agents help](https://www.notion.com/help/custom-agents)
- 2025-05 发布稿曾称 Business/Enterprise “include unlimited usage of Notion AI”；当前帮助文档已改为 usage allowance，达到额度后部分功能暂停，管理员可允许继续消耗 credits。采购应以当前文档而非历史发布稿为准。[2025-05-13 release](https://www.notion.com/releases/2025-05-13)；[Usage allowance](https://www.notion.com/help/manage-your-usage-allowance-for-notion-ai)

## 2. 产品地图

```text
输入与采集
├─ 页面/数据库/评论/版本历史/上传文件
├─ AI Meeting Notes（音频 → transcript → summary）
├─ Notion Mail / Gmail / Calendar
└─ AI Connectors（Slack、Drive、Jira、GitHub、Microsoft 365 等）
                 │
                 ▼
知识与检索层
├─ Enterprise Search：秒级答案 + citations
├─ Research Mode：多轮深度检索 + 可保存报告
├─ Basic Autofill：单行/单页内容变成结构化属性
└─ embeddings/vector search + 来源系统权限映射
                 │
                 ▼
执行层
├─ Notion Agent：当前用户、按需、多步、可创建/编辑
├─ Custom Agents：独立权限主体、触发/计划、后台运行
├─ Custom Agent Autofill：数据库行级自动化
└─ External Agents / MCP / Workers：外部代理与自定义工具
                 │
                 ▼
交付层
├─ 页面、数据库、图表、表单、文件
├─ Slack 消息、Gmail 草稿/发送、Calendar 事件
└─ Activity / Insights / audit log / credits dashboard
```

核心设计变化不是“又多了一个聊天框”，而是 Notion 把自身页面、数据库、权限和连接器变成 Agent 的 **memory、context、tools 和 durable output**。

## 3. 逐产品详解

### 3.1 Notion Agent

**正式名称与时间**

- 正式名称：**Notion Agent**；泛称 “your Agent”。
- 2025-09-18，Notion 3.0 宣布“从头重建 Notion AI 为 Agents”，称其可持续进行 20 分钟以上的多步动作，并以 Notion 页面和数据库作为记忆系统。[Notion 3.0](https://www.notion.com/releases/2025-09-18)
- 2026-01-20 扩到移动端并引入显式多模型选择；2026-05-07 加入 Plan Mode；2026-07-08 发布独立 Notion Agents iOS app。[Notion 3.2](https://www.notion.com/releases/2026-01-20)；[Plan Mode](https://www.notion.com/releases/2026-05-07)；[Agents iOS app](https://www.notion.com/releases/2026-07-08)

**用户问题**

- 用户知道目标，却不想手动搜索多个来源、搭数据库、编辑多页或整理文件。
- 一次性复杂任务会因意图不清而漂移；Plan Mode 先提问、给出计划，再执行大范围改写或批量数据库更新。
- 重复但仍需人工发起的工作可保存为 Skills。

**工作流与入口**

1. 从 Notion 右下角 Agent 头像或 Chat 区打开对话。
2. 默认读当前页；若选择了 blocks，则优先以选中内容为上下文。
3. 通过 `@`、`All sources`、附件、MCP servers 指定页面、人员、连接器、Web 或文件。
4. 选择 `Auto` 或具体模型。
5. Agent 可搜索后创建/编辑页面与数据库、生成交互表格、读写文件、计算、创建可下载 XLSX/PDF/文档/幻灯片；也可经连接器操作 Gmail 和 Calendar。[Notion Agent help](https://www.notion.com/help/notion-agent)

**当前主要能力**

- 读取 Notion 页面、数据库属性、评论、版本历史；查询连接器内容。
- 创建/编辑页面；创建/编辑数据库、视图、地图和表单；创建/编辑常规属性与关系。
- 上传并分析 PDF、CSV、XLSX、DOCX、PPTX、ZIP；在安全计算环境做简单代码/计算并生成文件。
- Gmail：搜索、草拟、发送、归档、删除、管理标签、退订；写动作会要求确认。
- Calendar：查看日程、找共同空档、给出排序后的候选时间、预定、重排、time block、创建/编辑 scheduling link。[Agent help](https://www.notion.com/help/notion-agent)；[2026-07-16 calendar tools](https://www.notion.com/releases/2026-07-16)
- Skills：把重复提示做成页面，可从文本选择菜单或在 Agent chat `@mention`；Business/Enterprise 可用。[Custom skills](https://www.notion.com/releases/2026-03-20)

**数据依赖与权限**

- Agent 与当前用户权限相同：用户不能看/改的内容，个人 Agent 也不能。
- 工作区搜索依赖 embeddings；连接器搜索依赖外部内容索引和账户映射；MCP 取决于所连接服务的认证和工具权限。
- 个性化 instructions 可引用特定页面、Slack channels 和文件；若 instructions page 可被他人编辑，Agent 行为会随之改变。
- Agent 明确不能：分享页面或改权限、改 workspace 设置、开始 AI Meeting Notes、创建数据库 automation/template/layout、创建/编辑评论；Calendar 非组织者事件不能编辑/取消，移动端不能调度/取消事件。[Notion Agent help](https://www.notion.com/help/notion-agent)

**套餐和旧助手差别**

- Business/Enterprise 包含，Free/Plus 为 limited trial；核心使用受 allowance。
- 旧 AI Writer 主要对当前/选中文本做生成、总结、润色；Agent 会查询多源上下文并执行多步、结构化、可写回任务。
- 与 Custom Agents 的关键差别：Notion Agent 是当前用户按需发起；Custom Agents 是独立配置和权限、可自动触发。

### 3.2 Custom Agents

**正式名称与时间**

- 正式名称：**Custom Agents**。
- 2026-02-24 在 Notion 3.3 公开，强调无需手动 prompt，由 trigger/schedule 24/7 运行。[Notion 3.3](https://www.notion.com/releases/2026-02-24)
- 2026-05-06 增加 Custom Agent Directory，入口为 `Library → Agents`；当前主入口也可表述为侧边栏 Agents 区。[Directory release](https://www.notion.com/releases/2026-05-06)；[Custom Agents help](https://www.notion.com/help/custom-agents)

**用户问题**

- 周报、反馈分流、内部 Q&A、工单创建、知识库维护等重复流程需要持续执行，而非每次找人发 prompt。
- 团队需要共享同一组 instructions、数据范围、模型、触发条件和审计记录。

**构建与运行**

1. 从 Agents 区新建，以 AI chat、模板或空白开始。
2. 配置 instructions、模型、Tools and access。
3. 配置一个或多个 trigger：日/周/月/年等 recurrence；Notion comment/database events；AI Meeting Note summarized；Slack message/reaction/@mention。
4. 用 Chat 测试，保存并发布；之后后台运行。
5. 在 Activity 查看触发、步骤、动作、错误；用 version history 恢复配置；Enterprise audit log 记录关键配置和访问变更。[Custom Agents help](https://www.notion.com/help/custom-agents)

**可连接数据和动作**

- Notion：明确授权的 pages/databases，或显式打开“Pages shared with everyone in Notion”。
- Web：每个 Agent 单独开/关。
- Slack：选定 public/private channels，读消息、回复、发消息、reaction；需先由管理员连接 Slack AI Connector。
- MCP/其他 connections：用于外部应用读写；2026-07-01 官方列出 Figma、GitHub、Zapier 以及新增 Mercury、Mixpanel、Miro、Box、ClickHouse 等现成连接。[Notion 3.6](https://www.notion.com/releases/2026-07-01)
- Calendar、Mail：可参与 daily brief、mail triage、日程和邮件后续；应注意 Mail inbox 即将退出。

**权限的关键特殊性**

- 新 Agent 默认没有全工作区访问，资源必须显式授予；链接写在 instructions 里并不会自动授权。
- Agent 是独立权限主体，不继承创建者或运行者权限。
- 共享 Agent 等于共享它能访问的数据能力：官方明确警告，Agent 用户可能检索到自己没有直接权限的底层资源，或借 Agent 的写权限修改资源。因此应以 least privilege 配置 Agent，并限制 `Can view and interact / Can edit / Full access`。[Custom Agents permissions](https://www.notion.com/help/custom-agents-sharing-and-permissions)
- Slack 还存在输出再披露风险：官方说明能访问 Agent 输出的人可能看到来自自己无权进入的 private Slack channel 的内容。

**模型与计费**

- 可选 Auto、Claude、GPT、Gemini、Grok 等；具体型号持续变化。模型越强、步骤越多、读取/工具调用越多，credits 越高。
- 2026-05-04 起按 Notion credits 使用；价格 **US$10/1,000 credits**，仅 Business/Enterprise 可买。
- 官方估算每 1,000 credits：Q&A Agent 约 90–333 次；task routing 65–190 次；status update 57–133 次；mail triage 100–250 次；daily brief 33–100 次。它们是示例，不是 SLA 或固定价。[Credits & pricing](https://www.notion.com/help/buy-and-track-notion-credits-for-custom-agents)
- credits 不足时 Agent 会暂停；管理员通过 credits dashboard 查看使用并控制预算。

### 3.3 Enterprise Search

**名称、时间和定位**

- 正式名称：**Enterprise Search**。
- 2025-05-13 作为 Notion 2.51 重点功能公开；前身能力链是 2023-11-14 的 Q&A、2024-06 的 Slack/外部搜索和 2024-09 的新 AI connectors。[Q&A release](https://www.notion.com/releases/2023-11-14)；[Notion 2.41](https://www.notion.com/releases/2024-06-18)；[Notion 2.51](https://www.notion.com/releases/2025-05-13)
- 用户问题：企业知识分散在 docs、chat、tickets、code 和 email 中，传统搜索只返回链接，不能综合成答案。

**工作流**

1. 打开 Home，在搜索窗口输入问题。
2. `All sources` 可限定 workspace、page/teamspace、某个 connector、Web。
3. 返回答案和 citations；点击回到来源。
4. 可在 `Auto` 中选择 GPT、Claude 或 Gemini；官方警告某些模型可能只能查 Web、不能查 workspace/connected apps。[Enterprise Search help](https://www.notion.com/help/enterprise-search)

**数据与权限**

- Notion 和连接器内容生成 embeddings，经 vector database 召回；官方列举 OpenAI zero-retention embedding API 和 Turbopuffer。
- 外部系统权限必须映射到 Notion 用户；搜索不应返回当前用户无权访问的来源。
- 新内容常需最多约 3 小时索引，连接器和数据量不同会变化。[Enterprise Search security](https://www.notion.com/help/enterprise-search-security-and-privacy-practices)；[AI Connectors overview](https://www.notion.com/help/notion-ai-connectors)

**套餐与边界**

- Business/Enterprise；Free/Plus limited trial。
- 适合“快速找答案、摘要和证据”，不适合复杂计算或长时间多轮研究。
- Enterprise Search 是产品名，不表示只有 Enterprise 套餐能用。

### 3.4 Research Mode（不是 Deep Research）

**名称与状态**

- 官方正式名称：**Research Mode**；没有发现 Notion 把该产品正式命名为 “Deep Research”。
- 2025-05-13 首次公开，目前帮助页确认 Business/Enterprise 可用且未显示顶部 Beta 提示。Pricing 的线性抓取文本在该功能邻近出现 `Beta`，但无法可靠确认该标记属于 Research Mode 本身还是相邻表格项；因此不对其作确定的 Beta 或 GA 判定。[Notion 2.51](https://www.notion.com/releases/2025-05-13)；[Research Mode](https://www.notion.com/help/research-mode)；[Pricing](https://www.notion.com/pricing)

**用户问题与工作流**

- 解决开放式、需要多来源、多步查证和完整成文的问题，而不是单个事实检索。
- 从 Home 搜索框底部选 `Research`，输入问题；从 `All sources` 选择 Notion pages/databases/uploaded PDFs、Slack、Google Drive、Teams、Jira、Zendesk、Asana、GitHub 与 Web。
- 系统展示正在使用的来源，完成后可继续追问、Copy 或 `Save as page`。
- 复杂问题最长可约 10 分钟；可在当前查询中关闭 Web，也可由 workspace owner 在 `Settings → Notion AI → AI Web Search` 全局关闭。[Research Mode help](https://www.notion.com/help/research-mode)

**与 Enterprise Search、Agent 的区别**

- Enterprise Search：快问快答和引用。
- Research Mode：多轮探索、综合和成篇报告。
- Notion Agent：不仅研究，还能创建/编辑结构和执行动作；当前 Agent 本身也能完成研究型任务，因此产品能力有重叠，但入口和承诺不同。

### 3.5 AI Meeting Notes

**名称、时间、状态**

- 正式名称：**AI Meeting Notes**。
- 2025-05-13 公开；截至 2026-08-06 仍为 **Beta**。[Release](https://www.notion.com/releases/2025-05-13)；[Help](https://www.notion.com/help/ai-meeting-notes)
- 后续：2025-11-17 增加 Meetings 侧栏和 transcript citations；2026-03-18 加 custom summary instructions；2026-07-01 加 speaker labels 和上传外部音频；2026-07-31 可触发 Custom Agents。[Notion 3.1](https://www.notion.com/releases/2025-11-17)；[Custom instructions](https://www.notion.com/releases/2026-03-18)；[Notion 3.6](https://www.notion.com/releases/2026-07-01)；[Meeting trigger](https://www.notion.com/releases/2026-07-31)

**用户问题与入口**

- 不想分心做逐字记录，希望得到 transcript、摘要、关键点、action items 和可回溯引用。
- 入口：desktop page 输入 `/meet`；Home 的 Upcoming events；Meetings 侧栏；Notion Calendar event 的 Add/Open/Join and transcribe/View summary。
- desktop 可同时捕获系统音频与麦克风；browser/mobile 主要只听麦克风，因此视频会议使用耳机时可能漏掉对方。
- 可上传 AAC/M4A/MP3/WAV；MOV/MP4/Loom 暂不支持。

**数据依赖、限制和隐私**

- 至少约 1 分钟/300 个转写字符才生成摘要；每天上限 **10 小时/用户**；不支持离线。
- speaker labels 当前仅英文，且共享麦克风/多人现场/浏览器/移动端可靠性有限。
- 用户必须通知参与者并取得适用法律要求的同意；Notion 建议始终取得所有参与者同意。workspace owner 可强制自动播放 consent message。
- meeting note 默认私有；可选择自动分享给同 workspace 的日历参与者。最终 transcript/notes/summary 继承所在页面权限。
- 实时处理时 subprocessor 不存音频；失败重试时上传音频可由 Notion 保留最多 3 天。移动端成功后服务端音频立即删；本地临时副本按文档期限删除。Enterprise 可设 transcript 自动删除，但 legal hold 页面不删。[AI Meeting Notes help](https://www.notion.com/help/ai-meeting-notes)

**套餐**

- Business/Enterprise；符合条件、含 AI 的移动订阅也可用；Free/Plus 可有限试用。其 10 小时日限独立于一般 AI usage allowance。

### 3.6 Notion Mail AI 与 Gmail Agent 工具

**历史正式能力**

- Notion Mail 于 2025-04-15 正式发布。AI 能力包括：
  - 用自然语言定义哪些邮件重要并 `auto label`；
  - 在 compose 中按空格调用 AI，使用 Notion docs 作为上下文草拟、跟进或润色；
  - `/schedule` 联动 Notion Calendar。[Notion Mail release](https://www.notion.com/releases/2025-04-15)

**当前状态**

- 官方已宣布 Notion Mail inbox 的 web、desktop、iOS app 于 **2026-09-22** 全面关闭。
- Gmail 中的邮件历史不受影响；Notion Mail-only 的 drafts、scheduled emails、snippets、auto-label instructions 若未导出将删除；已同步到 Notion 的 email databases/views 留存，但不再同步新邮件。[Shutdown guide](https://www.notion.com/help/notion-mail-inbox-is-going-away-what-to-do-next)

**保留的 AI 能力**

- Gmail AI Connector：搜索 Gmail、为 Notion AI 提供邮件上下文；Business/Enterprise，且组织级安装需 paid Google Workspace。
- Notion Mail AI Connector（beta）：个人用户在任何 Notion 套餐上均可连接，但需先建 Notion Mail account；它实际让 Notion AI 搜索该用户 Gmail inbox。官方明确该 connector 不随 Mail app 消失。[Mail connector](https://www.notion.com/help/notion-mail-ai-connector)
- Notion Agent Gmail tools：搜索、draft/send、archive/trash、labels、unsubscribe；发送等写动作确认后执行，且不依赖 Notion Mail app。[Notion Agent help](https://www.notion.com/help/notion-agent)
- 如果组织启用 Gmail AI Connector，个人 Notion Mail connector 会被替换；两者不可同时作为同一 workspace 的邮件来源。

**产品判断**

- “Notion Mail AI”不能作为一个稳定长期平台能力整体采购；应拆成即将退出的 Mail client UI 和继续存在的 Gmail connector/Agent tools。

### 3.7 Notion Calendar 的 AI 能力

**品牌基线**

- Notion Calendar 于 2024-01-17 正式发布，原始价值是多日历、Notion database/date 同屏、事件关联 docs 和 scheduling；不是以 AI 为主产品定位。[Notion Calendar release](https://www.notion.com/releases/2024-01-17)

**当前三组 AI 功能**

1. **Notion Calendar AI Connector（beta）**  
   任何 Notion 套餐的个人用户均可连接 Notion Calendar account；Notion/Calendar 主邮箱必须匹配，只访问 primary email 对应日历。AI 可搜索和回答 calendar events；用户只能搜自己的 calendar。断开后搜索立即不可用，关联数据在 24 小时内删除。[Calendar connector help](https://www.notion.com/help/notion-calendar-ai-connector)
2. **Notion Agent 日程工具**  
   2026-04-15 已能显示共同空档、排序候选时间并预定；2026-07-16 增加查看/移动事件、邀请、创建 scheduling links 等 chat 工具。桌面可用，移动端调度/取消尚不可用。[Schedule meetings release](https://www.notion.com/releases/2026-04-15)；[Calendar tools release](https://www.notion.com/releases/2026-07-16)
3. **Calendar × AI Meeting Notes**  
   从事件一键创建/打开 meeting note、Join and transcribe、会后 View summary；可指定默认 meeting notes database。

**易误点**

- Notion Calendar AI Connector 与组织级 Google Calendar AI Connector 不是同一个安装模式。后者需 paid Google Workspace，通常由组织管理员设置；个人 Notion Calendar connector 可在各套餐连接。
- Calendar connector 提供上下文；Agent calendar tools 提供动作；Meeting Notes 负责采集和总结。

### 3.8 Notion AI Connectors

**定义、入口与商业化**

- AI Connectors 将第三方应用内容纳入 Notion AI 的搜索、Research Mode 和 Agent 上下文，并对答案提供来源引用。
- 组织级第三方 connectors 一般需 Business/Enterprise；设置者通常同时需要 Notion workspace owner 和来源应用 admin。
- 管理入口：`Settings → Notion AI` / `Settings → Connections`；搜索入口包括侧栏 Notion AI、Search/Home。[Overview](https://www.notion.com/help/notion-ai-connectors)

**当前官方目录列出的连接器**

- GitHub、Google Drive、Linear、Jira、Microsoft Teams、SharePoint & OneDrive、Slack、Notion Calendar、Notion Mail、Salesforce、Google Calendar、Gmail、Box、Asana、Microsoft Outlook。[Connector category](https://www.notion.com/help/category/notion-ai-connectors/all)
- 状态并不一致：Jira、Notion Calendar、Notion Mail、Salesforce 的帮助页明确标 beta；当前定价页另列 Jira、Box、OneDrive、Salesforce、Asana 为 beta。采购时应逐 connector 核查，而不是把目录存在等同于 GA。

**通用数据/权限规律**

- Notion 以账号映射维持外部权限；用户不能用 AI 得到来源系统中本来无权访问的数据。
- 新内容通常最多约 3 小时才进入索引；大数据量可能更久。
- Connectors 擅长 find/summarize，不保证复杂计算或数据分析。
- 断开后内容从搜索中立即不可用，具体删除期限看各 connector 文档。

#### Slack

- 需 Slack admin + Notion owner；用户级映射后才可搜索。
- 支持 public/private 内容时仍按用户权限；权限变化以 webhooks/事件持续更新，用户 deactivate 约 30 分钟内反映。
- 不索引 Slack Canvases、Lists；不含 Slack Connect 外部 channels/messages；新消息最多约 3 小时索引。[Slack connector](https://www.notion.com/help/notion-ai-connectors-for-slack)
- Custom Agent 若要监听 private channel，还需个人授权和明确选择 channel。

#### Google Drive

- 索引 My Drive 与符合配置的 Shared drives；支持 Google Docs/Sheets/Slides，并在 2025-07 扩到 DOCX、PPTX、XLSX、CSV、PDF。
- 永远尊重 Drive file/shared-drive permissions；只有在 Google Drive 中已有权限的人才能由 Notion AI 得到文件。[Drive connector](https://www.notion.com/help/notion-ai-connectors-for-google-drive)；[Notion 2.52](https://www.notion.com/releases/2025-07-10)

#### Jira

- **Beta**；仅 Jira Cloud，覆盖 Jira Software、Service Management、Product Discovery、Work Management。
- 可搜 issues；不支持 Jira Server/Data Center、dashboards、filters、boards。
- 初始连接可需最多 36 小时；权限约每小时同步；用户必须同时是 Jira 和 Notion member。[Jira connector](https://www.notion.com/help/jira-ai-connector)

#### GitHub

- 组织连接需 GitHub organization owner + Notion workspace owner；private repos 还要各成员分别认证。
- 可索引 code、PRs、Issues、Files、READMEs；PR 信息可检索过去一年。
- 只返回用户在 GitHub 中本就有权访问的 repo 内容。[GitHub connector](https://www.notion.com/help/notion-ai-connector-for-github)

### 3.9 AI Autofill 与数据库 AI

**时间和产品分层**

- 2023-05-31 首次发布 AI Autofill；2023-09 增加数据库属性翻译；2026-04-14 扩展为 Custom Agent Autofill。[AI Autofill launch](https://www.notion.com/releases/2023-05-31)；[Database translation](https://www.notion.com/releases/2023-09-22)；[Custom Agent Autofill](https://www.notion.com/releases/2026-04-14)

**Basic Autofill**

- 面向单个 database row/page 内容的 summary、tagging、translation、key info/action items、custom simple fill。
- 不查 Web，也不跨整个 workspace 找相关页面。
- 适合内容已经在 row page 内、答案确定且结构简单的场景。
- Business/Enterprise 包含。[Autofill help](https://www.notion.com/help/autofill)

**Custom Agent Autofill**

- 可写多步 instructions，启用 workspace search/Web search，并提供 sources。
- 可在 page create、page edits、schedule 等条件触发，用于持续 enrichment、extract、categorize。
- 使用 Custom Agent 能力，因此消耗 Notion credits。

**更广义的数据库 AI**

- Notion Agent 可从自然语言创建 database、views、properties 和 relations，编辑 maps/forms，写或评估 formula。
- Research Mode 可 `@mention` database，跨 properties 和 row pages 做复杂问答。
- 当前 Agent 仍不能创建 database automations、templates、page layouts，或创建高级 properties（formula、rollup、button）；“能写公式”和“能新建 formula property”应分开理解。[Agent help](https://www.notion.com/help/notion-agent)；[Research database release](https://www.notion.com/releases/2025-07-10)

### 3.10 翻译、写作、Q&A 与 AI Blocks

**历史**

- 2022-11-16 private alpha 定位明确是 writing assistant：write、brainstorm、edit、summarize。
- 2023-02-22 GA；当时可给任意套餐另购 US$10/成员/月，属于历史价格，不是当前价格。
- 2023-11-14 Q&A beta 首次把“在整个 workspace 找答案”产品化。[Alpha](https://www.notion.com/blog/introducing-notion-ai)；[GA](https://www.notion.com/blog/notion-ai-is-here-for-everyone)；[Q&A](https://www.notion.com/releases/2023-11-14)

**当前入口**

- 选中文字后 Ask AI：改写、缩短、扩写、语气、拼写语法、总结等。
- 页面 `••• → Translate` 或 Agent 的 `Translate this page`。
- `/AI Block`：保存一个可重复运行的 prompt；可指定 Notion/connected app context 和 additional search sources。
- database Basic/Custom Agent Autofill 做规模化翻译和摘要。
- Agent chat 将旧 Writer/Q&A 能力统一进可行动的对话。[Notion AI FAQ](https://www.notion.com/help/notion-ai-faqs)

**与旧写作助手的本质区别**

| 维度 | 旧 Writer/页内 AI | Enterprise Search/Research | Notion Agent | Custom Agents |
|---|---|---|---|---|
| 主要输入 | 当前页/选中文本/短 prompt | 工作区、连接器、Web | 多源上下文、文件、当前页、tools | 显式授权资源、事件 payload |
| 主要输出 | 文本变换 | 答案/引用/报告 | 页面、数据库、文件和外部动作 | 持续后台动作与消息 |
| 启动方式 | 人工页内调用 | 人工查询 | 人工对话 | trigger/schedule/事件 |
| 权限主体 | 当前用户 | 当前用户 | 当前用户 | Agent 自身 |
| 计费 | 核心 AI allowance | 核心 AI allowance | 核心 AI allowance | credits |

### 3.11 模型选择

**当前事实**

- 2026-01-20 官方明确推出模型选择体验，当时列 GPT-5.2、Claude Opus 4.5、Gemini 3 和 Auto；型号此后持续更新，如 2026-03-06 加 GPT-5.4，2026-07-01 发布稿列 Opus 4.8、Grok 4.3、GLM 5.2。[Notion 3.2](https://www.notion.com/releases/2026-01-20)；[GPT-5.4](https://www.notion.com/releases/2026-03-06)；[Notion 3.6](https://www.notion.com/releases/2026-07-01)
- 当前帮助页采用更耐久的系列描述：Claude Fable 5、Claude Sonnet 5、最新 GPT、Gemini、Grok；Auto 是推荐默认。
- Agent chat、Enterprise Search、Custom Agent settings 都有模型选择，但具体模型不保证都有 workspace/connector retrieval；某些模型可能只查 Web。
- 部分高级模型只限 Business/Enterprise，并需要管理员启用；达到 allowance 后部分模型可能临时不可用。
- Custom Agent 的模型会影响 credits：更强模型通常更贵。

**特殊数据处理**

- 当前 Custom Agents 帮助页明确称 Claude Fable 5 可能由 Anthropic 暂存 prompts/responses 以做安全与运行维护，因此管理员必须显式启用；这不同于其他默认模型路径。[Custom Agents help](https://www.notion.com/help/custom-agents)
- 型号名变化非常快，采购和治理应基于“可批准模型类别、ZDR/retention 条件和成本等级”，而不是在制度中写死某个版本。

### 3.12 External Agents、Notion MCP 与 Workers（相邻但不可混淆）

- **External Agents**：2026-07-01 Notion 3.6 宣布 Claude、Cursor 首批进入 Notion。Claude agents in Notion 为 beta、Business/Enterprise、按 Notion credits，由 Anthropic 基础设施执行；Cursor agents in Notion 为 beta、Business/Enterprise，目前 Notion 侧不额外收费，但需个人 Cursor API key，使用由 Cursor 账户计费并适用 Cursor 数据政策。[Notion 3.6](https://www.notion.com/releases/2026-07-01)；[Claude agents](https://www.notion.com/help/use-claude-agents-in-notion)；[Cursor agents](https://www.notion.com/help/connect-cursor-to-notion)
- **Notion MCP**：让外部 AI app 以当前用户完整 Notion 权限实时读写；Enterprise admins 可只批准特定 MCP clients。它不是 AI Connector 的离线索引，也不是 Custom Agent 的独立 least-privilege 主体。[Notion MCP](https://www.notion.com/help/notion-mcp)
- **Workers**：Notion 托管的自定义代码运行时，用于同步数据、构建 agent tools 和接收 webhooks；属于开发者平台，不是本报告重点的终端 AI 产品。当前 pricing 标 beta，并列未来开始消耗 credits 的日期；此日期在不同官方页面曾发生调整，见“不确定项”。[Notion 3.5](https://www.notion.com/releases/2026-05-13)；[Pricing](https://www.notion.com/pricing)

## 4. 时间线

- **2022-11-16**：Notion AI writing assistant private alpha，waitlist。[官方博客](https://www.notion.com/blog/introducing-notion-ai)
- **2023-02-22**：Notion AI 面向所有用户 GA；20 次试用，历史 add-on 价 US$10/成员/月。[官方博客](https://www.notion.com/blog/notion-ai-is-here-for-everyone)
- **2023-05-31**：AI Autofill 首次发布。[Release](https://www.notion.com/releases/2023-05-31)
- **2023-09-22**：数据库属性 AI 翻译。[Release](https://www.notion.com/releases/2023-09-22)
- **2023-11-14**：Q&A beta。[Release](https://www.notion.com/releases/2023-11-14)
- **2024-01-17**：Notion Calendar 正式发布。[Release](https://www.notion.com/releases/2024-01-17)
- **2024-06-18**：Slack/外部知识搜索与 GPT-4 入口成为新版 Notion AI 的重要部分。[Release](https://www.notion.com/releases/2024-06-18)
- **2024-09-25**：Google Docs/Sheets/Slides AI Connector beta；GitHub/Jira 预告。[Release](https://www.notion.com/releases/2024-09-25)
- **2025-03-26**：Jira AI Connector beta。[Release](https://www.notion.com/releases/2025-03-26)
- **2025-04-15**：Notion Mail 正式发布，auto-label、AI compose。[Release](https://www.notion.com/releases/2025-04-15)
- **2025-05-13**：Enterprise Search、Research Mode、AI Meeting Notes 同日公开；Business/Enterprise AI 套餐重构。[Release](https://www.notion.com/releases/2025-05-13)
- **2025-07-10**：Research Mode 深入 database rows/properties；Gmail search；Drive 更多文件类型。[Release](https://www.notion.com/releases/2025-07-10)
- **2025-09-18**：Notion 3.0，Notion Agent。[Release](https://www.notion.com/releases/2025-09-18)
- **2025-11-17**：Agent 读 comments/version history/Calendar/private Slack/CSV；Meeting Notes 增强。[Release](https://www.notion.com/releases/2025-11-17)
- **2026-01-20**：移动 Agent、多模型显式选择。[Release](https://www.notion.com/releases/2026-01-20)
- **2026-02-24**：Custom Agents；宣布 2026-05-04 起 credits 计费。[Release](https://www.notion.com/releases/2026-02-24)
- **2026-03-18/20**：Meeting custom instructions；Custom Skills。[Meeting release](https://www.notion.com/releases/2026-03-18)；[Skills release](https://www.notion.com/releases/2026-03-20)
- **2026-04-14**：Custom Agent Autofill、更多 connectors、Agent Skills/跨 app 能力扩展。[Release](https://www.notion.com/releases/2026-04-14)
- **2026-04-15/17**：Agent calendar scheduling；Mail & Calendar 统一连接设置。[Calendar](https://www.notion.com/releases/2026-04-15)；[Settings](https://www.notion.com/releases/2026-04-17)
- **2026-05-07**：Plan Mode。[Release](https://www.notion.com/releases/2026-05-07)
- **2026-07-01**：External Agents、更多 Custom Agent MCP connections、Meeting speaker labels/音频上传。[Release](https://www.notion.com/releases/2026-07-01)
- **2026-07-08**：Notion Agents iOS app。[Release](https://www.notion.com/releases/2026-07-08)
- **2026-07-16**：Agent calendar read/write tools扩展。[Release](https://www.notion.com/releases/2026-07-16)
- **2026-07-31**：AI Meeting Note summarized 可触发 Custom Agent。[Release](https://www.notion.com/releases/2026-07-31)
- **2026-09-22（已公告未来日期）**：Notion Mail inbox 停止服务；Gmail AI/Agent 能力保留。[官方迁移说明](https://www.notion.com/help/notion-mail-inbox-is-going-away-what-to-do-next)

## 5. 权限、隐私与数据治理

### 5.1 通用 Notion AI

- Notion 和 AI subprocessors 默认不使用 Customer Data 训练模型；Notion 与 subprocessors 有合同禁止训练。
- Enterprise 默认 LLM provider **zero data retention**；非 Enterprise 默认最多保留 30 天。需要 data-retaining LLM 的可选能力必须由管理员显式开启；External Agents 有独立政策。
- workspace page embeddings 使用 OpenAI zero-retention API 生成，存于受审查的 vector database；删除 page/workspace 后 embeddings 最迟 60 天内删除。
- 传输使用 TLS 1.2+；Notion AI 在 SOC 2 Type 2、ISO 27001 范围内，并可支持 HIPAA 的 ZDR 路径。[AI security](https://www.notion.com/help/notion-ai-security-practices)

### 5.2 三种权限模型

1. **当前用户模型**：Notion Agent、Enterprise Search、Research Mode、AI Connectors；原则上只访问当前用户可访问内容。
2. **独立 Agent 模型**：Custom/External Agent；只访问显式授权资源，但 Agent 使用者可能借其权限得到原本无直接权的数据。
3. **MCP 委托模型**：外部 AI app 通常以当前用户完整 Notion 权限行动；风险面取决于 MCP client 和外部服务政策。

这三者不应共享同一条“AI 尊重权限，所以安全”的笼统结论。

### 5.3 管理员控制

- 开关 Notion AI Web search；可要求每次外部 Web 请求确认。
- 控制 AI Meeting Notes workspace availability、consent message、local audio、transcript deletion。
- Enterprise 控制谁能建 Agent、查看所有 agents、停 triggers、override permissions；audit log 查看变更/动作。
- Enterprise 可限制 Notion MCP 只允许 approved AI apps。
- Business/Enterprise admin 可决定用户达到 allowance 后是否继续消耗 credits。

## 6. 套餐与商业化

| 项目 | 当前公开规则 |
|---|---|
| Free | US$0；Notion Agent/Meeting Notes/Research 等 limited trial |
| Plus | US$10/席位/月；AI 仍主要 limited trial |
| Business | US$20/席位/月；包含核心 Notion AI；Custom Agents 等另用 credits |
| Enterprise | 询价；含 Business AI，外加 LLM ZDR、审计与高级治理 |
| Notion credits | US$10/1,000 credits |
| Custom Agents | Business/Enterprise；每次运行按模型、步骤、读取量、工具调用消耗 |
| Custom Agent Autofill | 使用 Notion credits |
| AI Meeting Notes | Business/Enterprise；10 小时/用户/日，不走一般 allowance |
| Claude External Agent | Business/Enterprise；Notion credits |
| Cursor External Agent | Business/Enterprise beta；Cursor 账户/个人 API key 计费，不用 Notion credits |

来源：[Pricing](https://www.notion.com/pricing)；[Credits](https://www.notion.com/help/buy-and-track-notion-credits-for-custom-agents)；[Usage allowance](https://www.notion.com/help/manage-your-usage-allowance-for-notion-ai)。

采购注意：

- “Business includes AI”不等于所有自动化无限运行。
- “Free to try”可能表示 limited trial 或试用 credits，不等于长期免费。
- credits 是消耗单位，不是固定“每次运行 X credits”；需要用实际 agent Activity/credits dashboard 估算。
- 历史 US$10/成员/月 AI add-on 已不是当前主定价结构。

## 7. 易混淆项

1. **Notion Agent vs Custom Agents**：前者当前用户、按需；后者独立权限、触发式后台。
2. **Custom Agents vs External Agents**：前者由 Notion 的 agent runtime/模型执行；后者把 Claude、Cursor 等 provider agent 带入 Notion，运行与计费政策不同。
3. **AI Connectors vs MCP**：前者索引/搜索/引用；后者实时工具调用和读写。
4. **Enterprise Search vs Enterprise plan**：Business 也可用 Enterprise Search。
5. **Research Mode vs Deep Research**：官方名只有 Research Mode。
6. **Research Mode vs Agent research**：前者是专门的深度报告模式；Agent 也会搜索和写报告，但还能执行。
7. **Basic Autofill vs Custom Agent Autofill**：前者单 row/page、核心套餐；后者跨 workspace/Web、多步、credits。
8. **Notion Mail AI vs Gmail AI Connector/Agent mail tools**：Mail app 将下线；Gmail 连接和 Agent 动作继续。
9. **Notion Calendar AI Connector vs Google Calendar AI Connector**：个人连接与组织 Google Workspace 连接要求不同。
10. **Notion Agent model picker vs External Agents**：选择 Claude/GPT/Gemini 模型不等于创建一个 Claude/Cursor External Agent。
11. **Q&A vs Enterprise Search**：Q&A 是历史产品名/能力前身，当前新资料主要使用 Enterprise Search 和 Agent。
12. **“unlimited AI” vs current allowance**：历史发布文案已被当前 usage allowance 机制修正。

## 8. 战略判断

### 8.1 已核实事实

- Notion 先后把页面、数据库、会议、邮件、日历和外部应用接入同一 AI 入口。
- Notion Agent 可在这些上下文上创建和编辑工作成果；Custom Agents 可由事件/计划持续运行。
- Notion 已把 credits 同时用于 Custom Agents、Custom Agent Autofill、部分 External Agents 和 Workers。
- Notion Mail client 退出，但邮件数据连接和 Agent mail tools 保留。
- External Agents、MCP、Workers 让第三方 agent 与自定义代码进入 Notion。

### 8.2 分析与推断

1. **Notion 的战略重心已从“AI 帮你写”转为“Notion 是人和 agents 共用的工作状态层”。** 页面/数据库承担 durable memory 和 output，Connectors 提供企业 context，Agent 提供 execution。
2. **Enterprise Search 不是终局，而是 Agent 的检索基础设施。** 它仍作为独立快速问答入口存在，但连接器、引用、权限映射的更大价值是给 Agent 的动作提供可信上下文。
3. **credits 是 Notion 把不确定推理成本产品化的机制。** 席位费覆盖高频交互，credits 覆盖持续后台工作和托管计算，降低“无限 Agent”对毛利的冲击。
4. **Notion Mail 的退出说明 Notion 更看重“控制工作流”而非坚持拥有每个终端 client。** 保留 Gmail connector 和 Agent mail tools，意味着其战略从替代 inbox 转向跨系统执行。
5. **最大治理风险从“AI 会不会看到我的数据”转为“Agent 被授予的数据会不会通过共享输出再披露”。** Custom Agent 是独立权限主体，因此传统按用户 ACL 的审计方式不够，必须审 Agent access、audience、triggers 和输出 channel。
6. **模型选择是可替换计算层，不是产品护城河。** Notion 明确强调模型更换时 memory 留在 Notion；其差异化更可能来自 workspace context、permissions、workflow primitives 和 agent distribution。

## 9. 仍不确定或需持续复核

1. **Custom Agents 的 GA 标签**：2026-05 公告仍称之前“launched in beta”，当前主帮助页已无统一 beta 顶部提示，但官方没有找到单独“GA”公告。本文因此不标“正式 GA”，只标“已商用且活跃”。
2. **Enterprise Search 的总产品 beta 状态**：当前帮助页不显示 beta 警示；定价页抓取位置可见 beta 字样，但可能与表格列布局或具体 connector 相关。可确认的是部分 connector 明确 beta。
3. **精确年度折扣价格**：当前可访问定价页明确显示按月 US$10 Plus、US$20 Business；未在本次材料中稳定取得年度结算最终价格，因此不推算。
4. **模型清单**：官方帮助页与 releases 中型号更新非常快，且 “Claude Fable 5/Opus 4.8/Grok 4.3/GLM 5.2”等名称可能因地区、allowance、管理员控制而不同；本文只把 2026-08-06 页面上可见清单当快照。
5. **Workers 开始消耗 credits 的日期**：2026-05-13 release 曾写 2026-08-11，当前 pricing 页面显示 2026-10-15。应以 Workspace 实际 credits dashboard/最新 pricing 为准，不能把早期发布日期当现行承诺。
6. **Notion Mail shutdown 后个人 Notion Mail AI Connector 的开户路径**：官方称 connector 不消失，但当前 setup 又要求先有 Notion Mail account。2026-09-22 后新用户如何创建/命名该连接尚需后续官方说明。
7. **Research Mode 与 Agent 内部复用关系**：官方描述能力重叠，但没有公开两者是否共用完全相同的 planning/retrieval orchestration。
8. **各 connector 的区域、Google/Microsoft 租户类型和完整索引字段**：组织配置差异很大，应在实际采购租户中做 proof-of-concept。

## 10. 结论

截至 2026-08-06，Notion AI 已经不是一个独立写作 add-on，而是一套贯穿 **采集—检索—推理—执行—自动化—治理** 的工作平台：

- **Notion Agent** 是个人、按需、多步执行入口；
- **Custom Agents** 是团队共享、触发式后台工作流；
- **Enterprise Search + Research Mode** 是快查与深研两种知识工作模式；
- **AI Meeting Notes** 把口头信息变成可检索、可触发的工作资产；
- **AI Connectors** 把 Slack/Drive/Jira/GitHub/邮件/日历纳入上下文；
- **AI Autofill** 把非结构化内容持续写回数据库；
- **External Agents/MCP/Workers** 把 Notion 推向开放的 agent coordination/runtime 平台。

评估 Notion AI 时，不应只看模型或 demo，而应同时评估四件事：**数据覆盖率、动作权限、自动化单位成本、Agent 输出再披露风险**。Notion 的优势是上下文与结构结合得深；其主要风险也来自同一处——Agent 一旦拥有跨系统权限，就成为新的数据访问主体和自动化操作者。

## 11. 官方来源清单

以下链接均于 **2026-08-06** 访问或通过官方搜索结果核实。

### 产品、定价与总览

- [Meet your AI team / Notion AI](https://www.notion.com/product/ai)
- [Notion Pricing](https://www.notion.com/pricing)
- [What is Notion AI? FAQs](https://www.notion.com/help/notion-ai-faqs)
- [Notion AI security & privacy practices](https://www.notion.com/help/notion-ai-security-practices)
- [Manage your usage allowance for Notion AI](https://www.notion.com/help/manage-your-usage-allowance-for-notion-ai)

### Agent 与自动化

- [Get started with Notion Agent](https://www.notion.com/help/notion-agent)
- [Custom Agents in Notion](https://www.notion.com/help/custom-agents)
- [Custom Agents sharing & permissions](https://www.notion.com/help/custom-agents-sharing-and-permissions)
- [Notion credits & pricing for Custom Agents](https://www.notion.com/help/buy-and-track-notion-credits-for-custom-agents)
- [Use Claude agents in Notion](https://www.notion.com/help/use-claude-agents-in-notion)
- [Connect Cursor to Notion](https://www.notion.com/help/connect-cursor-to-notion)
- [Connect AI tools with Notion MCP](https://www.notion.com/help/notion-mcp)

### 检索、研究、会议和数据库

- [Enterprise Search in Notion](https://www.notion.com/help/enterprise-search)
- [Enterprise Search security & privacy](https://www.notion.com/help/enterprise-search-security-and-privacy-practices)
- [Research Mode in Notion AI](https://www.notion.com/help/research-mode)
- [Take AI meeting notes in Notion](https://www.notion.com/help/ai-meeting-notes)
- [Notion AI autofill for databases](https://www.notion.com/help/autofill)

### AI Connectors

- [Notion AI Connectors overview](https://www.notion.com/help/notion-ai-connectors)
- [AI Connectors directory](https://www.notion.com/help/category/notion-ai-connectors/all)
- [Slack AI Connector](https://www.notion.com/help/notion-ai-connectors-for-slack)
- [Google Drive AI Connector](https://www.notion.com/help/notion-ai-connectors-for-google-drive)
- [Jira AI Connector](https://www.notion.com/help/jira-ai-connector)
- [GitHub AI Connector](https://www.notion.com/help/notion-ai-connector-for-github)
- [Notion Calendar AI Connector](https://www.notion.com/help/notion-calendar-ai-connector)
- [Notion Mail AI Connector](https://www.notion.com/help/notion-mail-ai-connector)

### Mail 与 Calendar

- [Notion Mail inbox is going away](https://www.notion.com/help/notion-mail-inbox-is-going-away-what-to-do-next)
- [Notion Calendar release](https://www.notion.com/releases/2024-01-17)
- [Notion Mail release](https://www.notion.com/releases/2025-04-15)
- [Schedule meetings with Notion Agent](https://www.notion.com/releases/2026-04-15)
- [New calendar tools for your agent](https://www.notion.com/releases/2026-07-16)

### 关键发布日志与历史

- [Introducing Notion AI — 2022-11-16](https://www.notion.com/blog/introducing-notion-ai)
- [Notion AI is here, for everyone — 2023-02-22](https://www.notion.com/blog/notion-ai-is-here-for-everyone)
- [AI Autofill — 2023-05-31](https://www.notion.com/releases/2023-05-31)
- [Q&A beta — 2023-11-14](https://www.notion.com/releases/2023-11-14)
- [Notion AI with Slack/GPT-4 — 2024-06-18](https://www.notion.com/releases/2024-06-18)
- [New Notion AI/connectors — 2024-09-25](https://www.notion.com/releases/2024-09-25)
- [AI Meeting Notes, Enterprise Search, Research Mode — 2025-05-13](https://www.notion.com/releases/2025-05-13)
- [Notion 3.0: Agents — 2025-09-18](https://www.notion.com/releases/2025-09-18)
- [Notion 3.2 — 2026-01-20](https://www.notion.com/releases/2026-01-20)
- [Notion 3.3: Custom Agents — 2026-02-24](https://www.notion.com/releases/2026-02-24)
- [Notion 3.4 part 2 — 2026-04-14](https://www.notion.com/releases/2026-04-14)
- [Plan Mode — 2026-05-07](https://www.notion.com/releases/2026-05-07)
- [Notion 3.5 Developer Platform — 2026-05-13](https://www.notion.com/releases/2026-05-13)
- [Notion 3.6 External Agents — 2026-07-01](https://www.notion.com/releases/2026-07-01)
- [AI Meeting Notes can trigger Custom Agents — 2026-07-31](https://www.notion.com/releases/2026-07-31)
