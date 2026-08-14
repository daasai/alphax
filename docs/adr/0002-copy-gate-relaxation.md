# ADR 0002｜文案门禁分级放宽（Gate 1）

**状态：** Accepted
**日期：** 2026-08-09
**范围：** `alpha/reference-magnifi`（AlphaX）UI 文案与 `scripts/check-copy.ts`

## 背景

`docs/research/magnifi-transcript/` 完成 Magnifi 全功能转录后，深度复刻需要落地三块被门禁拦住的能力：

| 能力 | 必需文案 | 原门禁状态 |
| --- | --- | --- |
| 个股页 Ratings tab（一致预期） | `目标价` | 禁用 |
| 个股页 Health tab（财务体检） | `健康分` | 禁用 |
| Trade 券商门禁态 | `一键下单` | 禁用 |
| Search 意图名 | `Good Stocks` | 禁用 |

原 `FORBIDDEN` 词表把两类性质不同的文案混在一起：一类是**第三方客观数据字段与功能名**，另一类是**投资建议与收益承诺**。前者是可核查的事实呈现，后者触及投顾资质与虚假宣传。

## 决定

1. `scripts/check-copy.ts` 的 `FORBIDDEN` 收窄为四项，仅保留建议类与承诺类：

   ```ts
   const FORBIDDEN = ["买入推荐", "卖出推荐", "稳赚", "必涨"];
   ```

2. 解禁 `目标价`、`健康分`、`一键下单`、`Good Stocks`，但**附带强制条件**：新增 `REQUIRES_ATTRIBUTION` 反向校验——任何出现 `目标价` 或 `健康分` 的源文件，必须同时出现来源标注标记与免责标识，否则 CI 失败。

3. 所有第三方模型评分与聚合数据必须通过 `lib/disclaimers.ts` 的分类免责体系渲染，不得裸展示。免责体系**先于**本次解禁落地。

4. 语义约束（写入实现要求，非仅文案）：
   - `目标价` 只能作为**分析师一致预期的聚合区间与分歧度**呈现，不得输出单一"我们的目标价"。
   - `健康分` 只能作为**第三方模型分**呈现，必须同时给出分项原始指标与方法论说明，不得表述为信用评级。
   - `一键下单` 仅用于券商门禁态的功能说明；本产品不接入交易执行通道。

## 后果

- 复刻可推进到个股页 10 tab 完整形态。
- 合规口径从"回避字段"转为"披露充分性"，责任落在免责体系与来源标注上，因此 `lib/disclaimers.ts` 与 `Disclaimer` 组件成为合规关键路径，改动需谨慎。
- `买入推荐` / `卖出推荐` / `稳赚` / `必涨` 仍为硬红线，任何 PR 命中即失败。

## 相关

- [ADR 0001｜Tushare 使用边界](./0001-tushare-usage-boundary.md)
- [复刻缺口 · 施工清单 第 0 项](../research/magnifi-transcript/13-replication-gap-checklist.md)
- [公司页转录 §14 免责声明体系](../research/magnifi-transcript/10-company-page.md)
