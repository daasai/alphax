# 探针结果契约

## 输入

每次 ProbeRun 使用以下受控元数据：

- `provider`: 固定为 `wind_aifin`
- `purpose`: `theme_resolution`、`industry_edges`、`company_mapping`、`provenance_freshness` 或 `incremental_access`
- `theme`: 默认“光伏”
- `run_mode`: `fixture` 或 `authorized_live`

凭证、原始请求内容和未经许可的原始响应均不属于输入契约。

## 输出

```json
{
  "probe_id": "string",
  "purpose": "industry_edges",
  "outcome": "passed|failed|unverified",
  "observed_fields": ["string"],
  "permission_state": "confirmed|unknown|denied",
  "quota_state": "available|limited|exhausted|unknown",
  "source_refs": ["SourceRef"],
  "relations": ["RelationVersion"],
  "limitations": ["string"]
}
```

`authorized_live` 的输出只有在 `permission_state=confirmed` 且证据定位存在时，才可进入允许持久化的规范化样本。否则仅允许写入字段摘要、哈希和失败状态。

## 采用决策规则

`adopt` 必须同时满足：五个 purpose 均 `passed`；许可覆盖缓存、索引、模型检索、展示/导出和终止后处置；来源完备率 ≥95%；实体可解析率 ≥98%；同一 fixture 输入可重放。其他任一组合只能输出 `defer` 或 `reject`。
