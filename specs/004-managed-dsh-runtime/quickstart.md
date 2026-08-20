# Quickstart：Feature 004 验收

前置：Node `>=22.19.0`（Managed Pi 推荐 Node 24）、Fixture 数据、无生产凭证；默认 Runtime 仍为 Runtime Double。

1. 运行 Doctor、Context、Risk、类型、架构和单元门禁。
2. 用 Runtime Double 跑合同与故障注入，证明 AlphaX 控制面不依赖具体 Runtime。
3. 用独立 Managed Pi Worker 跑 attestation、Gateway、Proposal、Final Gate 与取消闭环。
4. 连续两次运行 Managed Pi ETF 黄金路径，验证结果、事件和 Artifact 边界。
5. 运行 Double + Managed Pi 十类回复质量 Case，共 20 个 Case，生成同源 `manifest.json` 和 `report.html`。
6. 运行浏览器 E2E，核对完成、终态取消、非法控制、跨用户和恶意输入。
7. 运行 `verify:changed`、`verify:full` 和 `agentic:evidence`，再执行 Converge。

## 2026-08-19 执行记录

- Pi Dependency Spike：`GO_WITH_LIMITATIONS`，Dependency Review 已批准精确 Core/AI 0.84.2；SQLite backend 未进入根依赖。
- Managed Pi：独立 one-run Worker、双向 Tool Gateway、Worker 端 attestation、Proposal 与 Final Gate 黄金路径通过。
- 黄金路径：`managed-pi-process-golden.test.ts` 连续运行两次通过。
- 回复质量：Runtime Double + Managed Pi 各 10 Case，共 20 Case，硬门禁通过；产物位于 `artifacts/agentic/004-managed-dsh-runtime/reply-quality/`。
- 安全：OS sandbox、环境 allowlist、跨 Run、敏感文件、网络、进程回收、事件篡改和非法 Proposal 负向验证通过。
- 发布边界：未切换默认 Runtime，未部署生产，未执行 Shadow/Canary；这些动作继续受独立 Release Gate 约束。

回滚：移除 Managed Pi 运行选择并保持 Runtime Double；未接受 Proposal 不进入 AlphaX 权威 Artifact、工作台或 Inbox。
