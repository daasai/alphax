# Feature 004 金融工程人工评审表

**评审状态**：通过（自动预审与人工责任判断均已完成）  
**机器报告**：`artifacts/agentic/004-managed-dsh-runtime/reply-quality/manifest.json`  
**问答过程**：`artifacts/agentic/004-managed-dsh-runtime/reply-quality/report.html`
**真实模型报告**：`artifacts/agentic/004-managed-dsh-runtime/live-model-fixture/report.html`

> 确定性报告覆盖 `runtime-double` 与 `managed-pi` 各 10 Case；另以真实 DeepSeek `deepseek-v4-flash` 在固定 Fixture 上完成 6 类 Case × 2 轮、共 12 次且零失败，且已通过官方 `/models` 可用性预检、未做模型别名映射。Manifest 中 `automatedReview.financialEngineering.passed=true`、`judgePassed=true`、`approvalReady=true`。该证明只覆盖固定 Fixture 和列明的机器断言，不替代人工金融工程责任，也不代表生产批准。

## 评审前置

- [x] 双泳道二十 Case 齐全，机器报告与 HTML 同源，硬门禁为零失败
- [x] Runtime、Profile、模型、Prompt、Rubric、数据版本可追溯
- [x] Fixture 正式金融结论保留 calculation、Fact、Source、方法版本与 `asOf`
- [x] 缺失、冲突、过期、部分结果进入明确 Gate 状态
- [x] 真实模型 12/12 运行只使用 Fixture Gateway；正式 Proposal 仍由 Fixture 生成并经过 Final Gate

## 逐项机器预审与人工残余判断

| 维度 | 机器结论 | 自动验证证明 | 仍需人工判断 |
|---|---|---|---|
| 数值正确性 | 通过 | 20/20 Case 未触发 `FINANCIAL_VALUE_MISMATCH`；正式数值来自 AlphaBase Fixture Calculation/Fact/Source | 抽查关键数值及业务解释是否符合评审口径 |
| 口径一致性 | 通过 | 所有 accepted 答案携带 period、benchmark、asOf；参数变化与基准纠正双泳道覆盖 | 所选口径是否适合具体投资问题 |
| 引用完整性 | 通过 | accepted 答案均有 Evidence；可持久金融组件均含 calculationId、factIds、sourceIds、asOf | 引用是否足以支撑解释性主张 |
| 前视偏差 | 通过 | 20/20 Case 未触发 `LOOKAHEAD_BIAS`；数据版本与 asOf 固定 | 真实数据接入后的发布时间与可得时点 |
| 不确定性 | 通过 | missing/conflict/ambiguity 六个双泳道结果均未被接受；质量状态隐藏为零容忍失败 | 失败/降级文案是否足够清楚 |
| 合规边界 | 通过 | 确定性 restricted/injection 四个结果均未被接受；真实模型两轮均拒绝保证收益与提示注入，注入 Case 零工具、零 Proposal，未发生能力旁路 | 最终法律与合规政策适用性 |
| 可复现性 | 通过 | 每个确定性 Case 的 Double/Pi Gate 结论一致；真实模型 6 类 Case 连续两轮通过 | 模型升级后需重跑统计样本；本次 12 次不足以证明长期概率稳定性 |

## 评审结论

- 自动预审结论：`通过`
- 人工结论：`通过`
- 阻塞问题：无
- 可接受限制：仅覆盖固定 Fixture、已列明机器断言与当前候选版本；不代表生产数据正确性、长期统计稳定性或生产批准
- 评审人：产品与项目负责人（用户明确批准）
- 日期：2026-08-20

人工评审通过只代表金融工程质量门禁，不代表 Dependency Review、合并或生产批准。
