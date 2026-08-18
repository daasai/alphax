# 任务：V3 P0 Agent 到工作台黄金路径

**输入**：`/specs/003-v3-agent-workbench-loop/` 下的设计文档

**前置文档**：plan.md、spec.md、research.md、data-model.md、contracts/、quickstart.md

**测试原则**：本 Feature 强制测试先行，覆盖单元、契约、金融权威、用户隔离、无障碍、视觉和 E2E。每个用户故事的目标测试必须先因能力尚未实现而失败，再连续通过两次。

## 格式：`[ID] [P?] [Story] 任务说明`

- **[P]**：文件不同且不依赖未完成任务，可并行。
- **[Story]**：映射到可独立验收的用户故事。
- 每项任务均包含准确路径和需求 ID。

## 阶段 1：审批与隔离环境

**目的**：在改动源码前固化产品/架构决定，建立隔离 C2 Worktree。

- [x] T001 由产品与架构负责人逐项评审 `specs/003-v3-agent-workbench-loop/checklists/v3-product.md`，记录需求质量决定，且不得把勾选等同于实现完成。
- [x] T002 获得 `docs/adr/0008-controlled-generative-ui-contract.md` 的人工批准，仅将状态改为 Accepted，并在 `specs/003-v3-agent-workbench-loop/delivery.json` 记录 `approvals.adr0008`。
- [x] T003 运行 `npm run agentic:context -- 003-v3-agent-workbench-loop` 与 `npm run agentic:risk -- 003-v3-agent-workbench-loop`，确认有效风险为 C2，并写入 `specs/003-v3-agent-workbench-loop/delivery.json`。
- [x] T004 在修改 Schema 或产品源码前，将明确的 C2 实施批准记录到 `specs/003-v3-agent-workbench-loop/delivery.json`。
- [x] T005 运行 `npm run agentic:workspace -- 003-v3-agent-workbench-loop -- --create` 创建隔离 Worktree，并按 `specs/003-v3-agent-workbench-loop/quickstart.md` 验证本地 Fixture 数据库。

**检查点**：T001–T005 全部完成前，不得开始实现。

---

## 阶段 2：基础契约与红灯证据

**目的**：建立三个用户故事共用的闭合契约、失败证据和架构护栏。

- [x] T006 [P] 在 `packages/alphax/lib/genui/contracts.ts` 增加闭合的 `GenerativeAnswer`、StreamEvent、ComponentNode、SemanticAction 和 ErrorCode Zod schema（FR-006、FR-008、FR-010）。
- [x] T007 [P] 在 `packages/alphax/lib/genui/types.ts` 增加 ComponentDefinition/金融引用接口，并在 `packages/alphabase/src/domain/types.ts` 增加不含用户态的 ETF 比较契约（FR-005–FR-008）。
- [x] T008 [P] 在 `packages/alphax/tests/genui-contract.test.ts` 增加先失败的格式错误组件、未知动作、可执行 payload 和 fallback 契约测试（FR-008、FR-010、SC-008）。
- [x] T009 [P] 在 `packages/alphax/tests/v3-security-boundaries.test.ts` 增加先失败的用户所有权、权威写入、Advisory 文案和交易动作禁用测试（FR-024、FR-027、FR-028）。
- [x] T010 在 `packages/alphax/.dependency-cruiser.cjs` 增加禁止 `components/genui` 导入 Prisma、AlphaBase Provider 或模型 SDK 的架构规则，并用 `packages/alphax/tests/architecture-v3.test.ts` 证明规则生效（FR-005、FR-008、FR-028）。
- [x] T011 运行新增目标测试，并把预期红灯原因和产物路径记录到 `specs/003-v3-agent-workbench-loop/red-evidence.md`。

**检查点**：测试只因目标能力尚未实现而失败，安全与架构边界已可执行。

---

## 阶段 3：用户故事 1——可交互金融答案（优先级 P1）🎯 MVP

**目标**：新用户进入极简 Alpha Agent，通过受控组件比较两只 Fixture ETF，修改参数并检查证据。

**独立测试**：使用全新认证用户完成 ETF 比较与重算，不进入传统固定页面；逐项核对 AlphaBase，并验证错误输出安全降级。

### 用户故事 1 测试

- [x] T012 [P] [US1] 在 `packages/alphabase/tests/etfComparison.test.ts` 增加先失败的收益、风险、回撤、暴露精确值及 partial/stale 测试（FR-004、FR-005、SC-002）。
- [x] T013 [P] [US1] 在 `packages/alphax/tests/agent-answer-contract.test.ts` 增加先失败的 Stream 顺序、schema 和不可变重算契约测试（FR-006、FR-009–FR-011）。
- [x] T014 [P] [US1] 在 `packages/alphax/tests/genui-registry.test.tsx` 增加先失败的注册表、正式值引用和可访问 fallback 测试（FR-005、FR-007–FR-011、FR-029、SC-008）。
- [x] T015 [US1] 在 `packages/alphax/e2e/v3-agent-answer.spec.ts` 增加先失败的 V3 冷启动、Stream、键盘控件、证据检查、焦点保持与重算路径（FR-001–FR-011、FR-029、SC-001–SC-003、SC-009）。

### 用户故事 1 实现

- [x] T016 [P] [US1] 向 `packages/alphabase/src/market/fixtureAdapter.ts` 与 `packages/alphax/fixtures/market/` 增加两只 ETF、基准序列、暴露事实、来源和确定性 as-of 快照（FR-004、FR-005、FR-025）。
- [x] T017 [P] [US1] 在 `packages/alphabase/src/analytics/etfComparison.ts` 实现纯 ETF 比较算法和版本化方法（FR-005、SC-002）。
- [x] T018 [US1] 通过 `packages/alphabase/src/client.ts` 与 `packages/alphax/lib/alphabase/client.ts` 暴露 provider-neutral ETF 比较，返回 Fact、Source、Warning 和 ResultBlock，且不传入用户/产品状态（FR-004、FR-005）。
- [x] T019 [P] [US1] 在 `packages/alphax/lib/genui/registry.ts` 实现闭合 P0 组件注册表和语义动作白名单（FR-007、FR-008、FR-012）。
- [x] T020 [US1] 在 `packages/alphax/lib/agent/composeAnswer.ts` 与 `packages/alphax/lib/genui/validate.ts` 实现 AlphaBase Result 到 GenerativeAnswer 的映射、金融引用校验和 fallback（FR-005–FR-011、FR-028）。
- [x] T021 [US1] 在 `packages/alphax/prisma/schema.prisma` 与 `packages/alphax/prisma/migrations/*_add_user_agent_artifact/` 增加一用户一 UserAgent、不可变 AgentArtifact 及可逆 migration（FR-001、FR-009、FR-024、FR-028）。
- [x] T022 [US1] 在 `packages/alphax/app/api/agent/answers/route.ts` 与 `packages/alphax/app/api/agent/answers/[id]/recompute/route.ts` 实现有序 NDJSON 事件和不可变重算（FR-006、FR-009、FR-010）。
- [x] T023 [P] [US1] 在 `packages/alphax/components/genui/` 实现指标、序列、暴露、证据、参数 Renderer 及 loading/partial/stale/conflict/failed 状态（FR-007、FR-010、FR-011）。
- [x] T024 [P] [US1] 在 `packages/alphax/components/agent/AgentAnswer.tsx` 与 `packages/alphax/lib/agent/streamClient.ts` 实现 Stream 顺序协调、合并式 live-region 播报、焦点保持和可访问 fallback（FR-006、FR-029、SC-003、SC-009）。
- [x] T025 [US1] 在 `packages/alphax/app/agent/page.tsx` 与 `packages/alphax/components/agent/AgentHome.tsx` 实现极简 Agent 冷启动和直接提问/模板入口（FR-001–FR-004）。
- [x] T026 [US1] 修改 `packages/alphax/app/page.tsx`、`packages/alphax/components/shell/Sidebar.tsx` 与 `packages/alphax/components/shell/MobileBottomNav.tsx`，使新用户进入 V3 Agent 和渐进导航，同时保留传统路由可直达（FR-001–FR-003、FR-017）。
- [x] T027 [US1] 连续两次运行金融、契约、安全、无障碍和 `v3-agent-answer.spec.ts`，将数量、耗时和产物写入 `specs/003-v3-agent-workbench-loop/us1-evidence.md`（SC-001–SC-003、SC-008–SC-010）。
- [x] T028 [US1] 在 `specs/003-v3-agent-workbench-loop/visual-decisions.md` 准备 `/agent` expected/actual/diff；只有逐页明确批准后才更新 Snapshot（FR-026、SC-009）。

**检查点**：即使尚未保存工作台，US1 也构成可演示 V3 MVP。

---

## 阶段 4：用户故事 2——保存长期个人工作台（优先级 P2）

**目标**：选择三个组件，检查非权威 Proposal，明确提交工作台，并在重新登录后从渐进左栏恢复。

**独立测试**：预置有效的当前用户 AgentArtifact，保存“ETF 配置实验室”，重新认证后验证稳定 Definition 和引用语义。

### 用户故事 2 测试

- [x] T029 [P] [US2] 在 `packages/alphax/tests/workbench-commit.test.ts` 增加先失败的 Proposal 过期/取消、确认、幂等和同名测试（FR-012–FR-016、FR-028）。
- [x] T030 [P] [US2] 在 `packages/alphax/tests/workbench-isolation.test.ts` 增加先失败的跨用户 Artifact、Proposal 和 Workbench 访问测试（FR-024、FR-028）。
- [x] T031 [US2] 在 `packages/alphax/e2e/v3-workbench-save.spec.ts` 增加先失败的组件选择、键盘路径、契约确认、渐进左栏和后续会话恢复（FR-012–FR-017、FR-029、SC-004–SC-005）。

### 用户故事 2 实现

- [x] T032 [US2] 在 `packages/alphax/prisma/schema.prisma` 与 `packages/alphax/prisma/migrations/*_add_workbench_definitions/` 增加 WorkbenchProposal、Workbench、WorkbenchVersion、WorkbenchComponentRef、状态/过期/幂等约束及可逆 migration（FR-013–FR-016、FR-024）。
- [x] T033 [P] [US2] 在 `packages/alphax/components/genui/ComponentSelection.tsx` 实现可键盘操作的组件选择和依赖披露（FR-012、FR-016、FR-029）。
- [x] T034 [US2] 在 `packages/alphax/lib/workbenches/propose.ts` 与 `packages/alphax/app/api/workbench-proposals/route.ts` 实现 owner-scoped 非权威 Proposal、过期和取消校验（FR-013、FR-014、FR-024）。
- [x] T035 [US2] 在 `packages/alphax/lib/workbenches/commit.ts` 与 `packages/alphax/app/api/workbenches/route.ts` 实现事务确认、幂等和 Activity Commit（FR-014–FR-016、FR-028）。
- [x] T036 [P] [US2] 在 `packages/alphax/components/workbenches/WorkbenchProposalDialog.tsx` 实现名称、上下文、引用、更新和通知策略确认（FR-013、FR-014、FR-029）。
- [x] T037 [US2] 在 `packages/alphax/app/api/workbenches/[id]/route.ts`、`packages/alphax/app/workbenches/[id]/page.tsx` 和 `packages/alphax/components/workbenches/WorkbenchView.tsx` 实现 owner-scoped 投影和稳定工作台（FR-015、FR-016）。
- [x] T038 [US2] 在 `packages/alphax/components/shell/Sidebar.tsx` 通过 owner-scoped 数据渐进显示“我的工作台”和稳定入口（FR-017）。
- [x] T039 [US2] 连续两次运行 Workbench 契约、隔离、无障碍和 `v3-workbench-save.spec.ts`，写入 `specs/003-v3-agent-workbench-loop/us2-evidence.md`（SC-004、SC-005、SC-009、SC-010）。
- [x] T040 [US2] 在 `specs/003-v3-agent-workbench-loop/visual-decisions.md` 分别记录 Proposal 与 Workbench 视觉决定，只更新单独获批的 Snapshot（FR-026、SC-009）。

**检查点**：US2 形成用户批准的个人微型应用，取消/过期不产生长期义务。

---

## 阶段 5：用户故事 3——自动刷新与聚合 Inbox（优先级 P3）

**目标**：一个规范事件刷新两个工作台，记录不可变结果，并生成最多一条含两个 Impact 的 InboxItem。

**独立测试**：预置两个工作台，注入并重放同一 Fixture 事件；验证两个 Run、计算复用、一条 Inbox、两个 Impact 和零重复。

### 用户故事 3 测试

- [x] T041 [P] [US3] 在 `packages/alphax/tests/source-event.test.ts` 增加先失败的重复、冲突和乱序 SourceEvent 测试（FR-018、SC-007）。
- [x] T042 [P] [US3] 在 `packages/alphax/tests/workbench-update.test.ts` 增加先失败的依赖解析、计算复用、撤销授权、partial/failed 和最近成功状态测试（FR-019、FR-022）。
- [x] T043 [P] [US3] 在 `packages/alphax/tests/inbox-router.test.ts` 增加先失败的 Materiality、Activity-only 和 one-item/many-impact 测试（FR-020–FR-023、SC-006）。
- [x] T044 [P] [US3] 在 `packages/alphax/tests/inbox-isolation.test.ts` 增加先失败的跨用户 Event、Run、Inbox 投影测试（FR-024、FR-028）。
- [x] T045 [US3] 在 `packages/alphax/e2e/v3-update-inbox.spec.ts` 增加先失败的 Fixture Event、两个工作台刷新和一条可解释 Inbox 详情路径（FR-018–FR-025、FR-029、SC-006–SC-010）。

### 用户故事 3 实现

- [x] T046 [US3] 在 `packages/alphax/prisma/schema.prisma` 与 `packages/alphax/prisma/migrations/*_add_workbench_control_plane/` 增加 SourceEvent、WorkbenchRun、InboxItem、WorkbenchImpact、ActivityEvent 及唯一性/索引（FR-018–FR-024）。
- [x] T047 [P] [US3] 在 `packages/alphax/lib/workbenches/sourceEvents.ts` 实现规范化、去重、乱序和冲突处理（FR-018）。
- [x] T048 [US3] 在 `packages/alphax/lib/workbenches/updateEngine.ts` 实现 owner-scoped 依赖解析、兼容计算合并、授权复核、不可变 Run 和最近成功状态（FR-019、FR-022、FR-024）。
- [x] T049 [US3] 在 `packages/alphax/lib/inbox/router.ts` 实现 Materiality、Activity 投影和唯一聚合 Inbox 路由（FR-020–FR-023）。
- [x] T050 [US3] 在 `packages/alphax/app/api/test/source-events/route.ts` 增加仅 Fixture + test auth 可用的事件 Adapter，其他环境确定性拒绝（FR-018、FR-025）。
- [x] T051 [P] [US3] 在 `packages/alphax/app/api/inbox/route.ts` 与 `packages/alphax/app/api/inbox/[id]/route.ts` 实现 owner-scoped Inbox 列表与详情（FR-020、FR-023、FR-024）。
- [x] T052 [P] [US3] 在 `packages/alphax/app/inbox/page.tsx`、`packages/alphax/components/inbox/InboxList.tsx` 和 `packages/alphax/components/inbox/InboxDetail.tsx` 实现渐进导航、列表和可访问影响详情（FR-020–FR-023、FR-029）。
- [x] T053 [US3] 连续两次运行 Event、Update、Inbox、隔离、无障碍和 `v3-update-inbox.spec.ts`，写入 `specs/003-v3-agent-workbench-loop/us3-evidence.md`（SC-006–SC-010）。
- [x] T054 [US3] 在 `specs/003-v3-agent-workbench-loop/visual-decisions.md` 准备 `/inbox` 视觉证据，只有逐页批准后更新 Snapshot（FR-026、SC-009）。

**检查点**：Fixture 模式下完成 PRD V3 黄金路径和共享控制面。

---

## 阶段 6：收敛与证据

- [x] T055 从全新确定性 Fixture 状态连续运行完整 V3 黄金路径两次，保持 retry/skip/外网关闭，并写入 `specs/003-v3-agent-workbench-loop/golden-path-evidence.md`（SC-010）。
- [x] T056 运行受影响的传统 E2E，证明保留路由未回归；Feature 002 继承的视觉限制写入 `specs/003-v3-agent-workbench-loop/golden-path-evidence.md`。
- [x] T057 运行 `npm run verify:changed -- 003-v3-agent-workbench-loop` 与 `npm run verify:full`，确认架构、lint、TypeScript 基线不增长，并将产物写入 `artifacts/agentic/003-v3-agent-workbench-loop/`。
- [x] T058 执行 `specs/003-v3-agent-workbench-loop/quickstart.md` 的全部验证路径，只修正文档漂移，不改变已批准行为。
- [x] T059 运行 `npm run agentic:evidence -- 003-v3-agent-workbench-loop`，确认 Evidence 包含 ADR/实施/视觉批准、migration/rollback、金融精确性、用户隔离、限制和双轮结果。
- [x] T060 完成 Spec Kit Converge，在 `specs/003-v3-agent-workbench-loop/delivery.json` 获得独立 C2 合并批准后，才运行 `npm run agentic:close -- 003-v3-agent-workbench-loop`。

## 依赖顺序

- 阶段 1 阻塞所有实现；阶段 2 阻塞所有用户故事。
- US1 先产生受控 Artifact/组件契约；US2 可使用独立 Fixture Artifact 验收；US3 可使用独立 Fixture Workbench 验收。
- 任一视觉决定为 deferred 时，Feature 保持未收敛。

## 可并行项

- T006–T009 可并行，T010–T011 随后执行。
- US1 的金融、Stream、Renderer 测试可并行。
- US2 的 Commit 与隔离测试可并行。
- US3 的 Event、Update、Inbox、隔离测试可并行。
- 触碰 `Sidebar.tsx`、Prisma Schema 和共享 Contract 的任务保持串行。

## 实施策略

1. 审批和隔离环境完成后再转移 C2 实施责任。
2. 先交付 US1 并单独评审视觉。
3. 再增加明确工作台 Commit。
4. 最后增加共享 Event/Inbox 控制面。
5. 本 Feature 不安装 OpenUI、不建设生产调度、不退役传统路由。

## 格式校验

全部 60 项任务使用连续 ID、准确路径、用户故事标签和明确审批/证据检查点。

## Phase 8: Convergence

- [x] T061 在 Generative UI 契约、Renderer 与测试中补齐 `partial`、`stale`、`conflict`、`failed` 的组件级呈现、安全降级和证据可追溯，并验证未知/格式错误组件保持同等关键信息，依据 FR-010、SC-008、Constitution II（partial）。
- [x] T062 为 SourceEvent 增加按规范事件时间识别乱序投递的确定性策略与测试，确保乱序不会静默覆盖新状态，依据 FR-018、SC-007（partial）。
- [x] T063 为更新引擎实现并持久化版本化 WorkbenchRun、兼容计算复用、失败诊断、最近成功状态、重试与回滚引用，并增加确定性测试，依据 FR-019、FR-022、SC-007、Constitution V（partial）。
- [x] T064 实现非重要事件仅写入 Activity/工作台历史且不创建 InboxItem 的路径、持久化投影与测试，依据 FR-021（missing）。
- [x] T065 增加 owner-scoped Inbox 详情页面和浏览器验收，展示事件、多个影响、前后结果、证据、版本与非交易处理动作，依据 FR-023、FR-024、FR-027、FR-029（partial）。
- [x] T066 增加重新认证后的工作台恢复浏览器测试，精确校验结构、引用语义、参数、版本标识和布局稳定性，依据 SC-005（missing）。
- [x] T067 在确定性本地黄金路径中加入首个有效反馈不超过 2 秒、Fixture 比较完成不超过 10 秒的机器断言，并保留零 retry/skip 约束，依据 SC-003、SC-010（partial）。
