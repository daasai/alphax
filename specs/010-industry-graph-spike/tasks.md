# 任务：AlphaBase 产业链图谱来源验证 Spike

**Input**: `spec.md`、`plan.md`、`research.md`、`data-model.md`、`contracts/`、`quickstart.md`

## Phase 1：隔离准备

- [ ] T001 创建隔离实验目录和忽略规则，禁止凭证、原始响应和输出入库：`experiments/industry-graph-spike/README.md`、`experiments/industry-graph-spike/.gitignore`
- [ ] T002 [P] 创建最小 Python 项目与固定开发依赖：`experiments/industry-graph-spike/pyproject.toml`
- [ ] T003 [P] 建立脱敏 fixture 与许可状态清单：`experiments/industry-graph-spike/tests/fixtures/solar-fixture.json`、`experiments/industry-graph-spike/tests/fixtures/permission-matrix.json`

## Phase 2：共享基础能力

- [ ] T004 定义契约、状态枚举与校验错误：`experiments/industry-graph-spike/src/industry_graph_spike/contracts.py`
- [ ] T005 [P] 实现非敏感 ProbeRun 审计记录：`experiments/industry-graph-spike/src/industry_graph_spike/probe_audit.py`
- [ ] T006 [P] 编写契约与审计的单元测试：`experiments/industry-graph-spike/tests/test_contracts.py`

## Phase 3：User Story 1 - 验证候选数据源是否可采用（P1）

**Goal**: 对五项探针生成不可伪造为“通过”的状态记录。

**Independent Test**: fixture 探针应输出五项能力的 `passed`、`failed` 或 `unverified`，并拒绝自然语言/缺字段数据。

- [ ] T007 [P] [US1] 编写探针结果与缺字段拒绝测试：`experiments/industry-graph-spike/tests/test_probe_audit.py`
- [ ] T008 [US1] 实现五项能力探针结果的加载与状态验证：`experiments/industry-graph-spike/src/industry_graph_spike/probe_audit.py`
- [ ] T009 [US1] 实现不保留原始响应的授权实时探针模板：`experiments/industry-graph-spike/src/industry_graph_spike/live_probe.py`

## Phase 4：User Story 2 - 审查关系数据的可追溯性（P2）

**Goal**: 将合规 fixture 规范化为来源受约束的关系图并支持两跳路径。

**Independent Test**: 无来源、无方向、不可解析实体的边被拒绝；相同 fixture 重放产生相同哈希。

- [ ] T010 [P] [US2] 编写规范化、质量门槛和重放测试：`experiments/industry-graph-spike/tests/test_normalize.py`、`experiments/industry-graph-spike/tests/test_replay.py`
- [ ] T011 [P] [US2] 编写两跳路径与拒绝边测试：`experiments/industry-graph-spike/tests/test_graph.py`
- [ ] T012 [US2] 实现节点、来源和关系的规范化及质量统计：`experiments/industry-graph-spike/src/industry_graph_spike/normalize.py`
- [ ] T013 [US2] 实现离线图构建、两跳查询和稳定哈希：`experiments/industry-graph-spike/src/industry_graph_spike/graph.py`

## Phase 5：User Story 4 - 体验 Spike 结论与图谱样本（P2）

**Goal**: 提供不联网、仅 fixture 的可交互体验入口。

**Independent Test**: Demo 显示关系、来源、五项探针和 `defer` 阻断原因；切换关系时不改变 fixture。

- [ ] T014 [P] [US4] 构建 Demo 的 fixture 导出与视图模型：`experiments/industry-graph-spike/demo/fixture-data.js`
- [ ] T015 [P] [US4] 创建可访问的静态界面与状态样式：`experiments/industry-graph-spike/demo/index.html`、`experiments/industry-graph-spike/demo/styles.css`
- [ ] T016 [US4] 实现节点选择、来源抽屉、两跳路径和采用结论的本地交互：`experiments/industry-graph-spike/demo/app.js`
- [ ] T017 [US4] 编写 Demo 使用说明与离线边界声明：`experiments/industry-graph-spike/demo/README.md`

## Phase 6：User Story 3 - 形成可审计的采用决策（P3）

**Goal**: 以五项能力、许可和质量门槛产出确定性采用结论。

**Independent Test**: 任一能力或许可未验证时，只能得到 `defer` 或 `reject`。

- [ ] T018 [P] [US3] 编写采用决策门槛测试：`experiments/industry-graph-spike/tests/test_decision.py`
- [ ] T019 [US3] 实现采用、暂缓和拒绝的确定性决策器：`experiments/industry-graph-spike/src/industry_graph_spike/decision.py`
- [ ] T020 [US3] 生成包含门槛、指标、限制与下一步的 Spike 报告：`experiments/industry-graph-spike/src/industry_graph_spike/report.py`

## Phase 7：收尾与证据

- [ ] T021 运行所有 fixture 测试及 quickstart 场景，并记录结果：`experiments/industry-graph-spike/README.md`
- [ ] T022 执行已授权的低频 Wind MCP 探针；无授权或无结构化契约时记录 `unverified`：`experiments/industry-graph-spike/output/`
- [ ] T023 更新 Feature 状态、验证记录和证据包：`specs/010-industry-graph-spike/delivery.json`、`artifacts/agentic/010-industry-graph-spike/`

## Dependencies & Execution Order

`T001–T006 → T007–T009 → T010–T013 → T014–T017 → T018–T020 → T021–T023`。

US1 和 US2 共享基础模型；US4 只依赖可导出的 fixture，可在 US2 稳定后开始；US3 依赖 US1/US2 的状态与质量结果。真实 MCP 探针始终最后执行，且不阻塞离线验证器与 Demo。

## MVP

先完成 T001–T013 与 T018–T020，获得可重放的 `defer` 决策；再完成 T014–T017 交付 Demo。任何真实 MCP 探针都不改变离线 MVP 的结论和安全边界。
