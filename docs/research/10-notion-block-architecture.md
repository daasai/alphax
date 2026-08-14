# Notion Block 架构调研：公开模型、内部机制与边界

> 调研范围：只研究 Notion 本身，不讨论任何外部项目的适配。  
> 调研与链接访问日期：2026-08-06。  
> API 基线：除非特别说明，本文按公开文档当前的 `Notion-Version: 2026-03-11` 描述。  
> 方法：关键事实优先采用 Notion 官方开发者文档、官方工程博客与官方帮助中心；公开 API 模型与内部存储实现严格分开。

## 执行摘要

1. **Notion 的核心不是“文档里放组件”，而是具有稳定身份的记录图与一棵用于呈现的有序树。** 官方内部模型把文本、图片、列表项、数据库行乃至页面都建模为 block；每个 block 有 UUID、类型、属性、向下的有序 `content` 指针与向上的 `parent` 指针。`content` 决定 render tree，`parent` 主要用于沿祖先链计算权限。[A；Notion 工程博客](https://www.notion.com/blog/data-model-behind-notion)
2. **Page 同时有“block 身份”和“页面资源身份”。** 页面正文是该 page ID 下的 block children；页面属性则属于 Page object，二者通过不同 API 读写。子页面出现在父页面正文时，公开 API 返回的是 `child_page` 引用块，而不是把子页正文内联进去。[A；Page reference](https://developers.notion.com/reference/page)；[Working with page content](https://developers.notion.com/guides/data-apis/working-with-page-content)
3. **block 的最小稳定契约是“身份 + 类型判别 + 类型载荷 + 层级元数据 + 生命周期元数据”。** 公开 API 中所有 block 都有 `id`、`parent`、`type`、`{type}`、创建/编辑者与时间、`has_children`、`in_trash`；类型特有字段位于与 `type` 同名的对象中。这是典型的 tagged/discriminated union，而非所有 block 共用一个巨型平面 schema。[A；Block reference](https://developers.notion.com/reference/block)
4. **rich_text 管“块内的内联语义与注解”，block 管“块级结构与行为”。** rich_text item 可为 text、mention、equation，注解单独保存 bold/italic/code/color 等；block type 决定段落、待办、媒体、容器等块级解释。Notion 选择自定义 JSON 而非 Markdown，是为了无损表达 Notion 特有语义并使任意深树可分页。[A；Rich text reference](https://developers.notion.com/reference/rich-text)；[Creating the Notion API](https://www.notion.com/blog/creating-the-notion-api)
5. **可组合性来自少量正交机制，而不只是 block type 数量。** 稳定身份、类型转换、有序嵌套、属性/类型解耦、引用、转包含（synced block）、页面即 block、数据库行即 page，共同让有限原语组合成文档、知识库、任务系统和数据应用。[B；综合自官方数据模型与 API 设计文章](https://www.notion.com/blog/data-model-behind-notion)
6. **2025-09-03 后，database 不再等于表 schema。** database 是可含多个 data source 的容器；data source 才是独立表、schema 与 rows 的归属；row 是 page。database 管容器级展示与权限，data source 管属性 schema 和行集合。[A；Database](https://developers.notion.com/reference/database)；[Data source](https://developers.notion.com/reference/data-source)；[升级指南](https://developers.notion.com/guides/get-started/upgrade-guide-2025-09-03)
7. **公开 REST API 有意暴露受限的树操作，而不是内部编辑操作日志。** 它支持逐层 retrieve、append、按类型 update、trash/delete；不支持用 append 移动既有 block，也不允许用 update 直接替换 children。内部客户端则将多记录操作组成 transaction，先乐观应用本地状态，再提交服务器统一校验与持久化。[A；Append](https://developers.notion.com/reference/patch-block-children)；[Update](https://developers.notion.com/reference/update-a-block)；[内部生命周期](https://www.notion.com/blog/data-model-behind-notion)
8. **Notion 已公开一部分协作、缓存、离线和分片实现，但仍不是完整系统规格。** 已确认的包括 WebSocket/MessageStore 推送失效通知、客户端记录缓存、服务器事务、Postgres 按 workspace 分片、SQLite 持久层、离线页依赖森林，以及离线页动态迁移到新 CRDT 模型；CRDT 类型、合并算法、服务端一致性协议、完整 schema 与容灾拓扑仍未公开。[A/C；相关官方工程文章见“协作、缓存、存储与分片”]

## 1. 证据等级与阅读规则

- **A — 官方公开且确认**：官方 reference/help/engineering 文档明确陈述，或官方公开 schema 直接可见。
- **B — 官方资料支持但需综合解释**：由两个或以上官方事实推导出的架构解释；不是 Notion 的原句。
- **C — 合理推断但未公开确认**：可解释公开行为，但没有足够官方证据证明内部就是如此实现。
- **未知**：官方没有披露，本文不作事实判断。

特别警告：

- 公开 REST API 是**对连接开发者的版本化外部契约**。官方只称其 JSON “based loosely on our internal representation”，因此 API 的字段形状、支持类型和写入限制不能直接等同于内部 `block` 表 schema、客户端 record schema 或编辑协议。[A；官方 API 设计文章](https://www.notion.com/blog/creating-the-notion-api)
- 2021、2023、2024、2025 的工程文章描述的是各自发布时的生产实现。除非后续官方材料再次确认，本文不把历史细节自动推定为 2026 年全量现状。

## 2. 公开领域模型

### 2.1 两个互补视图：产品内部 block 图与公开 API 资源图

**内部公开视图（A）**：Notion 称其为“atomic, graph-like data model”。所有可见实体都可建模为 block；每个 block 至少有：

- `ID`：随机生成的 UUID v4；
- `type`：决定如何显示、如何解释属性与 children；
- `properties`：该 block 的自定义属性；
- `content`：有序的 child block ID 数组，即向下指针；
- `parent`：父 block ID，即向上指针，官方称主要用于权限。[官方工程博客](https://www.notion.com/blog/data-model-behind-notion)

**公开 API 视图（A）**：API 将 block、page、database、data source 分成不同顶层 object，但维持统一的 `parent` 关系。最新 parent 规则允许 page 被 page/data source/block/workspace 等承载；block 可被 page/data source/block 承载；database 可被 page/block/workspace 承载；data source 通常被 database 承载。[Parent reference](https://developers.notion.com/reference/parent-object)

**综合解释（B）**：内部“一切是 block”与 API“多种资源”并不矛盾。前者是统一持久化/组合思想，后者是按开发者操作语义划分的资源边界。Page、Database 有专用 API，是因为其 schema、权限和生命周期操作不适合全部塞进通用 block endpoint。

### 2.2 Page 与 Block

- Page 是一种特殊 block，并像其他容器块一样拥有 children；任何 page ID 都可作为 `block_id` 调用 Retrieve block children。[A；Working with page content](https://developers.notion.com/guides/data-apis/working-with-page-content)
- Page object 保存页面级属性、父级、图标、封面、URL、创建/编辑元数据和 trash 状态；页面正文则通过 block children API 取得。[A；Page reference](https://developers.notion.com/reference/page)
- 子页面出现在另一页面中时，API 将它表示成 `child_page` block；该返回对象应理解为对子页面 page block 的引用，不携带子页正文 children。[A；Working with page content](https://developers.notion.com/guides/data-apis/working-with-page-content)
- 更新 `child_page` 标题必须走 Update page，而不是通用 Update block；标题变化会反映到关联的 `child_page` block。[A；Update block](https://developers.notion.com/reference/update-a-block)

因此，Page 既是：

1. render tree 中可被父内容引用的节点；
2. 拥有独立页面元数据和正文根节点的资源；
3. 当属于 data source 时，还是满足该 data source schema 的一行。

### 2.3 Block tree、children、identity 与顺序

- 每个 block 由 UUIDv4 标识；稳定 ID 使分页后的节点仍可在客户端重组进正确树位置。[A；Block reference](https://developers.notion.com/reference/block)；[API 设计文章](https://www.notion.com/blog/creating-the-notion-api)
- 内部公开模型把 `content` 描述为 child block IDs 的 array/ordered set；各 block 自己定义 children 的位置与顺序，这一层级称 render tree。[A；数据模型文章](https://www.notion.com/blog/data-model-behind-notion)
- 缩进不是纯 CSS 表现：在编辑器中缩进通常意味着把当前 block 移入前一兄弟的 `content`，即改变父子关系。[A；数据模型文章](https://www.notion.com/blog/data-model-behind-notion)
- 公共读取 API 只返回指定父节点的第一层 children，并以 `has_children` 指示是否需要递归；完整页面必须由调用方递归取得。[A；Retrieve block children](https://developers.notion.com/reference/get-block-children)
- 官方 API 设计文章称产品内容可任意深嵌套、单个支持 children 的 block 可有不受固定上限约束的 children；但**单次 API 写请求**有独立深度与数量限制，不能把产品可表达深度与单请求限制混为一谈。[A；API 设计文章](https://www.notion.com/blog/creating-the-notion-api)；[Append block children](https://developers.notion.com/reference/patch-block-children)

### 2.4 Block 最小契约

2026 公共 API 可将 block 抽象为：

```text
Block =
  identity: id
  location: parent
  discriminator: type
  payload: block[type]
  audit: created_time/by, last_edited_time/by
  topology hint: has_children
  lifecycle: in_trash
```

这是对官方 schema 的归纳（B）。字段本身均为官方确认（A）。[Block reference](https://developers.notion.com/reference/block)

关键性质：

- **身份与内容分离**：ID 不依赖当前文字、类型或位置；
- **类型与载荷配对**：`type: "to_do"` 对应 `to_do: {...}`；
- **容器性是受类型约束的能力**：不是所有 block 都允许 children；paragraph、list item、toggle、callout、column、table、synced block 等支持，而媒体与 divider 等通常不支持。[A；Block reference](https://developers.notion.com/reference/block)
- **树读取是惰性的**：`has_children` 是存在性提示，不是 children 本身；
- **删除是状态**：当前 API 用 `in_trash` 表示，而不是证明底层立即物理删除。[A；2026-03-11 升级指南](https://developers.notion.com/guides/get-started/upgrade-guide-2026-03-11)

## 3. Typed block schema 与扩展方式

### 3.1 判别联合，而非统一字段全集

所有 block 共享 envelope；类型专有字段放在 `{type}` 下。例如：

- paragraph/list/heading/quote/callout/to_do：常见 `rich_text`，并可能有 `color`、`checked`、`icon`、`is_toggleable`、`children`；
- code：`rich_text`、`language`、`caption`；
- equation：`expression`；
- bookmark：`url`、`caption`；
- image/video/audio/file/pdf：file object 与 caption 等；
- table：`table_width`、header 标志，正文位于 `table_row` children；
- synced_block：`synced_from`，原件还拥有 children；
- child_page/child_database：标题/名称投影，真实资源走专用 endpoint。[A；Block reference](https://developers.notion.com/reference/block)

**扩展机制（B）**：新增 block 类型通常表现为：

1. 新增一个 `type` 值；
2. 新增与该值同名的载荷 schema；
3. 声明其 children 能力和创建/更新限制；
4. 若需破坏性改名或字段迁移，用全局日期版本发布。

2026-03-11 将 `transcription` 改名为 `meeting_notes`，并通过 API 版本与 SDK deprecated 类型过渡，展示了这一扩展/演进机制。[A；升级指南](https://developers.notion.com/guides/get-started/upgrade-guide-2026-03-11)

### 3.2 未支持类型是开放世界

公共 API 并不覆盖产品全部 block。未支持类型返回：

```json
{
  "type": "unsupported",
  "unsupported": { "block_type": "form" }
}
```

`unsupported.block_type` 是信息性 string，不是固定 enum；可能随产品增加类型而出现新值，且不暴露该块内容。[A；Block reference](https://developers.notion.com/reference/block#unsupported)

架构含义（B）：

- API 客户端必须按开放世界解析，不能对 type 做无 fallback 的穷举；
- “API 看不到载荷”不等于内部 block 没有载荷；
- 公共 schema 的扩展速度可以落后于产品内部 block 类型演进。

### 3.3 类型转换与意图保留

官方内部文章说明：改变 block `type` 不会自动清除其 properties/content；新类型不使用的属性可被忽略，转回原类型时仍可能存在。示例中 to-do 的 `checked` 在转为 heading/callout 时不显示，转回 to-do 后仍保留。[A；数据模型文章](https://www.notion.com/blog/data-model-behind-notion)

这是一个重要设计选择（B）：

- 类型是对记录的**解释/渲染函数**，不完全等同于存储 schema；
- 保留暂时无用字段可降低可逆转换的数据损失；
- 代价是内部记录可能含当前类型不消费的历史属性，要求严格的数据一致性规则与迁移策略。

注意：这项内部事实不能推导出公共 Update block API 允许任意改 `type`；公开 endpoint 只允许其 schema 列出的更新。

## 4. Rich text 与 Block 的分工

### 4.1 两层结构

**block 层（A）**负责：

- 块级身份；
- 块类型和类型特有行为；
- 父子结构、顺序与容器语义；
- 块级颜色、checked、媒体、语言、caption 等；
- 审计与 trash 状态。[Block reference](https://developers.notion.com/reference/block)

**rich_text 层（A）**负责块内连续片段：

- `type`: `text`、`mention`、`equation`；
- 类型载荷：文本与链接、mention 目标、LaTeX 表达式；
- `annotations`: bold、italic、strikethrough、underline、code、color；
- 派生/便捷字段：`plain_text`、`href`。[Rich text reference](https://developers.notion.com/reference/rich-text)

rich_text 不仅用于正文 block，也用于 page property values、database/data source title/description 等。[A；Working with page content](https://developers.notion.com/guides/data-apis/working-with-page-content)

### 4.2 内容、语义与表现并非完全二分

“内容与表现分离”在 Notion 中是**分层但不纯粹**的（B）：

- `text.content` 是内容；
- mention/equation 是内联语义节点，不只是样式；
- annotations 是表现/格式；
- block type 同时包含语义和渲染行为，例如 `to_do.checked`、heading level、callout icon；
- page typography、full width 等页面视图设置不属于 rich_text。

因此不能把 rich_text 简化为“字符串 + CSS”，也不能把 block type 仅视为视觉组件名。

### 4.3 为什么不是 Markdown

官方列出的原因：

- Markdown 无法统一表达 underline、颜色、block/inline equation、callout、toggle、动态用户/日期 mention 等；
- 多种 Markdown 方言会降低往返保真度；
- 自定义 JSON 保留 UUID 与结构元数据，适合把大树按层分页；
- Notion 选择 breadth-first，而不是为 Markdown 发明不完整节点标记。[A；Creating the Notion API](https://www.notion.com/blog/creating-the-notion-api)

核心权衡：**高保真、可演进、可分页**优先于**通用文本格式的可移植性**。

## 5. 组合语法：有限原语为何能产生丰富功能

Notion 的组合能力来自以下正交轴（B，均有官方事实支撑）：

1. **原子身份**：每个 block 可独立移动、转换、链接、评论和引用。[官方 Synced Blocks 文章](https://www.notion.com/blog/designing-synced-blocks)
2. **递归容器**：允许 children 的 block 可嵌套其他 block；同一结构被 list、toggle、page、column、table 等以不同方式解释。[数据模型文章](https://www.notion.com/blog/data-model-behind-notion)
3. **有序组合**：parent 的 child ID 序列决定页面次序；插入位置是结构语义。
4. **类型转换**：相同身份和属性可换渲染/行为解释，降低重新创建成本。
5. **块内组合**：rich_text 将文字、链接、mention、equation、annotations 组合在同一块内。
6. **跨树引用**：page link、mention、bookmark、embed、synced block 分别提供导航、内联语义、外部摘要、外部呈现与转包含。
7. **页面/数据统一**：database row 是 page；每行既有结构化 properties，也可有任意 block 正文。
8. **视图与数据分离**：database 容器可承载一个或多个 data source；视图可改变排序、过滤、呈现而不复制 row page。官方帮助中心称 linked view 可有不同 filter/sort 而不改变原始数据。[A；Sharing & permissions](https://www.notion.com/help/sharing-and-permissions)

这套机制的产品本质不是“提供很多模板”，而是允许用户在**结构、类型、引用、视图**四个维度组合。丰富性来自组合空间，而非每种产品场景都有独立顶层实体。

## 6. 数据与视图：Database、Data Source、Page、Block

### 6.1 2025-09-03 之后的模型

最新公开关系：

```text
Database (container, display, permissions)
  └─ one or more Data Sources (table + property schema)
       └─ Pages (rows conforming to schema)
            ├─ Page properties (structured row values)
            └─ Block children (free-form page body)
```

- Database 是含一个或多个 data source 的容器，可 inline 或 full-page；不同 data source 有独立 properties schema 与 rows。[A；Database reference](https://developers.notion.com/reference/database)
- Data source 是 database 下的单个表；`properties` 是 schema；page 是其 item/child，page property values 必须符合该 schema。[A；Data source reference](https://developers.notion.com/reference/data-source)
- Data source 没有独立的通用权限设置，访问其 children 的用户/bot 集合由 database 管理；帮助中心同时表明多-source database 的 page-level access rule 可按 data source 配置。[A；Database reference](https://developers.notion.com/reference/database)；[Sharing & permissions](https://www.notion.com/help/sharing-and-permissions)
- Data source schema 官方建议上限为 500 properties 或 50KB；过大 schema 更新会被阻止。[A；Data source reference](https://developers.notion.com/reference/data-source)

### 6.2 版本演进

`2025-09-03` 的破坏性变化：

- 原 `/v1/databases` 中混合的“容器 + schema”职责被拆分；
- Database retrieve 现在返回 child `data_sources`，不再返回 properties schema；
- properties 的 retrieve/update/query 移至 `/v1/data_sources`；
- 创建 page 和 relation 应以 `data_source_id` 精确指定表；
- database ID 与 data source ID 不可互换；
- rich text 中的 database mention 仍指向 database，而不是 data source。[A；升级指南](https://developers.notion.com/guides/get-started/upgrade-guide-2025-09-03)

架构解释（B）：这一变化把“页面/视图容器”与“可查询表及其 schema”拆成两个身份层，从一库一表扩展为一容器多数据源，同时保留 database 作为共享展示与权限边界。

### 6.3 页面属性与正文分离

官方明确建议：

- page properties 用于日期、分类、关系等结构化信息；
- page content 用于松散结构、自由写作和叙事。[A；Working with page content](https://developers.notion.com/guides/data-apis/working-with-page-content)

API 上：

- `GET/PATCH /pages/{id}` 操作 page metadata/properties；
- `GET/PATCH /blocks/{page_id}/children` 读取/追加正文；
- 对 data source row page，properties 必须符合父 data source schema；
- 对 page/workspace parent 的普通 page，合法 page property 主要是 title。[A；Page reference](https://developers.notion.com/reference/page)

版本历史也揭示两者是不同恢复边界：恢复 database 可恢复 pages 与 properties，但每个 database page 的正文需逐页恢复。[A；Delete & restore](https://www.notion.com/help/duplicate-delete-and-restore-content)

## 7. 引用、复用与外部内容的语义区别

### 7.1 `link_to_page`

- 是一个独立 block，目标可为 page、database 或 comment ID；
- 主要语义是块级导航引用，不复制目标内容；
- 与 child_page 不同：child_page 表示层级中的子页面投影；link_to_page 是显式链接块。[A；Block schema](https://developers.notion.com/reference/block)

### 7.2 rich_text `mention`

- 是块内 inline 节点，可 mention page、database、user、date、link preview、template mention；
- 目标权限不足时仍可能返回 ID，但 `plain_text` 被降级为 `Untitled`/`@Anonymous` 等；
- 它参与一段 rich_text 的字符流，不是独立 block，也不承载目标正文。[A；Rich text reference](https://developers.notion.com/reference/rich-text)

### 7.3 `synced_block`

- 是转包含（transclusion），不是普通复制或链接：编辑任一实例会反映到所有同步位置；
- 原始 synced block 的 `synced_from` 为 `null` 并拥有 children；副本的 `synced_from.block_id` 指向原始 synced block；
- 副本镜像原件 children；公开 API 不支持更新 synced block content；
- 可跨页面/工作区使用，但查看和编辑副本取决于用户对原始 block 所在页面的权限；
- unsync 会断开共享关系并生成独立内容；原 synced block 有超过 10 个副本时，删除原件或 Unsync all 会移除全部副本，Undo 不能恢复这一组副本。[A；Block reference](https://developers.notion.com/reference/block#synced-block)；[帮助中心](https://www.notion.com/help/synced-blocks)

### 7.4 Bookmark、Embed、Link Preview

- **bookmark**：URL + 可选 rich-text caption，语义是可点击网页书签摘要。[A；Block reference](https://developers.notion.com/reference/block#bookmark)
- **embed**：在 Notion UI 内呈现外部网页/文件内容；文件型 embed 返回临时签名 URL，不应长期缓存。API 创建的 embed 可能与 UI 创建结果不同，因为 UI 使用 iFramely 异步验证并可能改类型，而 API 为保证快速、可预测响应不执行相同流程。[A；Block reference](https://developers.notion.com/reference/block#embed)
- **link_preview**：受支持服务中经 OAuth 认证的结构化、可实时更新摘要；公共 block API 可读取但不能创建/append。[A；Link Preview introduction](https://developers.notion.com/guides/link-previews/introduction)；[Block reference](https://developers.notion.com/reference/block#link-preview)

共同点只是“都涉及目标”。它们分别表达：块级导航、内联引用、共享内容身份、静态网页摘要、外部内容呈现、认证后的结构化 unfurl，不能合并为一种 link。

## 8. 生命周期与树操作

### 8.1 创建与追加

公共 API：

- Append block children 向指定 parent 创建**新** children；
- 单请求最多 100 个 child blocks；
- 对允许 children 的块，单请求最多创建两层嵌套；
- `position` 支持 `start`、`end`、`after_block`；
- response 返回新建的第一层 children；
- 既有 block 不能通过该 endpoint 移动；一旦 append，公共 API 不能再把它移动到别处。[A；Append block children](https://developers.notion.com/reference/patch-block-children)

内部客户端（2021 已公开实现）：

- 客户端先生成 block ID、类型和初始 properties；
- 同时生成把 ID 插入 parent content array 的操作；
- 多个操作组成 transaction，先乐观应用到本地状态，再进入持久化队列；
- 服务器加载 before state、应用 transaction 得到 after state、校验权限和 coherency，然后原子提交涉及的 records 或拒绝整组。[A；数据模型文章](https://www.notion.com/blog/data-model-behind-notion)

### 8.2 读取

- Retrieve block 读取单个 block envelope 与类型载荷；
- Retrieve block children 只读一层、游标分页；要完整树必须递归；
- 大页面读取会产生多次请求，官方建议用异步 job queue 并遵守速率限制。[A；Retrieve block children](https://developers.notion.com/reference/get-block-children)；[Working with page content](https://developers.notion.com/guides/data-apis/working-with-page-content)

### 8.3 更新

- Update block 按 block type 接受支持字段；
- 某字段一旦提供，会替换该字段的**整个值**；省略字段则不改变；
- children 不能通过 Update block 直接替换，只能另用 Append 增加；
- child_page/child_database 分别走 Page/Database endpoint；
- 表格 `table_width` 创建后不能由 API 更改；
- synced block content 不能由公共 API 更新。[A；Update block](https://developers.notion.com/reference/update-a-block)；[Block reference](https://developers.notion.com/reference/block)

这不是通用 JSON Patch；调用者需要做 read-modify-write，并承担并发覆盖风险（B）。

### 8.4 排序与移动

- 产品 UI 支持拖放任意内容 block、在页面内重排/嵌套，以及 `Move to` 到其他页面。[A；Writing & editing](https://www.notion.com/help/writing-and-editing-basics)
- 内部模型中移动等价于更新旧/新 parent 的 content 指针和 block parent 等多记录关系，因此需要 transaction 维持镜像关系一致。[B；由内部模型与事务说明综合](https://www.notion.com/blog/data-model-behind-notion)
- 公共 API 只能决定**新 block**插入位置，不能移动既有 block。[A；Append block children](https://developers.notion.com/reference/patch-block-children)

### 8.5 复制

- UI `Duplicate` 创建内容 block 的精确副本；普通复制产生新独立内容，synced copy 则保留共享身份语义。[A；Writing & editing](https://www.notion.com/help/writing-and-editing-basics)；[Synced blocks](https://www.notion.com/help/synced-blocks)
- 官方帮助中心当前同一篇页面声明 duplication rate limit 为 20,000 blocks/hour；另一官方转移页面曾显示 50,000/hour，说明该 UI 侧运营限制可能按路径或时间变化。本文不把单一数字提升为架构不变量。[A；Delete & restore](https://www.notion.com/help/duplicate-delete-and-restore-content)
- 跨 workspace/account 的“move”实际可表现为复制到目标并保留原始，且 links、relations、permissions、page history 等可能断裂。[A；Move & duplicate content](https://www.notion.com/help/transfer-content-to-another-account)

### 8.6 删除、trash、archive、恢复

- `DELETE /v1/blocks/{id}` 将 block（包括 page block）设为 `in_trash: true`，UI 中进入 Trash，可恢复，不代表立即物理销毁。[A；Delete block](https://developers.notion.com/reference/delete-a-block)
- 2026-03-11 API 移除请求/响应中的 `archived`，统一为 `in_trash`；这是 API 命名变化，不应与 2026 UI 中单独 Beta 的“Archive pages”功能混为一谈。[A；升级指南](https://developers.notion.com/guides/get-started/upgrade-guide-2026-03-11)；[Delete & restore](https://www.notion.com/help/duplicate-delete-and-restore-content)
- UI 页面默认在 Trash 30 天后永久删除；永久删除后官方还保留 30 天再变为所有用户不可访问，Enterprise 可调整；备份可支持客服恢复过去 30 天快照。[A；Delete & restore](https://www.notion.com/help/duplicate-delete-and-restore-content)

## 9. API 访问模型、分页与限制

### 9.1 CRUD 形状

对 block 树，核心模型是：

```text
GET    /blocks/{id}                 retrieve one block
GET    /blocks/{id}/children        retrieve one child level
PATCH  /blocks/{id}/children        create/append new children
PATCH  /blocks/{id}                 replace supported fields
DELETE /blocks/{id}                 mark in_trash
```

它不是完整树 diff API、move API、batch transaction API 或操作日志 API。[A；各 endpoint reference](https://developers.notion.com/reference/block)

### 9.2 分页

- 列表 endpoint 使用 cursor pagination；
- response 含 `results`、`has_more`、`next_cursor`；
- `start_cursor` 必须当作 opaque；
- 当前 `page_size` 默认/最大为 100。文档 Introduction 的上文仍有一句“默认十项”的旧描述，但同页参数表与示例明确为默认 100；本文采用参数表的具体定义，并将文档矛盾视为官方文档质量问题。[A；API Introduction](https://developers.notion.com/reference/intro#pagination)
- block tree 采用 breadth-first/逐父层分页，避免单个深子树导致无界响应时间；代价是客户端请求数与树重组复杂度增加。[A；Creating the Notion API](https://www.notion.com/blog/creating-the-notion-api)

### 9.3 速率、并发、大小与超时

- 每 connection 平均 3 requests/s，允许一定 burst；
- 另有 workspace 共享速率限制，随 plan 缩放；
- 超限返回 429；过载可返回 529；应尊重 `Retry-After`，指数退避加 jitter；
- 500/502/503/504 仅应在请求幂等或调用方有幂等保护时重试；GET/DELETE 是官方示例中的幂等方法；
- payload 总上限 500KB、1000 block elements；
- 任意 block/rich_text 数组单参数上限 100；
- `text.content` 2000 chars、link URL 2000、equation 1000；
- relation 单请求 100、people 100、multi-select 100；这些是单请求限制，不必然是属性总容量；
- 服务器最长响应时间 60 秒，超时可返回 503。[A；Request limits](https://developers.notion.com/reference/request-limits)；[Status codes](https://developers.notion.com/reference/status-codes)
- 409 `conflict_error` 表示 transaction 可能因数据碰撞无法完成，应刷新参数后重试；API 没有公开 ETag、版本前置条件或通用 compare-and-swap。[A；Status codes](https://developers.notion.com/reference/status-codes)

### 9.4 架构含义

1. **树遍历成本显式转嫁给客户端**：完整页面复杂度近似与容器节点数及分页数相关。
2. **写入是细粒度且非通用批事务**：跨多个 REST 请求的复合编辑不具备公开的全局原子性。
3. **字段替换 + 无公开版本前置条件**：并发 read-modify-write 可能丢更新；409 只是一种冲突信号，不是完整乐观锁协议。
4. **受限写面保护内部不变量**：不公开 move/任意 children replacement，减少 parent/content、权限与顺序被第三方破坏的可能。
5. **Webhook 是失效通知而非变更日志**：`page.content_updated` 会聚合快速编辑，仅告知 page 变化；接收方仍需重新读取资源，不会得到逐 block operation。[A；Webhook delivery](https://developers.notion.com/reference/webhooks-events-delivery)

## 10. 协作、版本历史、离线、权限、缓存与存储

### 10.1 在线协作（官方已公开范围）

2021 的官方生产路径：

1. 编辑动作转成 record operations；
2. operations 批成 transaction；
3. 客户端乐观更新内存与 RecordCache；
4. TransactionQueue 在 IndexedDB/SQLite 中持久保存待提交事务；
5. `/saveTransactions` 在服务器按 before/after 校验权限与一致性并提交 source-of-truth database；
6. 后台创建 version snapshots、搜索索引，并通知 MessageStore；
7. 客户端通过长连接 WebSocket 订阅已渲染 records 的版本变化；
8. 收到版本通知后比较本地缓存版本，通过 `syncRecordValues` 拉取过期 records，再更新缓存和 UI。[A；数据模型文章](https://www.notion.com/blog/data-model-behind-notion)

未公开：

- transaction operation 的完整 schema；
- 在线富文本并发算法在 2026 的具体形式；
- MessageStore 的持久化、投递保证、顺序保证、重放窗口；
- 多设备冲突的通用解决规则。

### 10.2 版本历史

- 编辑活跃时每 10 分钟记录页面版本，最后编辑后 2 分钟再记一个版本；
- 可查看/恢复时长取决于 plan：Free 7 天、Plus 30 天、Business 90 天、Enterprise 不限；
- Version history 展示主要变化，但不保证捕获每一项细节；
- 可复制旧版本中的特定 blocks，或整页恢复。[A；Delete & restore](https://www.notion.com/help/duplicate-delete-and-restore-content)

官方内部文章只确认 transaction 后会安排 version history snapshot；没有公开 snapshot 的存储格式、增量编码或与 block versions 的映射。[A/未知；数据模型文章](https://www.notion.com/blog/data-model-behind-notion)

### 10.3 权限

- 内部 block 通过向上 `parent` 指针沿祖先链继承权限；不能仅依赖 downward content，因为历史上 block 可被多个 content arrays 引用，且反向搜索父级代价高。[A；数据模型文章](https://www.notion.com/blog/data-model-behind-notion)
- 官方 2024 数据湖文章进一步确认：block 的权限不是作为最终展开值静态存储在相关 Postgres row 中，而需遍历 ancestor tree 构造；大规模 AI/Search 用离线 denormalization 生成权限数据。[A；数据湖文章](https://www.notion.com/blog/building-and-scaling-notions-data-lake)
- 产品权限包括 Full access、Can edit、Can edit content、Can create、Can comment、Can view；子页默认继承父页；当多条授权路径并存时，Notion 采用最宽权限。[A；Sharing & permissions](https://www.notion.com/help/sharing-and-permissions)
- API connection 的 read/update/insert content capabilities 叠加在用户/页面权限之下，不能超越授权用户本身；获得 page/database 访问后可访问其 children。[A；Capabilities](https://developers.notion.com/reference/capabilities)

边界：Notion 未公开完整 ACL 数据结构、缓存失效协议、所有 override 优先级的内部算法。

### 10.4 客户端缓存

- 2021：native apps 使用 SQLite/IndexedDB 上的 LRU `RecordCache`；缺记录时 `loadPageChunk` 沿 content tree 读取页面及依赖 records，结果进入内存/RecordCache。[A；数据模型文章](https://www.notion.com/blog/data-model-behind-notion)
- 2024：web 使用 WASM SQLite + OPFS；每 tab 有 dedicated Worker，SharedWorker 路由所有查询到单一 active tab 的 Worker，以避免多 tab 并发写导致 corruption；Notion 采用 OPFS SyncAccessHandle Pool VFS。[A；WASM SQLite 文章](https://www.notion.com/blog/how-we-sped-up-notion-in-the-browser-with-wasm-sqlite)
- 官方明确把 2024 web SQLite 描述为性能 cache；不能据此推断 web 当时具备完整离线编辑。

### 10.5 离线

2025 离线架构确认：

- SQLite 从 best-effort cache 演进为 persistent storage layer，追踪 offline pages、保存完整渲染依赖、记录每页离线原因；
- 只有确认完整下载的页面才可离线打开，避免部分依赖缺失；
- 标记离线的页面会动态迁移到新的 CRDT data model 以解决冲突；
- `offline_page` 记录离线集合，`offline_action` 记录 toggle/favorite/inheritance 等原因；
- 不变量：每个 `offline_page` 必须至少有一条以其为 `impacted_page_id` 的 action；
- offline forest 跟随页面移动、database rows 和 inline database 变化做最小 reconciliation，并与 live workspace 最终一致；
- 在线期间服务器对每个 page channel 推送 page version snapshot 更新，客户端按 page 拉取变化；
- 重连时用本地 `lastDownloadedTimestamp` 与服务器 `lastUpdatedTime` 比较，跳过未变化页面。[A；离线工程文章](https://www.notion.com/blog/how-we-made-notion-available-offline)

产品边界：

- 离线只支持 desktop/mobile，不支持 browser；
- 手动下载是 device-local；付费版自动下载 recent/favorite；
- 子页不会因父页下载而全部自动下载；
- database/含 database 页面默认下载第一 view 的前 50 rows；
- embeds、AI blocks、forms、buttons 等依赖在线；
- 离线不能分享或改权限；
- 文本冲突尝试自动解决；非文本冲突可能只能保留一个更新。[A；Offline help](https://www.notion.com/help/use-pages-offline)

未知：

- CRDT 的具体类型、粒度与 tombstone/compaction 规则；
- 哪些历史页面被迁移、迁移回退条件；
- 富文本以字符、span 还是其他结构作为 CRDT 单元；
- block tree move 与 property scalar 冲突的内部合并策略。

因此只能说“离线页使用新 CRDT 模型”，不能说“Notion 全部 block 存储都是某种特定 CRDT”。

### 10.6 服务端存储与分片

官方确认：

- block table 中每个 block 占一行；与 block 传递关联的 comments、discussions、collections 等表一起分片；
- 以 workspace ID 为 partition key，尽量保持 workspace 内数据局部性并避免跨 shard join；
- 2021 为 480 logical shards / 32 physical databases；
- 2023 re-shard 到 96 physical databases，每台 5 logical schemas，仍为 480 logical shards；
- space shards 存储 workspace 内 blocks、comments、collections 等；
- 在线 source of truth 使用 Postgres/RDS，应用层负责 workspace → physical DB/logical shard 路由。[A；分片文章](https://www.notion.com/blog/sharding-postgres-at-notion)；[Re-shard 文章](https://www.notion.com/blog/the-great-re-shard)
- 2024 数据湖以 Debezium CDC → Kafka → Hudi/S3 → Spark 构建离线处理面；这不是在线事务 source of truth。[A；数据湖文章](https://www.notion.com/blog/building-and-scaling-notions-data-lake)

不能确认：

- 2026 physical shard 数是否仍是 96；
- 当前 Postgres row 的全部字段、索引和压缩；
- 多 region 主写、一致性、备份恢复与跨 workspace reference 的全部实现；
- API 层缓存拓扑、CDN/edge 缓存和所有 read replica 策略。

## 11. 核心不变量

以下分为已确认和综合归纳。

### 11.1 官方可直接确认（A）

1. block ID 在 API 中唯一且为 UUID；内部官方文章称随机 UUIDv4。
2. block `type` 决定其 properties/载荷如何解释和呈现。
3. parent upward pointer 用于权限祖先链；content downward pointers 决定 render children 与顺序。
4. page 正文是 children blocks，page properties 是独立结构化值。
5. data source page 的 property values 必须符合父 data source property schema。
6. original synced block 先存在，副本通过其 block ID 指向原件。
7. trash 状态不等于立即物理删除。
8. `offline_page` 必须至少有一个对应 offline reason。

### 11.2 架构级归纳（B）

1. **身份稳定优先于位置和表现**：移动、转换、引用都依赖稳定 ID。
2. **结构是真实数据，不是排版副作用**：缩进、顺序、toggle/page 展开边界来自 tree。
3. **权限根植于单一祖先路径**：即使 render/reference 图更像图，权限需要可确定的 upward chain。
4. **写入必须维护双向关系一致性**：parent 与 content 理论上应镜像；创建/移动需要多记录 transaction。
5. **开放世界类型系统**：未知 block type 必须可保留身份与结构，不要求旧客户端理解载荷。
6. **结构化数据与自由正文并存但分治**：row properties 受 schema 约束，body blocks 保持递归自由。
7. **引用不等于所有权**：link/mention/sync/embed 分别有不同内容身份、权限和刷新语义。
8. **完整性优先于“部分可用”**：离线只开放完整依赖页面；API 深树则用分页暴露不完整骨架并明确 `has_children`。

## 12. 关键权衡

### 12.1 原子 block vs. 系统复杂度

收益：细粒度移动、转换、引用、协作、权限、缓存和增量更新。  
代价：页面可能涉及大量 records；深树读取、权限祖先遍历、同步订阅和缓存失效更复杂。[A/B；数据模型文章](https://www.notion.com/blog/data-model-behind-notion)

### 12.2 graph-like 引用 vs. tree-like 权限

内容可以链接、同步和被多处呈现；权限却需要确定的 parent chain。双模型允许表达力与安全性共存，但会产生 parent/content 不一致、引用权限缺口和移动语义复杂性。[A/B；数据模型文章](https://www.notion.com/blog/data-model-behind-notion)

### 12.3 属性保留 vs. schema 整洁

类型转换不删除暂时无用属性，保护用户意图并可逆；代价是记录可能包含当前 renderer 不使用的数据，验证与迁移更难。

### 12.4 高保真 JSON vs. 生态可移植性

JSON 能表达 Notion 特有 block/rich text 并分页；代价是第三方必须理解专有 schema、unknown types 与版本升级，Markdown 往返不能天然无损。

### 12.5 Breadth-first API vs. 完整子树便利

逐层分页限制服务器单次工作量；代价是客户端递归、请求放大、速率限制和中途变化导致的一致性窗口。

### 12.6 强内部事务 vs. 受限公共写面

内部客户端可提交多 record transaction；公共 API 只暴露局部 CRUD。这样保护核心不变量，但第三方无法原子完成移动、复杂树替换或多节点重构。

### 12.7 Workspace locality vs. 超大 workspace 热点

按 workspace 分片避免大多数跨 shard joins，并把事务局部化；但单个超大企业 workspace 会形成不可再按 workspace 拆分的热点，官方也承认 workspace 的树大小、深度和 branching factor 差异极大。[A；分片文章](https://www.notion.com/blog/sharding-postgres-at-notion)

### 12.8 完整离线依赖 vs. 存储/下载范围

只开放完整页面避免“半页缺失”和不可预测冲突；代价是必须追踪 dependency forest、离线理由、database view rows，并限制默认下载范围。

## 13. 边界与失败模式

1. **未知 block type**：旧 API 客户端只得到 `unsupported` 和内部类型名，无法读取/写回载荷。
2. **深/宽树请求放大**：第一层分页 + 递归会触发大量请求，易撞 3 req/s 平均限制。
3. **并发字段覆盖**：Update 是整字段替换；没有公开 ETag/CAS，过期客户端可能覆盖他人变化或收到 409。
4. **非原子多请求编辑**：复制子树、重排、迁移必须拆请求，部分成功后需要调用方补偿。
5. **公共 API 无 move**：只能重建新 block 并删除旧 block，导致新 ID、comments/link/history 等身份相关信息无法等价保留；这是语义重建，不是真移动。
6. **引用权限断裂**：mention 可能降级为 Untitled，synced block 无原件权限则不可见/不可编辑，跨 workspace 复制可能断 links/relations/permissions。
7. **synced block 扇出风险**：大量副本时删除原件/Unsync all 的恢复能力有限。
8. **外部内容失效**：embed 临时签名 URL 过期；bookmark 目标可失效；Link Preview 依赖第三方 OAuth 与服务状态。
9. **离线不完整与冲突**：未下载子页、database 超过默认 50 rows、在线依赖 block 不可用；非文本标量并发修改可能只保留一个值。
10. **类型/字段版本漂移**：`transcription → meeting_notes`、`archived → in_trash`、`after → position` 表明客户端必须显式管理日期版本。
11. **database/data source 身份混淆**：旧代码把 database ID 当 schema/table ID，在 multi-source database 上会失败；二者不可互换。
12. **权限祖先计算成本**：极深层级在在线检查、离线派生、AI/Search denormalization 中都增加成本。
13. **缓存并发损坏**：官方曾观察多 web tabs 同写 OPFS SQLite 导致重复 ID/错误内容，最终用 single active writer 规避。[A；WASM SQLite 文章](https://www.notion.com/blog/how-we-sped-up-notion-in-the-browser-with-wasm-sqlite)
14. **分片热点与运维复杂度**：workspace 级局部性不能均匀化单一重型 workspace；更多 physical shards、PgBouncer 路由和迁移验证增加复杂度。

## 14. 明确未知项与不应越界的推断

截至访问日期，官方资料未完整公开：

- 当前内部 block/record 的完整 protobuf/JSON/SQL schema；
- `properties`、`content` 的 2026 实际编码与所有历史兼容字段；
- CRDT 的具体算法、数据结构、操作粒度、GC/compaction；
- 在线编辑是否对所有页面使用 CRDT，或只对离线迁移页面使用；
- ordering key 是纯数组位置、fractional index、operation log 还是其他机制；
- block copy 是否对每种关联生成新 ID、保留哪些 lineage metadata；
- server transaction 的隔离级别、幂等键、全局/单 workspace 原子范围；
- MessageStore 的 delivery semantics、顺序、一致性和分区方式；
- cache key、失效 TTL、loadPageChunk 的当前缓存层；
- version history 是 full snapshot、delta、operation log 还是混合；
- 跨 workspace synced block 的底层所有权、复制与路由细节；
- comments/discussions 与 block identity 的全部级联删除规则；
- 2026 的实际 shard 数量、replication 拓扑、多 region 写入和灾备 RPO/RTO；
- API 的一次递归读取是否可获得一致快照；官方未给出 snapshot token。

以下说法因此都不应写成事实：

- “公开 API block object 就是 Postgres block row”；
- “Notion 全系统采用某一种 CRDT”；
- “children 顺序内部就是 API `position` 对象”；
- “synced block 只是多个 parent 指向同一个 block”；
- “所有缓存都以 block 为单位且采用同一版本号”；
- “workspace shard 方案可保证所有跨 workspace 引用事务一致”。

## 15. 总结：Notion block 架构的本质

Notion 的核心设计可压缩为四层：

1. **记录层**：每个信息单元有稳定身份、类型、属性和审计元数据；
2. **结构层**：有序 downward content 构造 render tree，upward parent 构造权限路径；
3. **组合层**：rich text、递归 children、类型转换、页面/数据统一、link/mention/sync/embed 等关系语义；
4. **系统层**：本地缓存与乐观事务、服务端校验提交、版本通知、权限继承、Postgres workspace 分片、离线 dependency forest 与 CRDT 冲突处理。

真正的核心不变量不是“所有东西长得像 block”，而是：**信息单元拥有稳定身份；结构变化是数据变化；类型是对记录的解释；引用必须与所有权/权限分离；任何写路径都要维护身份、顺序、父子和权限的一致性。**

有限原语之所以能组合出丰富产品，是因为 Notion 没有把“文档、任务、知识库、数据库页面”做成互不相干的孤岛，而是让它们共享身份、树、内联语义、引用和视图机制。其代价则是深树遍历、权限派生、并发编辑、缓存失效、离线依赖和开放世界 schema 的持续复杂度。

## 来源清单

所有来源均为 Notion 官方；访问日期均为 **2026-08-06**。

### 官方开发者文档

1. [Block object reference](https://developers.notion.com/reference/block)
2. [Rich text object reference](https://developers.notion.com/reference/rich-text)
3. [Page object reference](https://developers.notion.com/reference/page)
4. [Parent object reference](https://developers.notion.com/reference/parent-object)
5. [Working with page content](https://developers.notion.com/guides/data-apis/working-with-page-content)
6. [Retrieve block children](https://developers.notion.com/reference/get-block-children)
7. [Append block children](https://developers.notion.com/reference/patch-block-children)
8. [Retrieve a block](https://developers.notion.com/reference/retrieve-a-block)
9. [Update a block](https://developers.notion.com/reference/update-a-block)
10. [Delete a block](https://developers.notion.com/reference/delete-a-block)
11. [Database object reference](https://developers.notion.com/reference/database)
12. [Data source object reference](https://developers.notion.com/reference/data-source)
13. [Upgrade guide: 2025-09-03](https://developers.notion.com/guides/get-started/upgrade-guide-2025-09-03)
14. [Upgrade guide: 2026-03-11](https://developers.notion.com/guides/get-started/upgrade-guide-2026-03-11)
15. [API introduction and pagination](https://developers.notion.com/reference/intro#pagination)
16. [Request limits](https://developers.notion.com/reference/request-limits)
17. [Status codes](https://developers.notion.com/reference/status-codes)
18. [Connection capabilities](https://developers.notion.com/reference/capabilities)
19. [Link Preview introduction](https://developers.notion.com/guides/link-previews/introduction)
20. [Webhook events and delivery](https://developers.notion.com/reference/webhooks-events-delivery)

### 官方工程博客

21. [The data model behind Notion's flexibility](https://www.notion.com/blog/data-model-behind-notion), 2021-05-18.
22. [Creating the Notion API](https://www.notion.com/blog/creating-the-notion-api), 2022-01-20.
23. [Designing Synced Blocks](https://www.notion.com/blog/designing-synced-blocks), 2021-06-28.
24. [Herding elephants: Lessons learned from sharding Postgres at Notion](https://www.notion.com/blog/sharding-postgres-at-notion), 2021-10-06.
25. [The Great Re-shard: adding Postgres capacity (again) with zero downtime](https://www.notion.com/blog/the-great-re-shard), 2023-07-17.
26. [How we sped up Notion in the browser with WASM SQLite](https://www.notion.com/blog/how-we-sped-up-notion-in-the-browser-with-wasm-sqlite), 2024-07-10.
27. [Building and scaling Notion’s data lake](https://www.notion.com/blog/building-and-scaling-notions-data-lake), 2024-07-01.
28. [How we made Notion available offline](https://www.notion.com/blog/how-we-made-notion-available-offline), 2025-12-11.

### 官方帮助中心

29. [Intro to writing & editing](https://www.notion.com/help/writing-and-editing-basics)
30. [Synced blocks in Notion](https://www.notion.com/help/synced-blocks)
31. [Delete & restore content in Notion](https://www.notion.com/help/duplicate-delete-and-restore-content)
32. [Move & duplicate content](https://www.notion.com/help/transfer-content-to-another-account)
33. [Use Notion pages offline](https://www.notion.com/help/use-pages-offline)
34. [Sharing & permissions settings](https://www.notion.com/help/sharing-and-permissions)
