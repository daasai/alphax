# 实施计划：AlphaBase 产业链图谱来源验证 Spike

**Branch**: `010-industry-graph-spike` | **Date**: 2026-08-18 | **Spec**: [spec.md](./spec.md)

## Summary

在独立实验目录中完成一套“证据约束的 Canonical Graph”验证器。它以 Wind AIFin Market 为待验证的单一来源候选，先证明结构化能力、数据权利和可重放性，再用允许保留的最小样本进行关系质量与两跳路径验证，最后输出可审计的采用决策。它不向 AlphaBase 正式包、用户接口或生产存储引入任何能力。

## Technical Context

**Language/Version**: Python 3.11+（仅隔离虚拟环境）  
**Primary Dependencies**: NetworkX（离线分析）；标准库（输入校验、哈希、CSV/JSON）  
**Storage**: 隔离实验目录中的脱敏规范化样本、探针清单与结果摘要；不得保存未获许可的原始第三方响应  
**Testing**: pytest；静态 fixture 的单元测试与端到端重放测试  
**Target Platform**: 开发者本机，默认离线 fixture；可选的已授权只读 MCP 探针  
**Project Type**: 一次性、可复跑的研究 Spike  
**Performance Goals**: 最小样本（至少 10 节点/12 边）在 5 秒内完成规范化、图构建及两跳查询  
**Constraints**: 无生产依赖、无凭证落盘、无账户申请/付费、无原始响应默认缓存、无线上服务  
**Scale/Scope**: 一个主题；一个候选主来源；五项能力探针；一份采用决策包

## Constitution Check

| 原则 | 计划检查 | 结论 |
|---|---|---|
| I. 可观察纵切片 | 一次 Spike 产生可复核的采用或否决结论 | 通过 |
| II. 确定性金融权威 | 不计算或推断金融数值；关系均附来源和状态 | 通过 |
| III. 系统与安全边界 | 仅实验目录；凭证和生产数据不进入工作区 | 通过 |
| IV. 规格与可追溯性 | Feature、需求、计划、任务与证据包均入库 | 通过 |
| V. 机器证据 | fixture 测试、重放哈希及门槛报告为完成依据 | 通过 |
| VI. 小而可逆 | 新增目录可整体删除；不改 schema/生产依赖 | 通过 |

**风险预判**: C2。虽然不触及生产，但会引入实验依赖并可访问外部金融数据源；在风险脚本确认后，实施前须保留用户批准记录。

## Project Structure

```text
experiments/industry-graph-spike/
├── README.md
├── pyproject.toml
├── src/industry_graph_spike/
│   ├── contracts.py
│   ├── normalize.py
│   ├── graph.py
│   ├── probe_audit.py
│   └── decision.py
├── tests/
│   ├── fixtures/
│   ├── test_normalize.py
│   ├── test_graph.py
│   └── test_replay.py
└── output/                  # ignored；仅本机结果

experiments/industry-graph-spike/demo/
├── index.html                # 仅 fixture 的交互入口
├── app.js                    # 图谱、状态与结论的本地交互
└── styles.css

specs/010-industry-graph-spike/
├── research.md
├── data-model.md
├── contracts/
│   └── probe-result-contract.md
└── quickstart.md
```

**Structure Decision**: 实验代码和静态 Demo 与 AlphaBase 正式包完全平级隔离。正式包不会 import 实验代码；Demo 不调用网络；未来若采纳，必须新建 Feature 和 ADR 后重新设计正式 adapter。

## Complexity Tracking

无宪法例外。
