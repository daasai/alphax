# 实施计划：受控 Agent Runtime 闭环

> **2026-08-19 修订**：生产候选已由 DSH 改为 Pi Agent Core。当前只执行不进入 Alpha workspace 的独立 Pi Dependency Spike；DSH 特定根依赖和正式 Adapter 任务停止。本文后续 DSH 计划保留为被 ADR 0010 取代的历史方案，Pi Spike 通过并获得 Dependency Review 批准后再更新正式 Adapter 实施段。

**分支**：`feature/004-managed-dsh-runtime` | **日期**：2026-08-18 | **规格**：[spec.md](./spec.md)

## 摘要

在 Feature 003 的 `AgentRuntime` seam 后接入固定版本、只读 Managed DSH 子进程。AlphaX 发放不可变 `RunEnvelope`，DSH 在授权范围内自主组合 Financial Tool Gateway 工具，只返回 `ArtifactProposal`；AlphaX 负责事件、恢复、Final Gate 和现有 Generative UI。Fixture CI 使用协议同构 Double，但真实 DSH 证据必须单独通过。

## 技术背景

- **语言/平台**：TypeScript 5、Node 22.23.x、Next.js 15，macOS/Linux 单机隔离子进程。
- **依赖**：现有 Prisma/Zod/Vitest/Playwright；候选 DSH SDK/最小插件组合为 `0.1.0-rc.7`，固定标签提交 `99f6f02fecdb7dff40c3fbc9470f5907c29f74ca`。先执行不进入 Alpha workspace 的独立 Dependency Spike；通过并重新批准后才允许修改 Alpha lockfile。
- **存储**：AlphaX Prisma/SQLite 保存权威 Run、审计、Proposal 和 Final Gate；DSH Session 仅是运行时状态。
- **测试**：合同、属性、故障注入、Playwright、十类 Golden Case、版本化 JSON/HTML 回复质量报告。
- **性能**：Fixture 首事件 p95 <500ms；取消确认 <2s；Gateway 判定 p95 <20ms；固定评测集 <5 分钟（不含真实模型网络延迟）。
- **约束**：C2；若产生 schema/migration 则升 C3 并单独 Schema Review；无生产凭证、网络、Shell、MCP 或部署。

## Constitution Check

| 原则 | 响应 | 结果 |
|---|---|---|
| 用户价值纵向切片 | 真实 DSH 到既有 UI 的可回退闭环 | PASS |
| 确定性金融权威 | 数值与来源由 AlphaBase/Final Gate 校验 | PASS |
| 显式安全边界 | DSH 无长期状态和最终写权限 | PASS |
| 规格与追踪 | FR/SC、契约、任务和证据绑定 004 | PASS |
| 机器证据 | 专项回复质量门禁和报告 | PASS |
| 小步可逆 | Adapter 可切回本地 Runtime | PASS |

Phase 1 后复核仍为 PASS。若真实接入要求 migration、任意网络或生产执行，必须停止并重新分类。

## 项目结构

```text
packages/alphax/lib/runtime/       # 合同、Managed DSH Adapter、Double、事件投影、Profile
packages/alphax/lib/gateway/       # 工具授权、代理与审计
packages/alphax/lib/final-gate/    # Proposal 确定性校验
packages/alphax/lib/evals/dsh/     # Case、指标与报告
packages/alphax/tests/             # runtime/gateway/final-gate/evals
scripts/agentic/                   # 回复质量门禁入口
spikes/dsh-dependency-rc7/         # 独立 lockfile 的可删除 Dependency Spike，不进入业务依赖
specs/004-managed-dsh-runtime/     # 规格与证据定义
```

DSH SDK 类型只允许存在于 Adapter。新增持久化字段必须先形成 Schema Diff 和 C3 审批。

## 阶段与门禁

1. **独立 Dependency Spike**：按 [dsh-dependency-spike.md](./dsh-dependency-spike.md) 锁定 package/commit/integrity/license/SBOM，证明最小插件闭包、stdio JSON-RPC、一 Run 一进程、负向权限与自主工具路径；失败则停止真实接入。
2. **运行合同**：RunEnvelope、Profile、Event、Proposal、错误与幂等先由 Double 通过。
3. **Gateway/Final Gate**：能力、对象、预算、数据截点、金融引用和 Proposal 拒绝/降级。
4. **真实 Adapter**：只读 Profile，禁用 web/shell/MCP/社区插件，贯通 ETF Case。
5. **恢复与故障**：取消、超时、中断和重放由 AlphaX 权威状态驱动，不假设 DSH 原生 resume。
6. **质量门禁**：十类 Case，输出 manifest + HTML；硬门禁通过后才开放人工评审。
7. **收敛**：金融工程与产品分别评审，之后执行全量门禁并请求合并批准。

## 回滚

配置切回 `LocalDeterministicRuntime`；停用 DSH Profile/子进程；不删除既有权威 Run/Artifact，不提交未通过 Final Gate 的 Proposal。本计划不授权生产迁移。

## 部署与版本演进

### P0

AlphaX 在同一受控主机上管理隔离 DSH 子进程，通过 stdio Adapter 通信。子进程无 AlphaX/AlphaBase 数据库连接和产品写接口；所有金融调用回到 Gateway。

### 未来生产

AlphaX API、Control Plane、Run Store、Gateway 和 Final Gate 位于产品权威域；Managed DSH 以独立 Worker Pool 位于受托执行域，通过 Durable Run Queue 获取不可变 RunEnvelope。新旧 RuntimeRelease 可同时运行，Router 按 Run 固定版本。

### RuntimeRelease

发布制品同时固定 DSH package/source commit/integrity、运行镜像、Curated Profile、Plugin manifest、模型与 Prompt、Tool/Adapter Contract、沙箱/网络策略和 Eval Baseline。禁止 `latest` 和运行中热切版本。

### 升级

`审计 → 构建不可变制品 → Adapter 合同 → 固定快照重放 → 回复质量门禁 → Shadow → Canary → 人工批准 → 分阶段切流`。Shadow 不得写用户状态。回滚只改变新 Run 的默认路由；历史 Artifact 保留原 RuntimeRelease 标识，不静默重写。

## AlphaX Companion Plugin 边界

未来独立 Feature 可发布 Companion：宿主 DSH Plugin 使用 OAuth/PKCE 和有限 Scope 调用 AlphaX Public Edge，提供 `alpha.ask`、Run、Workbench、Inbox 和 Deep Link。它不嵌入 AlphaBase、Prisma、Managed Profile 或模型凭证，不拥有最终状态，也不让宿主社区 Plugin 获得托管 Runtime 能力。Feature 004 只为未来 Public Edge 保持合同隔离，不实现 Companion。

## Complexity Tracking

无 Constitution 例外。子进程边界用于隔离 RC 依赖并保持可替换性。
