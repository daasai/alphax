# Feature Specification: 证据图谱工厂 Spike

**Feature Branch**: `006-evidence-graph-factory-spike`  
**Created**: 2026-08-19  
**Status**: Approved for implementation

## User Scenarios & Testing

### User Story 1 - 扩展产业骨架而不伪造供应链事实

作为 AlphaBase 产品负责人，我可以看到 12–20 条主题的产业骨架及其版本、来源和覆盖状态，同时将公司披露关系与结构关系分开。

**Acceptance**：实验可从版本化 fixture 构建至少 12 条主题骨架；每个节点/边带来源和状态；无来源、无方向或候选公司关系不能作为 `confirmed` 输出。

### User Story 2 - 用现有授权验证公司覆盖批处理

作为研究运营人员，我可以在不采购新数据接口的前提下，按主题生成公司候选与主营产品覆盖，并在有已配置 Tushare 凭证时执行低频只读探针。

**Acceptance**：离线 fixture 可重放；实时探针只读取 `stock_company`、`index_member_all`、`fina_mainbz` 和 `anns_d` 的最小字段，并只保留字段完备度、行数、哈希和非敏感样本摘要。

### User Story 3 - 证明按需取证可控

作为种子用户，我可以针对一个公司/环节得到区分 `confirmed`、`candidate`、`missing` 的证据结果，而不是把模型或行业分类误称为客户/供应商关系。

**Acceptance**：实验输出每条关系的来源定位、期间、方向、复核状态；默认路径不下载全站文件、不建立通用爬虫 API、不储存未获允许的原始供应商响应。

## Requirements

- **FR-001**：在 `experiments/` 中建立完全隔离的图谱工厂验证器，不修改 AlphaBase 运行时、数据库 schema、MCP 或生产依赖。
- **FR-002**：建立至少 12 条主题骨架的可版本化 fixture，并将 `structural`、`disclosed`、`candidate` 三种关系状态建模为不同输出语义。
- **FR-003**：实现公司候选覆盖、关系准入、覆盖统计和确定性重放哈希。
- **FR-004**：实现一个可选的低频 Tushare 只读探针；无凭证、无权限或网络失败必须输出 `unverified`，不得伪造通过。
- **FR-005**：实时探针不得打印或持久化 token、完整原始响应、PDF 正文或可再分发的供应商数据。
- **FR-006**：输出 Spike 报告，说明范围、现金成本、数据/许可缺口、真实探针状态及“采用/暂缓”结论。

## Success Criteria

- **SC-001**：至少 12 条骨架、每条 8–15 个环节的 fixture 通过准入与重放测试。
- **SC-002**：候选公司/产品映射不能自动升级为公司供应链事实。
- **SC-003**：实时探针如可运行，四项数据集均记录可审计的状态和字段完备度；如不可运行，报告准确记录阻断原因。
- **SC-004**：新增外部现金采购为 0 元；所有依赖为标准库或现有工作区依赖。
- **SC-005**：实验测试、语法检查、`verify:changed` 和 Evidence Bundle 完成；既有基线失败须单独披露。

## Non-Goals

- 不采购或接入 PDB/SDB、iFinD、企业关系 API、爬虫代理或低价数据包。
- 不创建全市场供应链数据库、通用数据下载接口或面向用户的生产功能。
- 不下载/缓存完整公告库，不让 LLM 自动确认关系，不执行交易或投资建议。
