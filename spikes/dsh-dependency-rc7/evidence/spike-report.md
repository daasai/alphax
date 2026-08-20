# DSH Dependency Spike 第二轮报告

**日期**：2026-08-18  
**候选版本**：`0.1.0-rc.7`  
**源码提交**：`99f6f02fecdb7dff40c3fbc9470f5907c29f74ca`  
**结论**：`GO_WITH_LIMITATIONS`，已具备新的 Dependency Review 条件；不等于集成、合并或生产批准。

## 1. 结论

第二轮关闭了第一轮留下的四类关键证据缺口：启动前版本与制品校验、进程生命周期、运行时最小权限，以及多步自主工具路径。独立 Spike 在两个临时目录中分别完成干净安装和全门禁，确定性 Evidence hash 一致。

建议允许下一步把当前最小闭包作为 Alpha `RuntimeRelease` 候选，实施正式 `ManagedDshRuntime` Adapter；仍不得采用完整 DSH CLI/base/headless，也不得去掉一 Run 一进程、OS 沙箱、环境 allowlist、Financial Tool Gateway 和 Final Gate。

## 2. 第二轮结果

| 门禁 | 结果 | 机器证据 |
|---|---|---|
| 启动前 attestation | PASS | 25 个 DSH 包版本/integrity；8 个关键文件 hash；篡改拒绝 |
| JSON-RPC 与 stdout | PASS | 真实 client/server 闭环；27 条通知；stdout 每行均为 JSON-RPC |
| 生命周期 | PASS | 正常关闭、模型/工具挂起、stdin EOF、SIGTERM、SIGKILL、替代进程重启；无孤儿进程 |
| 取消时限 | PASS | 挂起工具实测约 522ms 完成强制回收，低于 2 秒门槛 |
| 最小环境 | PASS | 仅 `PATH`、`LANG`、`NODE_NO_WARNINGS`；无模型/数据库/金融数据凭证 |
| OS 网络/FS | PASS | 实际 runtime 在候选 macOS Profile 下启动；网络、文件写入、Alpha 根文件读取被拒绝 |
| 运行期 socket | PASS | `lsof` 未观察到网络 socket |
| Profile/跨 Run/篡改 | PASS | 六类禁止插件、第二 Session、伪造 attestation 均 fail-closed |
| 恶意工具参数 | PASS | 目录穿越、URL、命令注入、跨对象与换行注入均在 Broker 拒绝 |
| Agent 自主路径 | PASS | 补证、改参重试、证据充分主动停止 3/3 |
| 测试 | PASS | 18/18 |
| 两次干净复现 | PASS | 2 次 `npm ci --ignore-scripts` + 全门禁；6 份确定性 Evidence hash 一致 |

## 3. 自主性证据的正确解释

三类 Case 的下一步工具选择来自确定性模型输出，宿主只注册工具能力与授权规则，没有为每个 Case 编写工作流：

1. `alpha_primary` 返回 `missing: holdings` 后，模型选择 `alpha_supplement`；
2. `alpha_search(沪深300?)` 返回空结果后，模型改为 `alpha_search(510300)`；
3. `alpha_lookup(510300)` 返回充分证据后，模型直接形成回答，不继续调用。

这证明 rc.7 Agent Loop 支持受控能力下的动态多步决策，但不证明真实模型在开放输入上的回复质量。真实模型兼容性和十类金融问答质量仍由 Feature 004 的 DSH Reply Quality Evaluation 门禁负责。

## 4. 仍需接受的限制

- rc.7 是 Developer Preview，升级必须形成新 RuntimeRelease、重新取证和 Canary，不能追随 dist-tag 自动更新；
- 协议没有 wire-level cancel；P0 取消语义必须是关闭整条 one-run-per-process runtime；
- initialize 的 `serverInfo.version=0.0.1` 不能代表 npm 版本，必须保留带外 attestation；
- SDK Server 发布包仍静态包含 DeepSeek 网络 Adapter 依赖；当前通过不挂载、无凭证和 OS 断网共同补偿；
- macOS `sandbox-exec` 证据只验证候选开发策略；Linux 生产环境仍需以容器、只读文件系统、seccomp/进程策略和默认拒绝 egress 独立复验；
- 供应链、安全和自主性主门禁没有使用真实模型、AlphaBase、数据库、用户数据或生产凭证；独立泳道 B 仅使用隔离测试凭证、真实 DeepSeek 模型和本地 Fixture 验证兼容性。

## 5. 可复现证据

- `runtime-attestation.json`：启动前版本与 8 个关键文件 hash；
- `protocol-matrix.json`：真实 JSON-RPC 事件与工具闭环；
- `lifecycle-report.json`：关闭、取消、强杀、重启、孤儿进程与 stdout；
- `security-report.json`：OS 沙箱、socket、Profile、跨 Run、环境和篡改；
- `autonomy-report.json`：三类自主路径；
- `reproducibility-report.json`：两次干净安装的 Evidence hash。

两轮一致 hash（节选）：

```text
runtime-attestation.json  7f59e2cad9b8c70ba4c39d4e21c13c28528bf72a49a9bcfc7f73007b4ec06a59
protocol-matrix.json      72765e41066eca020524bb650731506c4d760d7dd7902ecc16dd9bed9dca8a3b
autonomy-report.json      b40b1c64d5201e8282f0be9a565d27cb73691c7c6580fc4ad143c35d8fc92134
```

## 6. 待审批事项

请求新的 Dependency Review 仅确认：允许将该精确 rc.7 最小闭包作为 Feature 004 正式 Adapter 的候选依赖，写入 Alpha 根 lockfile，并继续 T002/T005/T017–T020。

该批准不包含合并、生产部署、真实用户数据、真实模型凭证、社区插件、任意网络/Shell/MCP、产品写接口或交易能力。

## 7. 真实模型泳道与 Demo

离线 Demo 已通过真实 rc.7 SDK/JSON-RPC/Agent Loop 和受控工具运行，可从仓库根执行 `npm run demo:dsh-spike`。真实 DeepSeek 体验可通过 Spike 本地、被 Git 忽略的 `.env` 配置隔离测试凭证后，从仓库根执行 `npm run demo:dsh-spike:live`。

2026-08-19，泳道 B 使用真实 `deepseek-v4-flash` 通过固定问题兼容性验证：Agent 自主选择并调用 `alpha_lookup({"symbol":"510300"})`，工具成功返回后形成包含证据、推断、限制和合规声明的最终回答。完整问题、工具轨迹和回答见 `live-compatibility-report.json`，状态为 `PASS`；凭证未写入报告或 Git。

该样本证明真实 Provider、DSH Agent Loop、受控工具与最终回答可以闭环，不等于真实模型回复质量已经整体通过。回答中还出现了 Fixture 未提供来源的市场常识描述，虽被明确标为非本次证据，仍应在十类专项评测中按引用完整性和错误主张规则审查。
