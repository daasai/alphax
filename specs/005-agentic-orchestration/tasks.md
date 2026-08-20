# 任务：Agentic Coding 模型路由与受控并行

## 执行波次

- Wave 0：T001–T004，Sol，规格/风险/契约收敛，只读或治理写入。
- Wave 1：T005–T008，Luna，只读调查与测试先行。
- Wave 2：T009–T016，Terra，唯一 writer 实施。
- Wave 3：T017–T020，Luna，只读验证与失败归类。
- Wave 4：T021–T023，Sol，跨域收敛和证据。

## Tasks

- [x] T001 固化 Feature spec、plan、tasks 与 C2 实施批准。
- [x] T002 建立模型选择的官方资料依据和非目标边界。
- [x] T003 定义任务画像、路由、调度、指标和兼容合同。
- [x] T004 建立隔离 `005-agentic-orchestration` Worktree。
- [x] T005 [P] 盘点 Feature 003 的任务宽度、门禁与交付时间证据。
- [x] T006 [P] 盘点 Managed DSH 004 的依赖、验证和人工等待证据。
- [x] T007 [P] 盘点 Industry Graph 004 的 Spike 状态与编号冲突。
- [x] T008 [P] 编写路由、调度、兼容、指标与身份失败测试。
- [x] T009 创建 `.agentic/orchestration-policy.json`。
- [x] T010 实现任务画像与模型路由纯逻辑及 `agentic:route`。
- [x] T011 实现依赖图、波次、单 writer 及 `agentic:schedule`。
- [x] T012 实现目标 Feature 身份唯一校验和历史冲突披露。
- [x] T013 实现 `agentic:metrics` 与不完整基线语义。
- [x] T014 实现 `verify:preflight` 和旧版 delivery.json 安全默认值。
- [x] T015 实现 allowlist 驱动的 `verify:task`。
- [x] T016 实现隔离 E2E 准备并前移 lint/typecheck。
- [x] T017 [P] 更新 `$alpha-deliver-feature` 的 route/schedule/preflight 顺序。
- [x] T018 [P] 扩展 Evidence Bundle 与 schema。
- [x] T019 [P] 更新 CI 和 package 稳定命令。
- [x] T020 [P] 生成三个历史样本的透明回溯基线。
- [x] T021 运行 agentic 单元/契约测试与 preflight。
- [x] T022 运行 `verify:changed -- 005-agentic-orchestration` 并生成 Evidence Bundle。
- [x] T023 收敛实际风险、限制和试点验收边界，并取得本地项目合并批准。

## Dependencies

`T001–T004 → T005–T008 → T009–T016 → T017–T020 → T021–T023`。同一 Wave 的 `[P]` 项只允许只读并行；所有仓库写入由单一 Terra writer 完成。
