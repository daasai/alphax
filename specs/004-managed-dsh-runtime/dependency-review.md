# Dependency Review：DeepSeek Harness

**核验日期**：2026-08-18  
**候选版本**：`0.1.0-rc.7`  
**源码标签**：`dsh-v0.1.0-rc.7`  
**源码提交**：`99f6f02fecdb7dff40c3fbc9470f5907c29f74ca`  
**当前决定**：`READY_FOR_DEPENDENCY_REVIEW`。独立 Spike 第二轮及两次干净复现已通过，尚未批准进入 Alpha 根 lockfile、正式 Runtime Adapter 或生产依赖。

## 1. 修正后的事实结论

此前依据 npm 搜索索引得出的“CLI 已到 rc.7、公开 SDK 仍停留旧版本”结论不成立。按精确版本查询与官方标签源码复核，以下制品均已发布 `0.1.0-rc.7`：

| 制品 | 版本 | npm integrity |
|---|---:|---|
| `@deepseek-ai/dsh` | `0.1.0-rc.7` | `sha512-ZceDCJ8FAywih+USW/OMk9jEhunlvJBGEz4kqrhau23hPzbciOazZrywH0nBRsaalSeAJ1JGBmjtw4OSjToStw==` |
| `@deepseek-ai/dsh-sdk-client` | `0.1.0-rc.7` | `sha512-AOBa9xGU9lzlY8eILJ9khUmvuppn80GfUPlT6xVM2zkMkhls6m9GqkUibP+P2//2yOkodxoYRPRQ+pQoyYZX6w==` |
| `@deepseek-ai/dsh-sdk-protocol` | `0.1.0-rc.7` | `sha512-ZuGH+MtBTMf1xLthvAUvXXlPePPfOqjOcWEkSno3OyLf5SLON7lwAttDz8BQnjMLOfJdpsY//CO9AILsyE/S2w==` |
| `@deepseek-ai/dsh-sdk-jsonrpc-server` | `0.1.0-rc.7` | `sha512-ipqsNaUmleUgAAiSwKcAROqMoa8UKXtlk8MBL2vjl7upjeFrYsoVkS6dGfUlrPT+K41eEEiVYk15GD6zlfNw2A==` |
| `@deepseek-ai/dsh-sdk-jsonrpc-demo` | `0.1.0-rc.7` | `sha512-EpdJUtZOeOXd+SQ5GAxw0YrYvcMQ94He4SiO/aij2nrlZaonvXnW1WaIg4lxp5fsepoPugZHGkSIyH9q87RNyw==` |

官方仓库根包、SDK client、protocol、server 的版本均为 `0.1.0-rc.7`，许可证为 MIT。根包要求 Node `^22.19.0 || >=24.0.0`、pnpm `11.7.0`。该版本仍明确标记为 Developer Preview，并警告会有兼容性破坏。

## 2. 可以确认的能力

- DSH 采用 Cordis “everything is a plugin” 组合方式，可以不用完整 CLI、`dsh-base` 或 `dsh-headless`，自行提供显式 `cordis.yml`。
- TypeScript SDK 通过调用方指定的 `command/args` 启动独立子进程，以 newline-delimited JSON-RPC 2.0 over stdio 通信。
- 官方 JSON-RPC Demo 不内置能力集合；它只启动配置中列出的插件。因此可以构建 Alpha 专用最小 Profile。
- Server 只要求存在 `agents` 服务；模型、Session、工具和持久化能力由外部插件树提供。
- SDK 允许调用方完全替换子进程环境变量，适合由 AlphaX 生成最小环境，而不是继承宿主进程全部凭证。

## 3. 不能接受的默认组合

完整 CLI、`dsh-base`、`dsh-headless`、Python SDK Runtime 默认配置和官方 coding-agent Demo 都不是 Alpha 的候选运行时。它们组合或预置了下列一项或多项能力：

- Bash、PowerShell、PTY、子进程和代码运行时；
- 本地文件系统、文件搜索或工作区指令加载；
- Web、MCP、Terminal、动态插件或更广泛的运行时服务；
- JSONL 本地持久化及宿主 cwd；
- 由运行环境直接向模型适配器暴露的凭证。

“配置中不向模型展示某个 Tool”不等于“依赖闭包中没有该能力”。Spike 必须从实际装载的 Cordis 服务和进程能力证明最小权限，不能只审查 Prompt 或 Profile 文案。

## 4. rc.7 协议限制及 Alpha 补偿策略

| rc.7 限制 | 风险 | Spike 中的补偿假设 |
|---|---|---|
| 无协议版本协商；`serverInfo.version=0.0.1` 且 client 不校验 | 不兼容升级可能静默进入运行时 | 启动前从锁定制品、manifest 和自检命令做带外校验；不依赖 initialize 判断兼容性 |
| 无 cancel、session-close | 无法通过协议中止单个 Run | P0 一 Run 一进程；取消等价于关闭该进程，并由 AlphaX 记录确定终态 |
| `session.event` 广播进程内所有 Session，未过滤 | 多租户或多 Run 可能串流 | Spike 禁止进程复用；一个进程只承载一个 owner-scoped Run |
| `session/prompt` 只返回排队回执，不返回 prompt result | 最终回复与请求因果关系不充分 | AlphaX 以 Run/Session、事件区间、messageId 和 idle 组合归属，不直接相信 SDK `finalResponse` |
| 无原生 prompt-level 恢复语义 | 进程中断后状态不明确 | AlphaX 保存事件与幂等 ToolReceipt；新进程、新 Session 恢复，不宣称原地 resume |
| stdout 必须保持纯 JSON-RPC | 任意日志可破坏协议 | stdout 专用于协议，日志只写 stderr；加入污染测试 |
| `env` 由调用方全量负责 | 误配可能泄露凭证或破坏运行 | Adapter 使用显式 allowlist 构造环境，禁止继承 AlphaX/AlphaBase/数据库凭证 |

## 5. 当前门禁决定

1. 允许创建独立 DSH Dependency Spike。
2. Spike 不修改 Alpha 根 `package.json`、workspace lockfile、业务 Runtime 路由或生产代码依赖。
3. 禁止以 `@deepseek-ai/dsh` 完整 CLI、`dsh-base`、`dsh-headless` 或官方默认 Demo 作为 Alpha 最小运行时。
4. Spike 仅允许精确固定 rc.7 SDK 和审计后的最小 Plugin 闭包；所有依赖使用 exact version 与 integrity。
5. Spike 通过不等于批准集成；通过后仍需用户对更新后的 Dependency Review 和 Alpha RuntimeRelease 候选进行确认。
6. Runtime Double 结果继续标记 `runtime-double`；不得作为真实 DSH 证据。

### 第二轮执行结果

- 运行时启动前校验 25 个 DSH rc.7 包的版本/integrity，以及 lockfile、Profile 关键源码 hash；篡改后拒绝启动；
- 正常关闭、运行中取消、SIGKILL、替代进程重启和孤儿进程检查通过；rc.7 仍无 wire-level cancel；
- 实际 DSH runtime 可在候选 macOS 沙箱 Profile 下启动；网络、文件写入及 Alpha 根文件读取探针均被 OS 拒绝；
- 正常运行期间 `lsof` 未观察到网络 socket；最小环境不含模型、数据库、Tushare、云或代理凭证；
- 恶意/未知 Profile、跨 Run 第二 Session、attestation 篡改均 fail-closed；
- 补证、改参重试、证据充分后停止三类路径均由确定性模型选择，DSH Agent Loop 正确执行；
- 两个临时目录分别执行 `npm ci --ignore-scripts` 与完整门禁，6 份确定性 Evidence hash 全部一致。
- 补强版共 18 项测试，进一步显式覆盖工具挂起、stdin EOF、SIGTERM、stdout 污染、事件串流/重复/乱序、六类禁止插件、五类恶意金融参数和敏感打开文件；
- 离线 Demo 可通过 `npm run demo:dsh-spike` 直接体验；真实模型泳道已于 2026-08-19 使用隔离测试凭证通过：`deepseek-v4-flash` 自主调用 `alpha_lookup` 并形成最终回答，完整问题、工具轨迹和回答已写入 `live-compatibility-report.json`。

因此技术建议由 `READY_FOR_ISOLATED_DEPENDENCY_SPIKE` 升为 `READY_FOR_DEPENDENCY_REVIEW`，建议结论为 `GO_WITH_LIMITATIONS`。是否允许写入 Alpha 根 lockfile 和实现正式 Adapter，仍需用户单独批准。

真实模型泳道不是 Dependency Review 的供应链/协议/安全结论替代项。T063 已解除真实模型兼容性前置阻塞，但当前只完成一个固定问题，十类真实 DSH 回复质量评测和人工评审仍必须在 T045/T049 中完成；既有十类结果仍标记为 `runtime-double`。

详细实施与验收设计见 [dsh-dependency-spike.md](./dsh-dependency-spike.md)。

## 6. 进入正式集成的解除条件

- npm tarball、源码标签和实际运行制品之间建立可复验映射；
- 最小 Plugin 闭包不装载 Shell、PTY、子进程、FS、Web、MCP、Terminal、动态 Plugin 或产品写接口；
- lockfile、integrity、SBOM、许可证、安装脚本和漏洞审计通过；
- JSON-RPC 合同、事件归属、取消、超时、崩溃、重启和 stdout 污染测试通过；
- 恶意配置、恶意工具参数、环境变量窃取和未知插件测试 fail-closed；
- 用确定性模型/工具 Double 证明 Agent Loop 能自主选择和迭代调用唯一受控的 Financial Tool Broker；
- 形成 `GO`、`GO_WITH_LIMITATIONS` 或 `NO_GO` 报告，并获得新的 Dependency Review 批准。
