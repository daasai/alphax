# 数据模型：产业链图谱来源验证 Spike

## ProbeRun

| 字段 | 含义 | 规则 |
|---|---|---|
| `probe_id` | 探针唯一标识 | 不复用 |
| `purpose` | 五项能力之一 | 必填 |
| `provider` | 候选来源 | 当前仅 `wind_aifin` |
| `started_at` | 开始时间 | ISO 8601 |
| `outcome` | `passed` / `failed` / `unverified` | 必填 |
| `field_summary` | 已返回字段名集合 | 不含原始内容 |
| `permission_state` | 授权状态 | 必填 |
| `quota_state` | 额度/限流状态 | 必填 |

## IndustryNode

| 字段 | 含义 | 规则 |
|---|---|---|
| `node_id` | 规范化标识 | 同一来源内唯一 |
| `node_type` | `industry` / `product` / `company` | 必填 |
| `name` | 标准名称 | 必填 |
| `provider_id` | 来源标识 | 可空但须标明原因 |
| `resolution_state` | `resolved` / `ambiguous` / `unresolved` | 非 `resolved` 不参与路径 |

## SourceRef

| 字段 | 含义 | 规则 |
|---|---|---|
| `source_id` | 来源标识 | 必填 |
| `provider` | 数据供应商 | 必填 |
| `source_locator` | 可定位来源 | 必填 |
| `retrieved_at` | 获取时间 | 必填 |
| `published_or_updated_at` | 披露/更新时间 | 缺失则显式 `unknown` |
| `retention_state` | 数据保留权利 | 必填 |

## RelationVersion

| 字段 | 含义 | 规则 |
|---|---|---|
| `relation_id` | 关系版本标识 | 对输入稳定 |
| `from_node_id` / `to_node_id` | 有方向关系 | 均须解析成功 |
| `relation_type` | `upstream_of` / `company_in_industry` / `disclosed_supplier_of` / `disclosed_customer_of` | 必填 |
| `source_ref_id` | 证据引用 | 必填 |
| `valid_from` / `valid_to` | 有效期 | 未知时显式标记 |
| `status` | `observed` / `accepted` / `conflict` / `rejected` | 仅 `accepted` 进入最终图 |

## ChangeSet 与 AdoptionDecision

`ChangeSet` 记录两个可比 ProbeRun 间的新增、删除、变化或不可比较项。`AdoptionDecision` 汇总五项能力、许可、质量和重放门槛；任何一项未通过或未验证，决策不得为 `adopt`。
