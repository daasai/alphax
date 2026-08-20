# Pi Agent Core 0.84.2 独立 Dependency Spike

## 目标

在不修改 Alpha 根 `package.json`、lockfile、workspace 或生产 Adapter 的前提下，验证 Pi Agent Core 是否能作为 AlphaX `AgentRuntime` 的受控内核。Spike 必须达到与 DSH rc.7 Spike 对称的证据强度，不能仅凭官方文档或 Demo 给出准入结论。

## 固定候选

- `@earendil-works/pi-agent-core@0.84.2`
- `@earendil-works/pi-ai@0.84.2`
- 只有在 Session 专项需要时才加入同版本 `@earendil-works/pi-session-backend-sqlite-node`
- Node `>=22.19.0`，Alpha 验证基线使用 Node 24
- 所有直接和传递依赖必须由独立 lockfile、integrity 和 Runtime Attestation 固定

明确禁止把 `@earendil-works/pi-coding-agent`、内置 Bash/FS/Edit/Write、用户级 `.pi` 配置、动态扩展发现、任意 Skills、HTTP 或 MCP 加入最小闭包。

## 验证泳道

### A. 供应链与制品

- npm tarball、integrity、许可证、engines、install scripts、依赖树、SBOM 和漏洞；
- npm 制品与官方 tag/source commit 建立可复验映射；
- Alpha 使用 exact lockfile 阻止 Pi 内部 `^0.84.2` 版本静默漂移；
- 启动前校验关键源码、lockfile、工具清单和安全策略 hash。

### B. 最小 Agent Kernel

- 只注册 Alpha 程序化提供的 typed financial tools；
- 验证 tool-call、tool-result、最终回答和完整事件顺序；
- 验证 `beforeToolCall`/`afterToolCall` 可以 fail-closed 拒绝越权；
- 验证 parallel/sequential、源顺序提交、`terminate` 和 `shouldStopAfterTurn`。

### C. 生命周期与恢复

- 模型/工具挂起、用户 abort、超时、stdin EOF、SIGTERM、SIGKILL、崩溃重启和无孤儿进程；
- 验证 `abort()` 是否把 AbortSignal 传播到工具，无法在时限内结束时由 AlphaX 关闭 one-run-per-process Worker；
- JSONL/SQLite Session 只作为 Runtime context，AlphaX Run Store 继续负责权威状态、幂等和恢复；
- compaction 不得成为 Fact、SourceRef、CalculationSnapshot 或审批证据的唯一存储。

### D. 安全隔离

- 子进程环境采用 allowlist，不继承 Prisma、Tushare、云、代理或其他模型凭证；
- OS 沙箱拒绝网络、工作区外文件、敏感文件和写入；
- 恶意金融参数、跨对象、跨 Run、第二 Session、配置与 Attestation 篡改全部 fail-closed；
- stdout/事件通道不得被任意日志污染。

### E. 自主性与回复质量

- 确定性模型覆盖补证、修改参数重试、证据充分后停止三条路径；
- 真实 DeepSeek 使用与 DSH 相同固定问题和本地 Fixture 完成一次工具闭环；
- 报告必须包含问题、Agent 行动摘要、工具轨迹、证据、最终回答和限制，不记录密钥或隐藏思维链；
- 单一真实问题只证明兼容性，不替代十类金融问答专项评测。

### F. 可复现性

- 两个临时目录分别执行 `npm ci --ignore-scripts` 与全部确定性门禁；
- 关键 Evidence hash 必须一致；
- 任何版本、依赖、事件、隔离或恢复漂移均使 Spike 失败。

## 决策标准

`GO` 或 `GO_WITH_LIMITATIONS` 至少要求：零高危/严重漏洞、许可证允许、最小闭包不含禁止能力、事件/工具/取消/隔离门禁通过、两次干净复现一致、真实模型闭环通过，并明确可接受的升级和回滚限制。

Spike 通过后仍需用户单独批准：把精确 Pi 依赖写入 Alpha 根 lockfile并开始 Managed Pi Adapter。Spike 不授权合并、生产部署、真实用户数据或放宽权限面。

