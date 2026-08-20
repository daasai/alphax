# Implementation Plan: Agentic Coding 模型路由与受控并行

## Technical Context

- 复用 Node ESM、现有 `.agentic/` 策略、Spec Kit、Worktree、verify 和 Evidence Bundle。
- 不增加 npm 依赖；使用 Node 内置测试框架验证脚手架逻辑。
- 策略与执行逻辑分离：JSON 是共同事实源，Skill 只负责编排。

## Structure

- `.agentic/orchestration-policy.json`：模型矩阵、任务类型、波次、允许检查和兼容默认值。
- `scripts/agentic/orchestration-lib.mjs`：画像、路由、依赖图、身份与指标纯逻辑。
- `scripts/agentic/{route,schedule,metrics,preflight,verify-task,prepare-e2e}.mjs`：稳定命令。
- `scripts/agentic/tests/`：路由、调度、兼容和指标测试。
- `specs/005-agentic-orchestration/`：任务画像、历史基线和交付状态。

## Risk and Rollback

- 计划风险为 C2，因为修改 package scripts、CI/验证入口、项目 Skill 和治理策略。
- 不改变应用、生产数据、依赖或 schema。
- 回滚时恢复 package/verify/Skill/CI 修改并移除新增 agentic 文件；既有 Feature 规格和证据保持不变。

