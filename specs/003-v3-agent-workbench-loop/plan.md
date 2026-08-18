# 实施计划：V3 P0 Agent 到工作台黄金路径

**分支**：`003-v3-agent-workbench-loop`｜**日期**：2026-08-17｜**规格**：[spec.md](./spec.md)

## 摘要

在现有 AlphaX PoC 基线上交付 PRD v0.5 V3 的首个纵向切片。新的 `/agent` 界面使用 Alpha 自有的类型化 `GenerativeAnswer`，流式呈现两只 ETF 的确定性比较。用户可以修改周期/基准、查看证据、选择注册组件，并显式提交为版本化工作台。随后，一个规范化 Fixture SourceEvent 刷新两个相关工作台，只生成一条聚合 InboxItem。

AlphaBase 继续是正式金融计算的唯一权威；AlphaX 持有 UserAgent、组件注册、用户状态、更新编排、Inbox 投影和最终提交。本 Feature 不增加 OpenUI 生产依赖，ADR 0008 将其限定为未来可替换 Adapter 的 PoC 候选。

## 技术上下文

**语言/版本**：TypeScript 5，Node.js >=20.12.0，项目推荐 Node 22

**主要依赖**：Next.js 16.3、React 19.2、Zod 3.25、Prisma 5.22、Zustand 5；不增加生产依赖

**存储**：现有 Prisma/SQLite PoC 基线；通过三组可逆 migration 增加 UserAgent/Artifact、工作台版本/提案、事件/运行/Inbox/Activity

**测试**：Vitest 单元与契约测试、Playwright E2E/无障碍/视觉测试、既有架构与文案门禁

**目标平台**：已认证桌面 Web P0；响应式降级保持可用

**性能目标**：2 秒内产生首个有效流式反馈；10 秒内完成 Fixture 比较；答案完成后 90 秒内保存工作台；一个事件影响两个工作台时零重复

**约束**：CI 默认 Fixture；禁止任意代码、外网、生产凭据、Advisory 和交易；AlphaBase 不接收用户/产品意图；视觉快照逐页审批；不得用 retry、skip 或放宽阈值掩盖失败

**范围**：一个生产质量 ETF 比较场景、五类交互/持久化组件、一个用户工作台模型、本地事件适配器和聚合 Inbox；不代表完整 V3 P0

## Constitution 检查

| 原则/约束 | 设计响应 | 结论 |
|---|---|---|
| 用户价值纵向切片 | 贯通答案、工作台、更新、Inbox，不单独交付框架 | PASS |
| 确定性金融权威 | AlphaBase 产生 Fact/Calculation；组件只引用与呈现 | PASS |
| 系统与安全边界 | 闭合注册表、用户隔离、Fixture-only 事件入口、禁止任意代码/交易 | PASS |
| 规格与追溯 | Spec、研究、模型、契约、任务和 C2 状态先于实现 | PASS |
| 机器证据 | 强制金融精确性、契约、隔离、无障碍、视觉和双轮黄金路径 | PASS |
| 小步可逆可观测 | 单场景、保留传统路由、可逆 migration、不可变版本/运行 | PASS |
| AlphaBase 独立 | ETF 领域/算法无 I/O，且不接收 userId/工作台意图 | PASS |
| AlphaX 提交权 | 工作台与 Inbox 写入只经认证校验和 Commit Service | PASS |

不申请 Constitution 例外。ADR 0008 保持 Proposed，批准前不得开始实施。

## 架构与数据流

```text
/agent
→ 认证后的 Agent Answer API
→ Planner 解析两只 ETF、周期、基准
→ AlphaBase ETF Comparison（Fact + Source + Calculation/ResultBlock）
→ AlphaX GenerativeAnswer Composer
→ Registry + Financial Ref + Permission + Copy 校验
→ 有序 NDJSON 语义事件
→ 注册 React Renderer + 可访问降级
→ 选择组件
→ WorkbenchProposal（不产生长期义务）
→ 用户明确确认
→ WorkbenchCommit 事务 + approved version + Activity

Fixture SourceEvent
→ 去重回执
→ 解析 approved live refs
→ 复用兼容 AlphaBase 计算
→ 不可变 WorkbenchRun
→ 所有结果写 Activity
→ Materiality Router
→ 一条 InboxItem + N 个 WorkbenchImpact
```

## 实施阶段

### 阶段 1：契约、架构审批与红灯证据

- 审批 ADR 0008 和 C2 实施计划。
- 固化类型化领域/API 契约，先编写失败的契约、安全和金融测试。
- 建立隔离 Worktree 和本地 Fixture 数据库。

### 阶段 2：AlphaBase ETF 比较权威

- 增加 provider-neutral ETF 引用、Fixture 序列/暴露数据和纯比较算法。
- 返回版本化 Fact、Source、Warning 和 ResultBlock。
- 验证精确数值、部分/过期状态，以及 AlphaBase 不接收用户状态。

### 阶段 3：受控 Generative UI 与极简 Agent Shell

- 增加组件注册表、答案 Composer、校验/降级和有序 Stream。
- 增加 `/agent`、渐进左栏、参数与证据交互。
- 传统路由仍可直达，但不出现在新用户 V3 导航。

### 阶段 4：WorkbenchProposal 与明确提交

- 应用可逆 Prisma migration。
- 增加 Proposal、Commit、读取服务与 API，保证所有权和幂等。
- 增加组件选择、契约确认和 `/workbenches/[id]`。

### 阶段 5：共享更新引擎与聚合 Inbox

- 增加 SourceEvent 去重、依赖解析、计算复用和不可变 Run。
- 增加 Materiality Router、Activity 和 one-item/many-impact Inbox。
- 增加 Fixture/test-only 事件入口和 `/inbox`。

### 阶段 6：产品验收与收敛

- 从确定性状态连续运行完整黄金路径两次。
- 分别审批 `/agent`、Proposal、Workbench 和 Inbox 的视觉基线。
- 运行 changed/full Gate、生成 Evidence，再申请 C2 合并批准。

## 代码结构

```text
packages/alphabase/
├── src/domain/                 # ETF 比较契约，无 I/O
├── src/analytics/              # 收益/风险/回撤/暴露纯计算
├── src/market/                 # Provider-neutral 数据与 Fixture Adapter
└── tests/                      # 金融精确性测试

packages/alphax/
├── app/
│   ├── page.tsx                # 认证后 V3 落地重定向
│   ├── agent/
│   ├── workbenches/[id]/
│   ├── inbox/
│   └── api/
│       ├── agent/
│       ├── workbench-proposals/
│       ├── workbenches/
│       ├── inbox/
│       └── test/source-events/ # 仅 Fixture + test auth
├── components/{agent,genui,workbenches,inbox,shell}/
├── lib/{agent,genui,workbenches,inbox}/
├── prisma/
├── tests/
└── e2e/

docs/adr/0008-controlled-generative-ui-contract.md
```

**结构决策**：扩展现有 Monorepo，保持 AlphaX/AlphaBase 权责；新代码按 V3 领域能力组织，不放入传统固定页面模块。本 PoC 不增加新 Package 或 Service 边界。

## Migration 与回滚

- Migration 只新增表、关系和可空 User 关联，不重新解释既有 Portfolio、Alert、Conversation 数据。
- Migration SQL 与 Prisma diff 在执行前单独审阅。
- 回滚恢复旧落地页和导航，移除 V3 路由/服务；不得删除既有用户数据。
- 测试 Fixture 使用可识别用户和事件命名空间。
- 本计划不授权生产 migration 或部署。

## 风险与审批门禁

- **有效风险**：C2——核心产品主干、Schema、认证写入和金融呈现。
- **实施前**：批准本计划、ADR 0008 和产品需求清单。
- **视觉更新前**：逐页产品批准。
- **合并前**：完整 Evidence 和独立 C2 合并批准。
- **生产**：不在范围内，保持未批准。

## 复杂度说明

无 Constitution 违规和新增外部依赖。多实体用于实现不可变版本、事件幂等和一对多 InboxImpact；若压缩为可变 JSON，将失去回滚、聚合和追溯能力。
