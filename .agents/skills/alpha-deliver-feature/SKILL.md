---
name: alpha-deliver-feature
description: Deliver an Alpha repository feature through Spec Kit and the Alpha Delivery Control Layer. Use automatically for implementation, modification, bug-fix, refactoring, schema, dependency, CI, or project-scaffold requests in this repository. Create or resume one Feature workflow, preserve unrelated changes, run deterministic gates, collect evidence, and stop at required C2/C3 approvals. Do not use for read-only explanation or review.
---

## 输出语言（Alpha 项目覆盖）

- 默认使用简体中文撰写用户更新、完成报告及 `specs/`、`docs/` 中的面向人文档。
- 保留命令、路径、Feature/Task/Requirement ID、代码标识符、协议枚举和 JSON/YAML 机器字段原文，避免破坏自动化。
- 上游模板若为英文，生成 Alpha 交付物时翻译标题与说明；引用外部原文时提供中文结论。

# Alpha Deliver Feature

Use one entry workflow so the user does not need to remember individual Spec Kit Skills or project commands.

## Workflow

1. Read `AGENTS.md`, `.specify/memory/constitution.md`, and `.agentic/project.json`.
2. Run `npm run agentic:doctor`. Stop implementation if Doctor fails; report the exact remediation.
3. Resolve the active Feature:
   - Resume the matching `specs/NNN-name/` Feature when it exists.
   - Otherwise run `npm run agentic:registry -- validate`, obtain the next number with
     `npm run agentic:registry -- next`, and atomically reserve the exact ID with
     `npm run agentic:registry -- reserve NNN-name` before using `$speckit-specify`, `$speckit-clarify`, `$speckit-plan`,
     `$speckit-checklist`, `$speckit-tasks`, and `$speckit-analyze` in order.
   - Use the C0 lightweight path only for documentation or verified no-behavior changes.
4. Run `npm run agentic:context -- <feature-id>` and
   `npm run agentic:risk -- <feature-id>`.
5. Run `npm run agentic:route -- <feature-id>`,
   `npm run agentic:schedule -- <feature-id>`, and
   `npm run verify:preflight -- <feature-id>` before implementation. Treat the model route as an
   auditable recommendation: any downgrade or deviation requires `overrideReason`. Model choice
   MUST NOT lower risk, approvals, or deterministic gates. Use one implementation writer per
   Feature; parallel agents are read-only unless a future approved policy explicitly changes this.
6. Compare planned and actual risk; use the higher class.
   - C0/C1: continue within the user request.
   - C2: require implementation approval before touching the sensitive surface.
   - C3: prepare a dry run and require approval for every production-affecting action.
   - C4: stop; the action is prohibited.
7. Prepare an isolated workspace with `npm run agentic:workspace -- <feature-id> -- --create`.
   Use `--current` only for initial scaffold bootstrap or an explicitly approved exception.
8. Implement the smallest coherent task. Preserve unrelated user changes.
9. Run `npm run verify:task -- <feature-id> <task-id>` for the task's allowlisted checks, then
   `npm run verify:quick` after meaningful increments.
10. Before completion, run:
   - `npm run verify:changed -- <feature-id>`
   - `npm run agentic:evidence -- <feature-id>`
11. Run `npm run agentic:metrics -- <feature-id>` before collecting final evidence. Do not count
    approval or external-dependency waits as model execution speed, and do not claim a speedup from
    an incomplete baseline.
12. Do not claim delivery if any required command, artifact, evidence, or approval is missing.
13. When ready for merge, run `$speckit-converge`, then
    `npm run agentic:close -- <feature-id>` only after full verification and required approval.

## Integrity Rules

- Treat Skills as orchestration, not evidence. Scripts and CI are authoritative.
- Never turn an existing baseline issue into a new passing exception.
- Never lower risk based only on user-visible simplicity; classify the actual diff.
- Never commit, push, merge, migrate, deploy, or send external notifications unless explicitly authorized.
- Persist workflow state in `delivery.json`; do not rely on chat history for completion state.
- Treat `.agentic/feature-registry.json` as the global identity and lifecycle index. A duplicate
  number anywhere in a Git worktree, an unregistered Feature, or an invalid lifecycle state blocks
  every new Feature and close operation until reconciled.
