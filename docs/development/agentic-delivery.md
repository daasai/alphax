# Alpha Agentic Delivery

## 日常入口

用户只需描述开发意图。项目级 `$alpha-deliver-feature` 自动创建或恢复 Spec Kit Feature，
组织上下文、风险、实现、验证和证据。不要手工记忆完整 Skill 顺序。

```text
自然语言意图
  → $alpha-deliver-feature
  → Spec Kit Feature 状态机
  → Alpha 确定性脚本
  → CI 复验
```

用户只在 Product Gate、C2/C3 Gate 和 Release Gate 承担确认责任。

## 本地命令

```bash
npm run agentic:doctor
npm run agentic:context -- 001-feature
npm run agentic:risk -- 001-feature
npm run agentic:workspace -- 001-feature -- --create
npm run verify:quick
npm run verify:changed -- 001-feature
npm run agentic:evidence -- 001-feature
npm run verify:full
npm run agentic:close -- 001-feature
```

脚本是可重复执行接口；Skill 只负责编排和解释；CI 是不可绕过的远端门禁。

## Feature 状态

`specs/<feature>/delivery.json` 记录范围、风险、门禁、审批、限制和回滚。聊天中的完成声明
不得修改交付状态。生成证据默认位于 `artifacts/agentic/<feature>/`，不提交 Git。

## 风险

- C0：文档或无行为变化，可走轻量通道。
- C1：普通单模块功能，验证通过后等待审阅。
- C2：跨模块、Schema、依赖、鉴权、CI，实施和合并需要确认。
- C3：迁移、生产配置、外部写入、发布，每个关键动作需要确认。
- C4：生产数据破坏、交易或越权访问，禁止自治。

## Runtime

项目要求 Node `>=20.12.0`，推荐 Node 22。运行 `npm run agentic:doctor` 可检查环境。
CI 固定 Node 22；市场数据默认使用 Fixture。
