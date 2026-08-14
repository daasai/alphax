# AI-Native 产品 UI／UE 范式调研：Magnifi 与教育、医疗、法律的跨域对照

> 调研日期：2026-08-04  
> 目的：补充既有《04-ai-native-ia-patterns》，把“AI-Native”从信息架构原则推进到可验收的界面、交互与控制机制；优先观察 Magnifi，再用教育、医疗、法律等高上下文／高风险产品校准。  
> 方法与边界：前版仅使用产品方的公开官网、帮助中心、官方演示/说明；本次（2026-08-04）补入用户在 Magnifi 当前会话中取得的 6 张实测界面截图，作为 Magnifi UI／UE 的**最高优先级一手界面证据**。截图只支持其中可见的布局、控件和交互结果，不支持算法、数据来源、推荐质量或所有账户/市场的通用性结论；产品自述的效率或效果也不是独立验证结果。

## 结论先行

真正的新范式不是“给传统软件加一个聊天框”，而是把 AI 放进一个可持续的工作回路：

```text
用户意图
  → 由系统转为具体对象/任务
  → 在原工作位置利用已授权上下文完成或后台推进
  → 产出可检查、可编辑、可引用的中间结果
  → 人在关键节点确认、签署或提交
  → 对象、证据与后续任务持续保留
```

Magnifi 的实测体验表明，自然语言并非一个可有可无的入口：它是跨页面常驻的**全局意图栏**，同时用账户、持仓、搜索结果、数据表、引文和已保存问题等专用组件把回答落地。Khanmigo、Abridge、CoCounsel 则分别展示了三种更成熟的收口方式：**嵌入学习现场并受评估边界约束**、**在后台完成采集而把审阅权留给专业者**、**让长任务有可修改任务定义、进度、来源和工作空间**。对 Alpha，最值得优先做的不是一个更会聊天的投研助手，而是“全局意图栏 + 可扩展的领域组件 + 可见研究对象 + 研究计划 + 证据化复核 + 用户确认”的闭环。

## 1. Magnifi：从“搜索框”到组合情境化的投研/决策表面

### 1.1 实测界面：自然语言中枢与专用投资画布共存

下表中的“实测截图”来自用户提供的当前会话；它优先于 2023 年 FAQ 等历史材料。账号名称、金额和具体标的只是该会话的呈现内容，不作为市场事实引用。

| 实测截图 | 可观察的 UI／交互机制 | 它解决的体验问题 | 设计含义／边界 |
| --- | --- | --- | --- |
| 图 1：首页；图 2、5：回答页；图 3、4：专业页面 | **全局常驻的自然语言意图栏。**`How can I help?` 固定在当前工作画布的底部，首页、持仓解释和搜索回答页均可继续输入 | 用户不必离开数据、结果或回答另开“聊天页”；任何时点都能从当前上下文开始下一轮 | 这不是历史 FAQ 中的右侧 sidecar，而是当前界面里的主交互锚点；截图未展示系统究竟带入了哪些隐式上下文 |
| 图 1：首页 | **总览由专用组件组成。**市场状态条、组合价值、相对市场、提醒、持仓/观察列表切换、按组合贡献面积呈现的热力图、今日事件卡和追问 chip 同屏协作 | AI 不必用一段文字重新叙述账户；用户先看结构化状态，再决定是否提问 | 热力图、卡片、提醒和市场信息均是可扩展的投资表达组件，不能从截图推导其计算公式或推送规则 |
| 图 2：`BABA` 回答 | **自然语言回答被“持仓上下文”锚定。**回答先明确该标的是直接持仓、价值和组合占比，再按表现、组合影响/风险、驱动因素分段；标的以可识别的胶囊对象出现，底部输入仍可续问 | 同一句“BABA”不再是泛搜索，而是“我的 BABA 在我的组合里意味着什么” | 该页主要仍是文本与项目符号；没有显示每个数字、叙事主张的来源链接，因此 Alpha 不应复制其证据透明度缺口 |
| 图 3：Accounts & Holdings | **账户与持仓有独立的原生管理界面。**账户／虚拟组合／观察列表切换；总价值、最近交易时段、总回报、价格时点和同步状态；账户筛选、加入投资；持仓表／热力图、搜索、涨跌筛选及逐行操作 | 将“持仓”做成可浏览、可筛选、可操作的稳定对象，而不是 AI 生成的一次性列表 | 这是用户第 2 点的直接证据：AI 的输出面可调用并延展专用持仓组件；Alpha 应借鉴组件化表达，不借鉴交易动作 |
| 图 4：Search | **自然语言搜索与“探索语法”并存。**趋势搜索 chip、`Guide me`、For You/Stocks/Funds、按投资动机和重大事件分组的结果入口，以及 Saved Search | 降低空白输入框的认知负担；用户既可表达自己的话，也可从可理解的意图类目开始 | 预制语法不是单纯推荐词；它是把投资研究能力显式化的导航。具体类目及其中的“买入”措辞不适合直接迁移到 Alpha |
| 图 5：`Show me Gold ETFs` | **一轮回答可以继续生成领域组件。**上部是带编号引文与 Sources 的说明，下部是可保存/导出、可搜索、切换视图、比较、编辑列的结果表 | “答案”不是终点：用户可把意图转成一组可比较、可二次筛选、可保存的证券对象 | 这是“生成式叙述 + 确定性数据组件”的组合。Alpha 的对应物必须补足数据口径、日期和原始证据定位 |
| 图 6：My Asks；图 1 的输入区快捷按钮 | **快捷输入被做成可回访的任务资产。**输入区下方有两枚情境按钮；其中 Magnifi 图标可展开 `My Asks`，以 Popular、Portfolio、Research、Ideas、Fast Actions、Trade、Education 分类展示已保存/常用问题卡。用户实测还指出另一快捷入口承载持仓管理和常用操作集合 | 解决“我不知道该问什么”与“每次都要重写同一任务”两件事；把高频 prompt 变成带场景的界面入口，而不是提示词收藏夹 | `My Asks` 的可见分类和卡片为直接证据；另一按钮的具体菜单以本次用户实测描述为准，截图未展开其菜单，后续若复制应再核验细项 |

### 1.1.1 登录态只读走查补充（2026-08-04）

在用户授权的已登录会话中，本轮仅进行了页面与控件的只读走查：未提交自然语言查询、未执行交易、未改动账户或设置。它与截图共同验证了以下设计事实：

- **全局入口跨越工作面。** 左侧将 Conversations、Dashboard、Notifications、Investments、Research、Search、Trade、History 显式分开；但 Dashboard 底部始终保留同一条 “How can I help?” 意图栏。产品不是把用户困在一个聊天页，而是让聊天成为跨页面的统一入口。
- **首页是可点击的投资对象网，而非静态摘要。** 市场/板块、组合概览、持仓与观察列表、新闻等都保留对象级入口；用户可以先从熟悉的对象开始，再让 AI 解释、比较或延展。这降低了从传统投资工具迁移到 AI 的成本。
- **输入框有三种明确的启动方式。** 同一表单里包含自由自然语言输入、`Investments` 上下文启动器，以及 Magnifi 标识的 `My Asks` 启动器。后两者不是装饰性图标：前者把提问接入账户/持仓语境，后者把历史与预制任务带回输入动作。
- **推荐问法是“持续任务”的快捷键。** 首页可见的建议围绕组合表现、利率影响、每日快照、组合相关新闻等反复发生的判断，而非泛化的“试试问 AI”。这印证快捷输入承担的是任务编排与上下文注入，而不只是提示词收藏。
- **传统工具能力仍保留为独立工作面。** Search 包含 Saved Search 路径，History 有按最新排序的任务历史；它们与全局提问并存。AI 将这些工作面串联起来，但没有抹平筛选、保存、回看等高确定性操作。

因此更准确的产品公式是：**对象状态与专用操作留在页面；自然语言负责跨对象、跨页面的意图表达；预制任务负责把高频判断压缩为一次点击。**

公开资料仍可补充功能范围：[Magnifi Pricing](https://magnifi.com/pricing) 说明了搜索、账户分析、风险、情景和持续回顾等能力；[Magnifi Personal](https://magnifi.com/magnifi-personal) 与 [How to Link Your Accounts](https://magnifi.com/learn/how-to-link-your-accounts) 支持“账户聚合是个性化上下文”的判断。但它们不应再用来推断当前屏幕布局。

### 1.2 Magnifi 的 UI／UE 核心：输入框是中枢，组件化画布是表达层

这次实测修正了前版“sidecar/薄聊天”的描述。更准确的结构是：

```text
全局输入框（自由提问 + 情境快捷入口 + My Asks）
  ↓ 把意图路由到合适的投资任务
叙述回答（解释、比较、下一步）
  + 专用投资组件（持仓、热力图、行情/数据表、筛选、引用、保存/导出）
  ↓
可继续提问、调整数据视图、保存并回访任务
```

因此，Magnifi 的关键不只是“意图优先、对象就绪、周期性复核”，而是**让自然语言与领域组件彼此可切换**：用户可以从一句话进入一个结构化看板，也可以在看板/答案现场继续发起下一句话。公开示例本身相当于一套可发现的意图语法：

| 意图类型 | 公开示例 | 对应的 AI-Native 界面责任 | Alpha 可借鉴的形态 |
| --- | --- | --- | --- |
| 发现 | “Show me funds exposed to cybersecurity” | 从日常语言转为可浏览的候选集合，而非只返回文本 | “寻找与某主题/传导环节相关的标的”，输出候选、筛选口径和为何入选 |
| 解释当前状态 | “What is my portfolio’s exposure to AI?” | 把已授权的个人数据转为结构化、可继续追问的诊断对象 | “我的主题/策略目前暴露于哪些前提、行业、估值和事件风险？” |
| 风险归因 | “Where is the risk coming from?” | 将综合指标拆回能被理解的贡献项 | 每一项“判断风险”显示命中前提、原始资料、数据截点与相反证据 |
| 反事实研究 | “What would happen … if NVDA dropped 10%?” | 明确呈现条件与推演对象，帮助用户形成问题而非迷信结论 | 用户可从主题/个股/策略卡发起“如果订单下修/估值压缩，会影响哪些结论？” |
| 持续复核 | “Share my weekly recap”“What’s my portfolio health?” | 将结果从一次性回答升级为待处理的周期性信息 | “判断收件箱”仅推送命中前提、规则或证据冲突的变化，用户可处理/搁置/重开 |

这里的关键设计方法是：**把自然语言用作跨页操作系统，把领域组件用作结果与控制面。**输入框不是一次性搜索框；它必须始终可用、能感知所在页面，并可唤起常用任务。真正承载判断的不是纯对话，也不是传统终端孤岛，而是可查看、可编辑、可再进入的对象页和可扩展组件。

### 1.3 Magnifi 不应被误读成什么

1. “自然语言 + 个性化”不自动等于可信或适当。公开页面没有展示每一项预测、健康评分或建议的输入、来源、计算版本与不确定性。
2. “what-if”是好交互，不是预测证明。对 Alpha，应显示冲击假设、数据时点、可能失效的前提和未覆盖风险。
3. “对话能下单/交易”不等于应缩短所有高风险动作的确认路径。Alpha 当前定位是投研辅助和判断复核，不能把股票建议、仓位、交易执行混入生成式输出。
4. 2023 年 FAQ 中的右侧 Assistant 仅是历史交互证据；它不代表当前架构。当前实测更接近“底部全局输入框 + 全屏内容画布 + `My Asks` 任务面板”。

## 2. 跨域代表产品：四种把 AI 变成工作流的方式

### 教育：Khanmigo —— 上下文内的协助、过程型工作台与“不可协助区”

Khanmigo 的 [官方帮助文档](https://support.khanacademy.org/hc/en-us/articles/13982530363533-Where-can-I-access-Khanmigo-while-working-on-Khan-Academy) 说明，内容页右下角图标打开对话窗口；教师面板和课程页都有相应入口，且从课程页进入的教师工具会带入当前内容页的相关数据。它的 [教师工具说明](https://support.khanacademy.org/hc/en-us/articles/14799047733645-What-teacher-tools-are-available-on-Khanmigo) 还展示了工具中心、预置提示、`My Documents` 可编辑/导出产物和班级快照。

比普通聊天更有代表性的是 Writing Coach。根据官方的 [教师创建说明](https://support.khanacademy.org/hc/en-us/articles/30144269318413-How-do-I-assign-an-essay) 与 [学生使用说明](https://support.khanacademy.org/hc/en-us/articles/28339652291981-How-do-I-use-Writing-Coach)，教师创建作业时可选“完整写作流程”或“仅反馈/修订”；学生端的流程固定为 `Understanding → Outlining → Drafting → Revising`。大纲是可增删、上下调整段落的图形组织器；写作页并置了正文编辑器、当前大纲、作业说明与 Khanmigo 对话；反馈与文本高亮对应，学生可逐项标记 `resolved`，并能导出文档。教师端的 [Assignment Review](https://support.khanacademy.org/hc/en-us/articles/34174084648461-How-do-I-track-student-progress-on-a-writing-coach-assignment) 则显示是否开始、最后活动时间、投入分钟数、最新草稿字数、已解决反馈数与 originality flags。

更重要的是，官方明确说明 Khanmigo 不在测验、单元测试、课程/掌握挑战页面提供帮助，因为这些页面的目的就是独立检验学习。这是一条非常具体的**交互边界**，而不仅是页脚免责声明。

**可复用模式：**

- **贴着任务发生处提供帮助。**助手读取当前课程/班级上下文，减少用户重复描述；但不是让聊天吞掉课程主界面。
- **把自由聊天收进角色化工具。**“备课、评分量规、退出票、推荐作业”等是可命名产物，而不是无限开放提示。
- **将完成过程本身做成可见状态。**Writing Coach 的大纲、草稿、逐项反馈和已解决计数，让“得到建议”与“完成修订”成为不同且可核对的状态。
- **让监督者看到过程证据。**教师看到的不是一个总分，而是阶段、活动、版本和需要审查的信号；这为人类判断保留了入口。
- **把 AI 的不可用区做成产品状态。**高风险/应独立完成的步骤直接限制辅助入口，并解释原因。

**给 Alpha 的转译：**在“记录用户最终投资决策”或“执行规则”界面，AI 应由主动建议者退为证据核验/反例检查工具；不能在该节点给出带操作倾向的结论。研究阶段可开放探索，最终判断与后续行动必须由用户明确记录。

### 医疗：Abridge —— 后台环境感知、证据回链与“生成后由专业者签字”

[Abridge Clinicians](https://www.abridge.com/platform/clinicians) 把体验组织为就诊前、就诊中、就诊后三段：系统在前置阶段呈现相关病史和 care gaps；就诊中在对话后台完成环境式文档和信息支持；就诊结束即提供按专科结构化的笔记供审阅。其 [Web Editor 帮助](https://support.abridge.com/hc/en-us/articles/30279907940371-Abridge-Web-Editor-Basics) 公开了从 Worklist 打开一次就诊、编辑笔记、`Send Note` 回写 Epic 的基本交互。

这不是“录音后给摘要”那么简单。Abridge 的 [官方技术说明](https://www.abridge.com/ai/science-confabulation-hallucination-elimination) 说明其 `Linked Evidence` 让临床人员查看每个 AI 摘要的证据；并明确每份笔记都需由进行该次诊疗的临床人员在入 EHR 前审阅/必要时编辑。其 [2026 年产品说明](https://www.abridge.com/blog/ambient-ai-prompt-editing) 又公开了用自然语言指令修改笔记、在笔记审阅中取得带引文的临床决策支持这一模式。

**可复用模式：**

- **环境感知应当“少打扰、可复查”。**采集在后台进行，用户的主注意力仍停在真实任务（问诊）；完成后在熟悉的工作位进入审阅。
- **生成物必须是可署名的草稿。**不是“AI 已完成”，而是“已结构化、待负责者审阅、可编辑、可签署”。
- **证据在生成物内部可达。**对高风险文本，不把来源留在另一个搜索页面；要能从具体摘要/主张回到证据。
- **自然语言编辑替代大段重写。**如“让结论更简洁、说明差异诊断”这类意图用于局部重写，但不跳过人工责任。

**给 Alpha 的转译：**“判断复核卡”也应是可审阅的草稿，而非 AI 宣判：事实、计算、归纳、推断和用户观点应有不同标识；每条结论都有“查看出处/反例/修改判断/保留待验证”的近旁操作。

### 法律：CoCounsel Legal / Harvey —— 把长任务变成可确认、可观测、可引用的工作

Thomson Reuters 的 [CoCounsel AI-Assisted Research 使用说明](https://www.thomsonreuters.com/en-ca/help/cocounsel/legal/skills/understanding-cocounsel-skills/ai-assisted-research) 给出比营销页更具体的任务交互：用户输入请求后，系统确认所选 skill、来源和法律问题；用户可编辑问题或取消；开始后可查看进度、选择完成邮件通知；结果页重述问题，带可打开 Westlaw 的行内引文及可查看资源列表的编号。

[CoCounsel Legal 产品页](https://legal.thomsonreuters.com/en/products/cocounsel-legal) 还说明工作空间按案件保存文件、模板与既往工作，使上下文能随案件持续；每条引用可一键验证。注意，这些页面证明的是产品方提供此种工作流和来源入口，不是对其结论正确率的独立保证。

Harvey 的 [Workflow Agent 官方帮助](https://help.harvey.ai/articles/assistant-workflows) 提供了同一范式的另一种界面实现：用户从 Library 按产出类型/执业领域选择工作流，系统逐步索取文件、文本或选项；完成后可以展开查看运行步骤、检查带编号的行内引文和右侧来源面板、追问修改、分享或导出。其 [Vault 说明](http://help.harvey.ai/articles/vault) 还显示项目化文档和近期查询的持久容器；[Review Table](https://help.harvey.ai/release-notes/create-review-tables-in-assistant) 则把多文件抽取变成可审阅的列与单元格，而不是一份很长的散文答案。

**可复用模式：**

- **开始前确认 AI 理解的任务。**用户可看见并修改“它准备研究什么、使用哪个来源”，而不是把提示词解释藏起来。
- **长任务必须可观测和可中止。**进度、取消和完成通知是 agent 体验的一部分，不是工程细节。
- **结果绑定权威材料。**行内引用可直达来源，资源编号提供完整材料集合；结果不是无出处的聊天气泡。
- **上下文属于案件/工作空间。**持久化的不是模型的“记忆感”，而是用户能管理的文件、模板和既有工作。
- **把批量材料先变成可检查的结构。**表格、字段和可展开单元格让人能横向比较多个文件，再回到原文/引文审阅；这比“请总结一万份文档”更接近专业工作。

**给 Alpha 的转译：**开始深度研究时先显示可编辑的研究计划：主题/标的、日期截点、资料范围、待检验前提与预期产物；运行后显示已检索资料、正在比对的分歧和可取消状态；产出进入主题/个股档案，引用可回到原始公告、财报或数据点。

## 3. 跨域收敛出的 AI-Native 体验范式

| 范式 | 公开例证 | 可执行的界面原则 | 对 Alpha 的最小落地 |
| --- | --- | --- | --- |
| **全局意图栏，丰富领域画布** | Magnifi 实测的底部常驻输入框、持仓/搜索/结果组件；Khanmigo 内容页助手 | 自由输入应跨页面常驻；回答在当前画布里调用合适的领域组件，而不是跳入孤立聊天页 | 在主题、个股、收件箱和研究结果页底部保留同一意图栏；输入可引用当前对象、将回答呈现在证据卡、数据表、关系图或比较模块中 |
| **快捷输入是任务产品，不是提示词收藏** | Magnifi `My Asks` 的 Portfolio、Research、Ideas、Fast Actions 等分类和可回访卡片 | 高频问题应按用户场景、资产与任务分类，既可一键重跑也可从中继续编辑 | 提供“研究我的主题 / 复核一项变化 / 对比候选 / 从策略卡生成检查”四类 Ask，并让每个 Ask 显示作用对象、上次运行和结果状态 |
| **生成叙述与确定性组件组合** | Magnifi 的 Gold ETF 回答、引用、结果表、列编辑/比较；持仓热力图/表格 | LLM 负责解释与编排；价格、财务、持仓、筛选与比较由可追溯的专用组件承载 | AI 结论旁边直接挂接原始资料、数据卡、指标序列和候选对比表；数值不只出现在段落中 |
| **自然语言意图编译为可见任务** | Magnifi 的搜索、组合、风险、情景提示；CoCounsel 任务确认页 | 系统要暴露“我理解的对象、范围、来源、动作”，允许人修改 | 输入研究问题后先出“研究计划草案”，用户确认或编辑后才运行深度研究 |
| **持久上下文是用户可管理的对象** | Magnifi 连接账户；Khanmigo `My Documents`；CoCounsel workspaces | 个性化来自被授权、可查看、可删除的资料，不来自黑箱记忆 | 主题空间/个股档案/策略卡显示当前资料、规则、证据和版本；提供范围选择 |
| **AI 在流程中隐身，在关键点显形** | Abridge 在就诊中后台工作、就诊后打开审阅；Khanmigo 嵌在内容页 | 不打断人的主任务；在需要判断时给出可解释的中间结果 | 后台监听规则和资料变化；只把“命中前提/冲突/过期”送入判断收件箱 |
| **生成—审阅—定稿是产品状态，而非一句提示** | Abridge 编辑后入 EHR；CoCounsel 可取消、查看结果；Khanmigo 文档可编辑/导出 | 明确标识草稿、已审阅、已确认、已过期；高风险动作有责任人 | 判断卡增加 `草稿 → 已核验 → 用户结论 → 待复盘`，记录时间、依据与操作人 |
| **证据必须在结论旁边** | Abridge Linked Evidence；CoCounsel 行内引文及资源编号 | 从每个主张一跳回到原始证据；区分事实、计算和推断 | 任何 AI 影响判断的句子至少显示来源、发布日期/数据截点、摘录/数据点和刷新状态 |
| **把持续性工作做成队列，而非信息流** | Magnifi weekly recap/health check；CoCounsel 后台完成通知 | 只有触发处理条件的变化才进入队列；处理后仍能回到原对象 | 判断收件箱显示：命中哪条前提/规则、支持/削弱/冲突/未知、下一步和处理状态 |
| **能力边界本身也是交互设计** | Khanmigo 在测验页面不可用；Abridge 要求临床人员审阅；CoCounsel 允许取消并提供来源 | 不要用免责声明代替流程防线；限制、审批和来源要进入任务路径 | 在决策记录和策略执行区域禁用“买/卖/仓位建议”；仅允许事实核验、反例提示、风险披露与用户自填结论 |

## 4. 值得避免的反模式

### 4.1 把“会聊天”误当“已完成工作”

如果结果没有归属到主题、个股、策略或具体待办，后续无法追溯“为什么当时这样认为”。Khanmigo 的可保存文档和 CoCounsel 的 matter workspace 都说明：生成物应成为可管理资产，不是聊天记录的墓地。

### 4.2 一份漂亮总分替代可审阅的归因

Magnifi 公开有 Portfolio Health Score 等表述，但公开页面并未给出评分公式和完整证据链。对 Alpha，任何“判断健康度/风险提示”应拆成：哪个前提、何时、被哪项资料或计算触发、有哪些相反证据、结论尚缺什么。总分可以做导航，不能做最终理由。

### 4.3 让高风险用户在没有证据的情况下“一键接受”

Abridge 的关键不是“AI 已生成临床笔记”，而是生成后由临床人员审阅、编辑再进入 EHR。投资研究中同样应把 AI 生成物设计为草稿；尤其不可把“策略执行”伪装为中性的信息展示。

### 4.4 把自动化的真实状态藏起来

长时间运行的研究若没有计划、检索范围、进度、已找到的材料和取消入口，用户无法信任也无法纠错。CoCounsel 的确认、进度、通知、来源选择形成了较完整的可观测性最小集。

### 4.5 让 AI 跨越不应帮忙的阶段

Khanmigo 在考试/挑战页面的限制说明，边界需要在流程上显式实现。对 Alpha，应该把“探索性研究”“证据复核”“用户决策记录”“交易/执行”分层；前两层可被 AI 加速，后两层必须保留用户确认与合规隔离。

## 5. Alpha PRD 的优先级建议（由上述证据推导，非竞品现成功能）

### P0：做出一个真正可回到的研究闭环

1. **全局意图栏与 Ask 面板**：在主题、个股、收件箱、搜索结果页底部保持同一输入区；支持自由输入、当前对象上下文与“我的研究 / 策略 / 常用动作”快捷入口。每个保存的 Ask 是可编辑、可重跑、可回访的任务资产。
2. **可扩展的投研组件底座**：先做证据卡、数据卡、候选对比表、主题因果图、前提状态、事件时间线六类组件；LLM 输出只负责选择/解释这些组件，不能把确定性数据锁在散文里。
3. **研究计划确认页**：把问题转换为目标、范围、日期截点、资料范围、待验证前提、预期输出；支持编辑/取消，再启动后台研究。
4. **证据化复核卡与判断状态机**：强制区分 `原始事实`、`确定性计算`、`AI 归纳`、`AI 推断`、`用户判断`；每个外部事实可打开来源、日期和原文位置。判断依次经过草稿、待核验、已核验、用户结论、待复盘，AI 不得静默改写用户已确认的判断。

### P1：让 AI 变成持续工作而非一次问答

1. **变化收件箱**：只收录命中用户前提、指标或策略规则的变化，并展示触发原因、影响假设、反例和处理动作。
2. **研究资产库**：保存问题、引用、结论版本、反例、上传资料和研究输出；将“记忆”显式化、可编辑/删除。
3. **自然语言局部编辑**：用户可以说“把这条判断改得更谨慎”“补充反例”“把结论写入复盘模板”，但编辑后需要保留版本差异和证据关系。

### P2：在充分的边界与数据治理下再考虑

1. **反事实推演工作台**：让用户配置冲击假设、作用对象、数据时点与输出口径；结果必须显示模型/数据限制，不能输出交易指令。
2. **可配置的周期回顾**：按主题、个股、策略生成周度/事件驱动回顾；只有基于已授权数据和用户显式规则时才启用。
3. **高风险操作的控制面**：授权范围、数据来源、后台任务、通知频率、资料保留期限和人工确认要求统一可见、可撤销。

## 6. 可验收的界面检查清单

- 对任一研究结论，用户能否在两次点击内看见：来源、日期/数据截点、它是事实还是推断、相反证据与尚未确认的问题？
- 对任一后台研究，用户能否在启动前编辑范围，运行中查看进度并取消，完成后回到原主题/个股档案？
- 对任一“AI 记住了什么”，用户能否查看、修改、删除，并看到它将在本轮任务中如何被使用？
- 对任一策略变化，用户能否分辨这是信息提示、AI 草稿、规则命中还是自己的已确认结论？
- 对任一高风险行动，产品是否通过界面限制、确认、记录和复盘来约束，而不是只增加一条免责声明？

## 官方来源

### 本次一手界面证据

0. 用户在 Magnifi 当前会话中的 6 张实测截图，以及用户授权的已登录会话只读走查，2026-08-04。覆盖首页、持仓解释、账户与持仓、搜索、搜索结果及 `My Asks`；未提交查询、交易、设置或数据修改；仅用于本文对可见 UI／UE 的观察。

### Magnifi

1. Magnifi, [Pricing](https://magnifi.com/pricing), accessed 2026-08-04.
2. Magnifi, [Magnifi Personal](https://magnifi.com/magnifi-personal), accessed 2026-08-04.
3. Magnifi, [How to Link Your Accounts with Magnifi](https://magnifi.com/learn/how-to-link-your-accounts), accessed 2026-08-04.
4. Magnifi, [Magnifi Assistant FAQs](https://static.magnifi.com/Documents/FAQ.pdf), published 2023-05-03; accessed 2026-08-04.（历史交互证据）

### 教育

5. Khan Academy Help Center, [Where can I access Khanmigo while working on Khan Academy?](https://support.khanacademy.org/hc/en-us/articles/13982530363533-Where-can-I-access-Khanmigo-while-working-on-Khan-Academy), accessed 2026-08-04.
6. Khan Academy Help Center, [What teacher tools are available on Khanmigo?](https://support.khanacademy.org/hc/en-us/articles/14799047733645-What-teacher-tools-are-available-on-Khanmigo), accessed 2026-08-04.
7. Khan Academy Help Center, [How do I assign an essay?](https://support.khanacademy.org/hc/en-us/articles/30144269318413-How-do-I-assign-an-essay), accessed 2026-08-04.
8. Khan Academy Help Center, [How do I use Writing Coach?](https://support.khanacademy.org/hc/en-us/articles/28339652291981-How-do-I-use-Writing-Coach), accessed 2026-08-04.
9. Khan Academy Help Center, [How do I track student progress on a Writing Coach assignment?](https://support.khanacademy.org/hc/en-us/articles/34174084648461-How-do-I-track-student-progress-on-a-writing-coach-assignment), accessed 2026-08-04.

### 医疗

10. Abridge, [Ambient AI for Clinicians](https://www.abridge.com/platform/clinicians), accessed 2026-08-04.
11. Abridge Support, [Abridge Web Editor Basics](https://support.abridge.com/hc/en-us/articles/30279907940371-Abridge-Web-Editor-Basics), accessed 2026-08-04.
12. Abridge, [The Science of Confabulation Elimination](https://www.abridge.com/ai/science-confabulation-hallucination-elimination), accessed 2026-08-04.
13. Abridge, [From Ambient AI to Clinician-Directed Intelligence](https://www.abridge.com/blog/ambient-ai-prompt-editing), accessed 2026-08-04.

### 法律

14. Thomson Reuters Help, [Skill: AI-Assisted Research](https://www.thomsonreuters.com/en-ca/help/cocounsel/legal/skills/understanding-cocounsel-skills/ai-assisted-research), accessed 2026-08-04.
15. Thomson Reuters, [CoCounsel Legal](https://legal.thomsonreuters.com/en/products/cocounsel-legal), accessed 2026-08-04.
16. Harvey Help Center, [Workflows](https://help.harvey.ai/articles/assistant-workflows), accessed 2026-08-04.
17. Harvey Help Center, [Vault](http://help.harvey.ai/articles/vault), accessed 2026-08-04.
18. Harvey Help Center, [Create review tables in Assistant](https://help.harvey.ai/release-notes/create-review-tables-in-assistant), accessed 2026-08-04.
