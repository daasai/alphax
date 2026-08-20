# AlphaBase v0.5｜Wind PDB/SDB 的 MCP、API 与 RAG 权利调研

日期：2026-08-19
面向对象：AlphaBase 产品、数据工程、采购和法务
结论状态：公开资料核验完成；供应商合同与真实接口探针待完成。

## 结论先行

**建议把 Wind PDB（产业链）+ SDB（供应链披露）作为 AlphaBase v0.5 的首选关系数据候选，但不应基于现有 AIFin 通用 MCP 直接立项。**

已公开确认的是：PDB 的产业上下游关系、产业—上市公司映射和 SDB 的客户/供应商披露，覆盖了 v0.5 图谱最关键的事实类型。Wind 同时公开提供面向企业的 Server API、数据库同步和文件传输等交付形态。公开目录中的 AIFin MCP 目前只列股票、债券、基金、指数、宏观、金融文档和金融计算七类服务，不含 PDB/SDB 专用关系工具；因此“Wind 有 MCP”**不等于**“PDB 已可被 MCP 调用”。

最稳妥的采购路线是：要求 Wind 为 PDB/SDB 单列 **Server API 或数据库/Filesync 交付**，并在合同附件中固化允许的缓存、索引、RAG、模型服务商、Derived Data、展示/导出和终止后数据处置。若 Wind 能同时交付 PDB/SDB MCP，MCP 只能作为 AlphaBase Financial Tool Gateway 的受控适配层，不能成为唯一数据交付承诺。

## 公开可核验的能力边界

| 需求 | 公开证据 | 对 v0.5 的判断 |
|---|---|---|
| 产业节点与上下游边 | PDB 采用 8 级分类，覆盖 5,154 个产业及超过 16 万条上下游关系 | **强匹配**：可承载 `IndustryNode` 与 `IndustryRelationVersion` |
| 上市公司—产业映射 | PDB 聚合中、港、美上市公司主营和产业相关经营数据 | **强匹配**：可承载 `CompanyIndustryMapping`；需验证稳定 ID 与历史版本 |
| 企业客户/供应商关系 | SDB 集成 A/H 股超过 20,000 家公司披露的客户和供应商数据 | **强匹配但须单独取数**：这是公司关系事实，不应与“产业上下游”边混为同一口径 |
| API/数据落地 | Wind Server API 面向企业级客户，支持专题特色数据、系统集成与 SDK；Wind 数据服务还披露 API、Filesync、FTP 和数据库传输 | **交付路径存在**，但公开页未证明 PDB/SDB 已纳入具体 API SKU |
| MCP | AIFin Market 对外宣称基于 MCP；已登录账户可见的 7 个 MCP 不含 PDB/SDB 关系服务 | **未验证/当前目录不支持**；需 Wind 书面确认专用 Server、工具名、Schema 与授权方式 |
| 缓存/RAG/转授权 | 未发现 PDB/SDB 的公开数据许可条款 | **不可推定**；必须进入合同附件，未确认前默认禁止持久化、向量化和第三方模型处理 |

公开材料只说明产品覆盖与可能交付形态，不承诺字段、可用性、频率、留存或再分发权利。

## 应采购的最小访问包

### P0：PDB 产业关系 API（必需）

要求提供按产业节点获取上游/下游关系、树/图邻接查询、分页与增量变更的结构化接口。服务端应返回稳定的产业 ID，而不是只返回名称或模型生成的解释。

### P0：SDB 公司关系 API（必需）

要求提供上市公司与披露客户/供应商的关系记录，包含披露期、披露原文/公告定位、关系角色、金额或占比（若授权）及修订/撤销状态。SDB 只能作为披露事实来源；不得把“潜在供应关系”补成事实。

### P1：公司主数据与证券映射（建议同单采购）

需要 `company_id ↔ WindCode ↔ 统一社会信用代码（如可提供）`、上市状态、主体更名和关联主体，以使 PDB/SDB 节点能够与 Tushare 的证券主数据稳定连接。

### P1：行业景气/经营数据（按价评估）

这是图谱的数值属性而非关系真相。应与边数据解耦采购，允许 AlphaBase 缺省或使用 Tushare/EDB 的替代指标，不阻断 v0.5 的图谱主路径。

## AlphaBase 要求的正式 Schema

Wind 的实际字段合同尚未获得；以下为采购附件和 Spike 的**最低接收 Schema**，不是对 Wind 现有字段的声称。

| 对象 | 必填字段 | 关键约束 |
|---|---|---|
| `IndustryNode` | `provider_industry_id`、`name`、`level`、`taxonomy_version`、`as_of` | ID 与分类版本不可省略；名称变化不改变 ID |
| `IndustryRelationVersion` | `relation_id`、`from_industry_id`、`to_industry_id`、`relation_type`、`direction`、`valid_from`、`as_of`、`source_ref` | 仅接受明确的上游/下游/投入/产出类型；禁止以描述文本推断方向 |
| `CompanyIndustryMapping` | `company_id`、`provider_industry_id`、`mapping_role`、`as_of`、`source_ref` | 应区分主营、参与、关联等映射角色；不能只给“所属行业”展示字段 |
| `CompanyRelationDisclosure` | `relation_id`、`supplier_company_id` 或 `customer_company_id`、`disclosing_company_id`、`period_end`、`role`、`source_ref`、`disclosed_at`、`as_of` | `source_ref` 至少可定位公告/报表、页码或段落；金额、占比、置信度为可选但推荐字段 |
| `SourceRef` | `provider_record_id`、`source_type`、`locator`、`published_at` 或 `observed_at`、`retrieved_at` | `locator` 必须可由有权限用户复核；不能只给“Wind”字样 |
| `ChangeSet` | `cursor` 或 `changed_since`、`change_type`、`changed_at`、`record_id`、`is_deleted` | 至少支持游标或水位之一；修订和删除必须可同步 |
| 查询元数据 | `schema_version`、`data_cutoff`、`page`/`next_cursor`、`rate_limit`、`request_id` | 保障可审计、可重放和可控限流 |

### MCP 的最小工具合同（仅在 Wind 另行提供时采用）

MCP 应等价暴露以下只读工具，而不是让 Agent 通过自然语言“生成图谱”：

1. `resolve_industry(query, taxonomy_version)`
2. `list_industry_relations(industry_id, direction, relation_type, cursor, as_of)`
3. `list_company_industry_mappings(industry_id | company_id, cursor, as_of)`
4. `list_supply_chain_disclosures(company_id, role, period, cursor, as_of)`
5. `get_changes(changed_since | cursor, dataset, as_of)`

每个工具都应返回上述对象、分页/增量元数据和可复核 `SourceRef`。若 MCP 只输出自然语言摘要、未给稳定 ID 或无法做水位同步，则仅可用于研究辅助，**不能**作为 AlphaBase 图谱 Provider。

## 缓存、RAG 与模型处理：建议的合同红线

| 处理动作 | 种子期最低可接受权利 | 正式版应争取的权利 | 未书面确认时的默认 |
|---|---|---|---|
| API 查询和短时技术缓存 | 允许在中国境内、加密 Redis/数据库缓存结构化结果 7–30 天 | 按数据集分别约定 TTL、区域、备份与灾备 | 不缓存原始数据 |
| 历史快照/版本留存 | 允许留存最小图谱事实与来源索引，用于研究复现 | 在订阅期和约定追溯期内保存 `RelationVersion` 与 `ChangeSet` | 仅保留不可逆统计与本地生成 ID |
| 全文、PDF、公告原文 | 允许受限下载和解析，且逐条保留来源定位 | 允许 OCR、文本抽取、审计片段和删除/修订同步 | 不下载、不入对象存储 |
| 向量化与 RAG | 允许对授权字段生成向量；禁止返回可逆原文 | 明确 embedding 是否为 Derived Data、索引存续期、召回片段长度与访问控制 | 不向量化 |
| LLM 处理 | 允许发送最小必要数据给合同列名的模型服务商；应支持零保留/不训练 | 允许在私有 VPC/境内模型或获批处理者清单内处理，并有审计日志 | 不向外部模型发送供应商数据 |
| 对 AlphaX 用户展示 | 允许按用户/终端展示带来源的有限结果 | 允许研究工作台、监控和受控批量查询；禁止裸数据导出除非单列授权 | 只在内部实验使用 |
| 导出和再分发 | 不要求 CSV/JSON 下载作为 MVP 能力 | 若要商业化，应按终端/客户/API 调用和再授权权利单独定价 | 禁止导出与再分发 |
| Derived Data 与终止后存续 | 至少允许不可逆统计、AlphaBase 自算指标和不含可还原边的结果留存 | 明确图算法结果、embedding、聚合指标、用户注释和审计日志的存续权 | 合同终止时删除/不可检索化供应商数据 |

这里的“不可逆”应由合同定义，不能仅凭 AlphaBase 自行判断。建议用“是否可恢复单条供应商记录、是否可作为替代查询服务、是否保留名称+边+时间+来源”三项阈值共同界定。

## 向 Wind 提交的书面澄清清单

1. PDB/SDB 是否有独立 Server API、数据库同步、Filesync、FTP 或 MCP？每种方式的产品 SKU、地域、用户数、环境（开发/测试/生产）和价格如何计量？
2. 若有 MCP，请提供 server 名称、工具清单、JSON Schema、认证方式、速率/并发/分页上限、版本策略和兼容期；PDB/SDB 是否在当前 AIFin Market MCP 目录外单独交付？
3. 请提供 PDB 产业分类、上下游关系、公司—产业映射与 SDB 客户/供应商关系的字段字典、主键、关系方向、证据来源、发布日期、修订/删除语义及历史可得性。
4. 是否可按 `changed_since`/cursor 获取新增、修订和删除？若不能，是否可提供全量版本号/日更文件和变更清单？
5. 是否允许 AlphaBase 在中国境内的 Redis、关系型数据库、对象存储、备份与灾备中缓存？分别允许哪些字段、最长多久、是否可保存历史快照？
6. 是否允许下载 PDF、OCR、抽取文本、摘要、embedding、向量检索和 RAG？embedding 是否属于 Derived Data，是否可在合同期后留存？
7. 是否允许把最小必要数据发送给哪些明确列名的模型处理者（例如私有部署、境内云、指定 SaaS）？是否要求不训练、零保留、加密和审计？
8. 是否允许经 AlphaX/AlphaBase 向种子用户返回单条、批量或历史序列？全市场筛选、CSV/JSON 下载和通用 Agent 调用是否额外收费或禁止？
9. PDB/SDB 的权利链、第三方披露/新闻内容的权利边界、纠错/删除同步 SLA、可用性 SLA、责任与赔偿边界是什么？
10. 合同终止后，原始数据、索引、向量、派生指标、图算法结果和审计记录应如何删除、脱敏、保留或迁移？

## 建议的采购与 Spike 顺序

1. **先要字段字典和许可条款样本。** 不购买“终端可见”权限来替代系统集成权。
2. **以 PDB + SDB + 公司主数据的 30 天受控试用作为验收包。** 试用须覆盖一个主题（光伏优先）、最少 10 个节点和 12 条关系，且允许脱敏的审计摘要留存。
3. **完成五项只读 Probe。** 主题解析、上下游边、公司映射、单边来源/时间、分页或增量；逐项记录 schema、耗时、限流和权限失败原因。
4. **先验权利、后接入。** 只有缓存/RAG/模型处理/展示/终止后处理均为书面确认，且真实样本来源完备率 ≥95%、实体解析率 ≥98%，才进入 Provider Adapter 的 ADR 和正式 Feature。
5. **设定回退。** 若 PDB/SDB API/MCP 无法交付，v0.5 只上线“行业分类 + 公告证据驱动的关系候选”，并明确标记为待验证事实；不以 LLM 或网页爬取补全产业关系。

## 证据与限制

- Wind PDB/SDB 官方产品页：<https://www.wind.com.cn/portal/zh/PDB/index.html>（2026-08-19 访问）。
- Wind Server API 官方页：<https://www.wind.com.cn/portal/zh/WDS/sapi.html>（2026-08-19 访问）。
- Wind 数据服务官方页：<https://www.wind.com.cn/mobile/WDS/zh.html>（2026-08-19 访问）。
- AIFin Market 官方页：<https://aifinmarket.wind.com.cn/>（2026-08-19 访问）；已登录目录核验结果另见 Spike 报告。
- 未获得 PDB/SDB 的 API 文档、MCP 工具合同、价格单或数据许可协议；本文不对其实际字段、调用额度、价格或权利作推定。
