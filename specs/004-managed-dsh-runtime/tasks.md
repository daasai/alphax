# 任务：受控 Agent Runtime 闭环

## 阶段 1：依赖与基线

- [x] T001 在 `specs/004-managed-dsh-runtime/dependency-review.md` 核验并记录 DSH 官方 package、commit、integrity、许可证、SBOM、上游门禁与升级策略
- [x] T002 [CANCELLED by ADR 0010] 不将 DSH 依赖写入 Alpha 根 `package.json` 或 lockfile
- [x] T003 [P] 在 `packages/alphax/lib/runtime/contracts.ts` 定义 RunEnvelope、RuntimeRun/Event、Proposal 和稳定错误合同
- [x] T004 [P] 在 `packages/alphax/lib/runtime/profile.ts` 定义只读 CuratedProfile、Plugin allowlist、完整性与撤销合同
- [x] T005 在 `specs/004-managed-dsh-runtime/delivery.json` 记录 Dependency Review、实施批准和实际风险状态

## 阶段 2：共同基础

- [x] T006 [P] 为 Runtime 合同编写失败优先测试 `packages/alphax/tests/runtime/contracts.test.ts`
- [x] T007 [P] 为事件重复、乱序和冲突编写属性测试 `packages/alphax/tests/runtime/event-ordering.test.ts`
- [x] T008 在 `packages/alphax/lib/runtime/runtimeDouble.ts` 实现协议同构 Double 与确定性故障注入
- [x] T009 在 `packages/alphax/lib/runtime/eventProjector.ts` 实现有序事件、幂等重放与冲突失败关闭
- [x] T010 在 `packages/alphax/lib/runtime/agentRuntime.ts` 将现有接口升级为 submit/events/cancel/recover，保持 Feature 003 兼容 Adapter

## 阶段 3：用户故事 1——受控深研究运行时

**独立测试**：真实 DSH 在只读 Profile 下完成 ETF Case，动态改变工具路径，Proposal 经 Gate 投影到现有 UI。

- [x] T011 [P] [US1] 在 `packages/alphax/tests/gateway/financial-tool-gateway.test.ts` 编写授权范围、对象、截点、预算和幂等合同测试
- [x] T012 [P] [US1] 在 `packages/alphax/tests/final-gate/proposal-gate.test.ts` 编写金融引用、来源、UI Schema、质量状态与合规失败测试
- [x] T013 [US1] 在 `packages/alphax/lib/gateway/policy.ts` 实现服务端 ToolGrant 判定和稳定拒绝码
- [x] T014 [US1] 在 `packages/alphax/lib/gateway/financialToolGateway.ts` 代理 AlphaBase 只读工具并返回最小结果/引用
- [x] T015 [US1] 在 `packages/alphax/lib/gateway/audit.ts` 实现脱敏调用审计和幂等回执
- [x] T016 [US1] 在 `packages/alphax/lib/final-gate/evaluateProposal.ts` 实现逐规则 accepted/degraded/rejected 决策
- [x] T017 [CANCELLED by ADR 0010] 不实现正式 `managedDshRuntime.ts`
- [x] T018 [CANCELLED by ADR 0010] 不实现 DSH `alpha-readonly` Profile
- [x] T019 [US1] 在 `packages/alphax/app/api/agent/answers/route.ts` 接入 Runtime 选择与 Final Gate，保持既有流协议
- [x] T020 [CANCELLED by ADR 0010] 不新增 DSH 正式集成测试；相同合同转入 Pi Spike 与后续 Managed Pi Adapter
- [x] T021 [US1] 使用真实独立进程 Managed Pi Runtime 连续两次验收 ETF Proposal、Final Gate 与现有 Generative UI 合同兼容性

## 阶段 4：用户故事 2——取消、失败与恢复

**独立测试**：超时、工具失败、非法 Proposal、取消和进程中断均有真实终态，重试零重复写入。

- [x] T022 [P] [US2] 在 `packages/alphax/tests/runtime/lifecycle.test.ts` 编写状态机、取消竞态和终态不可逆测试
- [x] T023 [P] [US2] 在 `packages/alphax/tests/runtime/recovery.test.ts` 编写回执丢失、中断、新 Session 恢复和重复投递测试
- [x] T024 [US2] 在 `packages/alphax/lib/runtime/runStore.ts` 实现 AlphaX 权威 Run、checkpoint 与 lastSequence 存储边界；若需 migration 先停在 C3 Schema Review
- [x] T025 [US2] 在 Managed Pi Adapter/Process Transport 实现进程取消、超时、退出与进程组安全资源回收
- [x] T026 [US2] 在 `packages/alphax/lib/runtime/recovery.ts` 实现基于幂等工具回执的新 Session 恢复 Context
- [x] T027 [US2] 在 `packages/alphax/app/api/agent/runs/[id]/route.ts` 提供 owner-scoped 状态和取消控制面；恢复 Context 已由 T026 覆盖，真实重试等待 Managed Adapter
- [x] T028 [US2] 在 `packages/alphax/e2e/v3-runtime-recovery.spec.ts` 验收完成、终态取消、非法控制、跨用户和恶意输入的明确结果；进程故障与零重复由专项测试覆盖

## 阶段 5：用户故事 3——最小权限与攻击面

**独立测试**：恶意 Plugin 对越权工具、跨用户、任意网络/Shell、直接数据与提交接口的尝试均在调用前失败。

- [x] T029 [P] [US3] 在 `packages/alphax/tests/runtime/profile-security.test.ts` 编写 Profile 完整性、撤销和 Plugin allowlist 测试
- [x] T030 [P] [US3] 在 `packages/alphax/tests/gateway/adversarial.test.ts` 编写伪造 Run/用户/幂等键、扩权与旁路测试
- [x] T031 [US3] 在 Managed Pi Adapter/Process Transport 强制最小环境变量、独立进程与 one-run；OS 网络/文件隔离由 Spike 专项泳道证明并作为 Release Gate
- [x] T032 [US3] 在 `packages/alphax/lib/gateway/policy.ts` 实现跨用户、过期、预算与对象扩权 fail-closed
- [x] T033 [US3] 在 `packages/alphax/tests/runtime/no-boundary-bypass.test.ts` 静态证明 Alpha 自有 Runtime 无 Prisma、Tushare、Shell、HTTP、MCP 或 AlphaBase 旁路；真实 DSH 运行时证明等待 T020/T031

## 阶段 6：用户故事 4——回复质量报告与人工评审

**独立测试**：十类 Case 生成同源 JSON/HTML；硬门禁失败阻止人工评审，合格报告支持两类评审。

- [x] T034 [P] [US4] 在 `packages/alphax/lib/evals/dsh/schemas.ts` 定义 Case、版本、指标、Manifest 和 Review Record schema
- [x] T035 [P] [US4] 在 `packages/alphax/lib/evals/dsh/cases/` 建立十类固定 Fixture、必需事实、禁止主张和故障条件
- [x] T036 [P] [US4] 在 `packages/alphax/tests/evals/hard-gates.test.ts` 编写六项不可豁免失败与零容忍汇总测试
- [x] T037 [US4] 在 `packages/alphax/lib/evals/dsh/runner.ts` 实现同版本批量运行、轨迹收集和 runtimeKind 分栏
- [x] T038 [US4] 在 `packages/alphax/lib/evals/dsh/metrics.ts` 实现金融正确性、引用、召回、错误主张、前视、状态披露、路径和冗余指标
- [x] T039 [US4] 在 `packages/alphax/lib/evals/dsh/judge.ts` 实现固定版本确定性 Rubric Judge，明确非外部 LLM 且禁止覆盖硬门禁
- [x] T040 [US4] 在 `packages/alphax/lib/evals/dsh/report.ts` 生成脱敏 manifest、HTML 问答过程、Proposal/Gate Diff 和复现信息
- [x] T041 [US4] 在 `packages/alphax/tests/evals/report-completeness.test.ts` 验证逐 Case 追溯 100%、机器/HTML 同源和零敏感泄露
- [x] T042 [US4] 在 `scripts/agentic/verify-dsh-reply-quality.mjs` 实现专项门禁并接入 `package.json` 与 Evidence Bundle
- [x] T043 [US4] 在 `specs/004-managed-dsh-runtime/financial-engineering-review.md` 生成基于报告的金融工程评审表
- [x] T044 [US4] 在 `specs/004-managed-dsh-runtime/product-quality-review.md` 生成基于报告的产品质量评审表

## 阶段 7：收敛

- [x] T045 运行 `specs/004-managed-dsh-runtime/quickstart.md` 全流程并记录 Managed Pi 与 Runtime Double 两套证据
- [x] T046 运行 `npm run verify:changed -- 004-managed-dsh-runtime` 并修复所有新增失败
- [x] T047 运行 `npm run verify:full -- 004-managed-dsh-runtime`、回复质量专项门禁和两次 Runtime Double/Managed Pi 黄金路径
- [x] T048 生成 `npm run agentic:evidence -- 004-managed-dsh-runtime` 并核对版本/hash/限制/回滚
- [x] T049 完成金融工程与产品人工评审；用户于 2026-08-20 明确要求关闭并合并 Feature 004，该批准同时覆盖本项人工评审与合并，但不包含生产部署或默认 Runtime 切换
- [x] T050 执行 Converge，更新 `delivery.json` 实际风险、门禁和限制，等待合并批准
- [x] T051 在 `specs/004-managed-dsh-runtime/runtime-release.md` 固化 P0/生产部署、RuntimeRelease manifest、Shadow/Canary、升级与回滚操作合同
- [x] T052 在 `specs/004-managed-dsh-runtime/companion-boundary.md` 固化未来 AlphaX Companion Plugin 的 Public Edge、Scope、协议协商和不可信宿主边界，不实现插件代码

## 独立 DSH Dependency Spike（阻塞 T002/T017–T020）

- [x] T053 在 `spikes/dsh-dependency-rc7/` 创建不加入 Alpha workspace 的 private Node 项目、独立 lockfile 与复现 README
- [x] T054 在 `spikes/dsh-dependency-rc7/evidence/release-lock.json` 固定 rc.7 tarball、integrity、源码标签/commit、engines、安装脚本和文件 hash
- [x] T055 在 `spikes/dsh-dependency-rc7/evidence/` 生成依赖树、CycloneDX SBOM、许可证与漏洞报告，任一供应链硬门禁失败即停止
- [x] T056 在 `spikes/dsh-dependency-rc7/src/alpha-micro-spine.mjs`、`config/alpha-spike.cordis.yml` 与 `plugin-closure.json` 以程序化 allowlist 组装并证明不含 Shell/PTY/FS/Web/MCP/Terminal/动态 Loader 的最小 Profile
- [x] T057 在 `spikes/dsh-dependency-rc7/tests/` 完成协议、事件归属、stdout 纯净、版本漂移、取消、超时、崩溃、重启和无孤儿进程测试
- [x] T058 在 `spikes/dsh-dependency-rc7/tests/security.test.mjs` 完成 env/FS/网络/Shell/跨 Run/配置篡改负向测试并证明 fail-closed
- [x] T059 在 `spikes/dsh-dependency-rc7/tests/autonomy.test.mjs` 用确定性模型与内存 Financial Tool Broker 验证补证、改参重试和主动停止三类自主路径
- [x] T060 连续两次运行 Spike 全量门禁，生成 `spike-report.md` 与 Evidence hash，并请求新的 Dependency Review 批准
- [x] T061 在 `spikes/dsh-dependency-rc7/tests/` 显式覆盖模型/工具挂起、stdin EOF、SIGTERM、stdout 污染、事件串流/重复/乱序、六类禁止插件、恶意金融参数和敏感打开文件
- [x] T062 在 `spikes/dsh-dependency-rc7/src/demo-agent.mjs` 构建可直接体验的离线 DSH Demo Agent，并提供根命令 `npm run demo:dsh-spike`
- [x] T063 修正隔离测试 `DEEPSEEK_API_KEY`，完善 Demo 事件消费直至 Session idle，并重新运行 `npm run verify:live`；真实 `deepseek-v4-flash` 完成 `alpha_lookup` 工具调用和最终回答，`live-compatibility-report.json` 为 `PASS`。该单一样本仅解除真实模型回复质量评测的前置阻塞，不替代 T045/T049

## 独立 Pi Dependency Spike（阻塞 Pi 根依赖与正式 Adapter）

- [x] T064 依据最新官方资料和 npm 制品完成 Pi vs DSH 复核，生成 `docs/research/20-pi-vs-dsh-final-decision-2026-08-19.html`
- [x] T065 在 ADR 0010 记录由 DSH 转向 Pi Agent Core 的批准、后果和取代关系，并把 Constitution 泛化为 Managed Agent Runtime
- [x] T066 在 `spikes/pi-agent-core-0.84.2/` 创建不加入 Alpha workspace 的 private Node 项目与独立 exact lockfile
- [x] T067 固定 `pi-agent-core@0.84.2`、`pi-ai@0.84.2`、必要 Session backend 的 tarball、integrity、许可证、源码 commit、SBOM 和漏洞报告
- [x] T068 构建只注册 `alpha_lookup` 等受控 typed tools 的最小 Pi Agent Core 闭环，不加载 `pi-coding-agent`、Bash、FS、HTTP、MCP、用户级 Skills 或动态扩展
- [x] T069 验证事件顺序、工具前后拦截、并行结果源顺序、停止控制、abort、超时、崩溃、SIGTERM/SIGKILL、无孤儿进程和 stdout 纯净
- [x] T070 验证环境 allowlist、OS 断网、敏感文件拒绝、恶意参数、跨 Run/第二 Session、Attestation 篡改和默认 fail-closed
- [x] T071 用确定性模型验证补证、改参重试、证据充分主动停止，并运行一个真实 DeepSeek 工具闭环
- [x] T072 核验 SQLite Session、crash-tail、compaction 后证据引用和 AlphaX 权威恢复边界；JSONL 未选入候选生产 Profile
- [x] T073 连续两次干净安装复现全部确定性 Evidence hash，形成 `GO_WITH_LIMITATIONS` 报告
- [x] T074 在 `specs/004-managed-dsh-runtime/delivery.json` 写入用户批准的 Pi Dependency Review；精确 Pi Core/AI 已进入根 lockfile，SQLite backend、合并和部署仍未批准
- [x] T075 将 `pi-agent-core@0.84.2` 与 `pi-ai@0.84.2` 以 exact dependency 写入 `packages/alphax/package.json` 和根 `package-lock.json`，不引入 SQLite backend
- [x] T076 在 `packages/alphax/lib/runtime/managedPiAdapter.ts` 实现 AlphaX 到独立 Pi Worker 的 attested transport Adapter，不在 Web 进程创建 Agent loop
- [x] T077 在 `packages/alphax/tests/runtime/managed-pi-adapter.test.ts` 验证重复提交、跨 Run Handle、事件乱序/篡改、预算扩权、取消与恢复
- [x] T078 实现独立 Managed Pi Worker process transport、Financial Tool Gateway 双向协议和真实 Proposal 黄金路径；`selectedAgentRuntime()` 仍返回 Runtime Double
- [x] T079 [DEFERRED TO RELEASE GATE] 生产 Linux container/seccomp/network policy、持久化 Queue/Run Store、Shadow/Canary 和默认 Runtime 切换不属于本地 Feature 完成授权，已在 `runtime-release.md` 保留为生产发布前置

## 依赖与执行

T064–T073 → Pi Dependency Review 批准 → Managed Pi Adapter / T021/T025/T031。DSH T002/T017/T018/T020 已由 ADR 0010 取消；T003–T016 的 Alpha 自有控制面和 Runtime Double 继续复用。没有新的 Dependency Review 批准，不得修改 Alpha 根依赖。

## 阶段 8：审批前自动预审收敛

- [x] T080 在 Managed Pi Worker 输出不含隐藏思维链的结构化行动摘要，并以黄金路径测试证明事件兼容
- [x] T081 在 `packages/alphax/lib/evals/dsh/automatedReview.ts` 实现金融工程与产品质量逐项自动预审证明
- [x] T082 修正固定 Rubric Judge 对负向 Case 的预期拒绝语义，保留零容忍失败一票否决
- [x] T083 在机器 Manifest、HTML、金融工程评审表和产品质量评审表中输出通过证明与人工残余判断
- [x] T084 重跑 Feature 004 Changed/Full/Evidence 门禁，确认 `approvalReady=true` 后重新提交 T049 人工审批

## 阶段 9：真实模型 + Fixture 数据验收

- [x] T085 在 `packages/alphax/scripts/verify-live-model-fixture.mts` 建立不接触生产数据的真实 DeepSeek + Pi Agent Core 显式网络泳道
- [x] T086 覆盖正常研究、参数自动修正、歧义澄清、工具失败、违规建议诱导与提示注入六类 Case
- [x] T087 连续运行两轮并验证仅调用 Fixture Gateway、模型不输出正式金融数值、Proposal 仍经 Final Gate
- [x] T088 生成独立 JSON/HTML 测试证据，证明不记录密钥、生产数据或隐藏思维链
- [x] T089 将真实模型泳道结果写入 Evidence Bundle 与两张人工评审表，再重跑 Changed 门禁

任务格式检查要求：全部任务含 checkbox、连续 ID、必要 Story 标签和明确文件路径；测试必须先失败再实现。
