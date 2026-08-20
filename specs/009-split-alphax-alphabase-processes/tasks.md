# 任务：AlphaX 与 AlphaBase 双进程迁移

- [x] T001 固化 Feature 规格、计划、任务和 C2 实施批准
- [x] T002 起草 `docs/adr/0013-separate-alphax-alphabase-processes.md` 并建立 ADR 0004 取代关系
- [x] T003 [P] 盘点 `packages/alphax/` 的 AlphaBase 类型与运行时依赖
- [x] T004 建立 `packages/contracts/` 的版本化 DTO、错误码和 schema
- [x] T005 [US1] 在 `packages/alphabase/src/http/` 实现服务、健康检查和金融路由
- [x] T006 [US2] 实现服务身份、最小调用声明和结构化审计
- [x] T007 [P] [US1] 在 `packages/alphabase/tests/` 增加契约、鉴权、幂等和错误测试
- [x] T008 [US1] 在 `packages/alphax/lib/alphabase/` 实现唯一远程 Client
- [x] T009 [US1] 将正式行情与确定性计算入口迁移到远程 Client
- [x] T010 [US2] 移除 AlphaX 运行时对 Tushare 配置和 Provider 实现的读取
- [x] T011 [US1] 增加双进程、不可用、超时和无回退测试
- [x] T012 [US3] 更新架构检查，禁止运行时实现直连
- [x] T013 [US3] 执行护栏违规样本负验证并移除样本
- [x] T014 [P] [US3] 更新 `AGENTS.md`、C4 和运行说明
- [x] T015 运行任务验证、`verify:changed`、metrics 和 Evidence Bundle
- [x] T016 收敛风险与回滚说明，等待 merge/部署批准

## Dependencies

`T001–T003 → T004 → T005–T007 → T008–T011 → T012–T014 → T015–T016`。所有写入由当前实现所有者串行完成。

## Phase 5: Convergence

- [x] T017 为 `packages/alphabase/tests/httpServer.test.ts` 增加契约版本不匹配的确定性验证 per SC-004 (partial)
- [x] T018 为 `packages/alphax/tests/alphabase-client.test.ts` 增加超时错误映射和 fail-closed 验证 per FR-009 (partial)
- [x] T019 更新 `packages/alphax/playwright.config.ts`，让完整 E2E 同时启动隔离 AlphaBase 与 AlphaX 进程 per SC-001 (partial)
