# Pi Agent Core Dependency Spike 第一轮报告

> 日期：2026-08-19  
> 候选：`@earendil-works/pi-agent-core@0.84.2`  
> 阶段结论：`CONTINUE_WITH_OPEN_RISKS`，不是 Dependency Review 批准

## 已验证

- Spike 是独立 private Node 项目，使用独立 exact `package-lock.json`，没有把 Pi 写入 Alpha 根依赖或根 lockfile。
- 安装闭包共 95 个 package；4 个 `@earendil-works/pi-*` package 均固定为 `0.84.2`，未包含 `@earendil-works/pi-coding-agent`。
- npm production audit 为 0 个已知漏洞（info/low/moderate/high/critical 均为 0）。
- 最小 Agent Core 可完成 `用户问题 → typed alpha_lookup → 工具结果 → 最终回复` 的两轮闭环。
- `beforeToolCall` 能在工具执行前阻断未授权金融对象；负向用例中工具执行次数为 0，错误写入 `toolResult`。
- Agent 事件顺序可被确定性断言；当前两项内核测试通过。

## 第一轮发现

1. **供应链闭包并不小。** `pi-agent-core` 通过 `pi-ai` 同时带入 Anthropic、AWS Bedrock、Google 与 OpenAI Provider SDK。即使 Alpha 只使用一个 Provider，其余 SDK 仍进入构建与审计边界。
2. **Pi 不提供权限系统。** typed tool 和 `beforeToolCall` 只构成进程内策略点，不能替代 Alpha Gateway、环境变量 allowlist、OS 级断网、文件系统隔离和每 Run 独立进程。
3. **阻断后的终态需要 AlphaX 投影。** 当 `beforeToolCall` 返回 `terminate: true`，最后一条 assistant message 仍是原始 tool call，拒绝原因位于 error `toolResult`。正式 Adapter 必须将其投影为明确的失败终态，不能直接把 `final assistant` 当作用户答案。
4. 安装时观察到传递依赖 `node-domexception@1.0.0` 的 deprecated 警告；当前不构成漏洞门禁失败，但需列入升级观察。

## 尚未验证

- package 对应源码 tag/commit 的双向核验及全量许可证策略；
- abort、超时、崩溃、SIGTERM/SIGKILL、孤儿进程与 stdout 纯净；
- OS 断网、敏感文件、跨 Run、Attestation 篡改等隔离攻击；
- 自主补证/改参/主动停止与真实 DeepSeek 工具闭环；
- JSONL/SQLite Session、crash-tail、compaction 与恢复边界；
- 两次干净安装及 Evidence hash 复现。

## 下一门禁

继续执行 T067、T069–T073。只有最终报告为 `GO` 或可接受的 `GO_WITH_LIMITATIONS`，且用户另行批准 Pi 根 lockfile，才允许开始正式 Managed Pi Adapter。当前不得提交合并、写入根 lockfile或生产部署。
