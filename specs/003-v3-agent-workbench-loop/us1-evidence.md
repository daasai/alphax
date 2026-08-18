# US1 证据（隔离工作区）

- 测试：`npm run test:unit -w alphax`、AlphaBase 定向 ETF 测试、AlphaX 类型检查与架构依赖检查。
- 结果：AlphaX 15 个测试文件、62 项测试通过；AlphaBase ETF 3 项测试通过；AlphaX 类型检查和架构依赖检查通过。
- 浏览器：`v3-golden-path.spec.ts` 验证通用 Agent 输入、ETF Skill、增量答案、键盘选择三个组件、Proposal 对话框焦点、明确确认与工作台恢复；同时验证未接入的自由问题不会被错误路由为 ETF 比较。
- Fixture：`510300.SH`、`510880.SH`、`000300.SH`，无外网、无生产 Credential。
- 无障碍：状态使用合并式 live region；可持久化组件暴露 `aria-pressed`；Proposal 出现后焦点进入具名对话框，键盘路径已由浏览器测试验证。
- 未完成：视觉基线仍待人工批准；为保证离线构建可复验，全局字体已改为确定性的系统字体栈，视觉差异需纳入人工评审。
