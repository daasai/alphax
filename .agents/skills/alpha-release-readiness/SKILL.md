---
name: alpha-release-readiness
description: Assess Alpha release readiness with deterministic full and release gates. Use when the user asks to release, deploy, migrate, publish, cut over, or decide whether a version is production-ready. Verify evidence, rollback, approvals, immutable commit state, and C3 controls; never perform production writes without explicit authorization.
---

## 输出语言（Alpha 项目覆盖）

- 默认使用简体中文撰写用户更新、完成报告及 `specs/`、`docs/` 中的面向人文档。
- 保留命令、路径、Feature/Task/Requirement ID、代码标识符、协议枚举和 JSON/YAML 机器字段原文，避免破坏自动化。
- 上游模板若为英文，生成 Alpha 交付物时翻译标题与说明；引用外部原文时提供中文结论。

# Alpha Release Readiness

Evaluate release readiness; do not infer authorization to deploy.

## Workflow

1. Read `AGENTS.md`, `.specify/memory/constitution.md`, the release PRD, and every included Feature's
   `delivery.json` and Evidence Bundle.
2. Run `npm run agentic:doctor`.
3. Confirm the release references immutable Feature commits and no Feature remains draft, active,
   failed, or missing evidence.
4. Run `npm run verify:full` and `npm run verify:release -- <feature-id>` for each release Feature
   that carries C2/C3 risk.
5. Confirm:
   - required migrations have a dry run, backup, and rollback proof;
   - real-data checks are read-only unless separately authorized;
   - production credentials are not present in Coding Agent workspaces;
   - C3 production approval is explicit and current;
   - known limitations are visible in the release decision.
6. Report one of: `READY`, `READY WITH EXPLICIT LIMITATIONS`, or `NOT READY`.
7. Stop after the assessment unless the user separately authorizes the exact deployment action.

## Integrity Rules

- A passing Spec Kit workflow is not release evidence.
- A failed deterministic, security, financial, migration, or rollback check cannot be overridden by
  a model evaluator.
- Never mark a release ready when required approval is absent.
- Never commit, push, merge, migrate, deploy, or notify externally without explicit authorization.
