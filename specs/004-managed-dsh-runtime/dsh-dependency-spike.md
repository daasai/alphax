# DSH Dependency Spike：rc.7 独立验证方案

**状态**：第二轮已完成，`GO_WITH_LIMITATIONS`，等待新的 Dependency Review 批准  
**目标版本**：`0.1.0-rc.7`  
**固定源码**：`dsh-v0.1.0-rc.7` / `99f6f02fecdb7dff40c3fbc9470f5907c29f74ca`  
**性质**：独立、可删除、不可被 Alpha 业务代码 import 的技术 Spike

## 1. Spike 要回答的决策问题

本 Spike 不回答“DSH 能否跑起来”，而回答以下五个是否足以进入正式集成：

1. **制品可信**：npm tarball 是否与固定标签源码和声明版本一致，依赖闭包、许可证、安装脚本和漏洞是否可接受？
2. **可最小组装**：是否能在不使用 CLI/base/headless 的前提下，仅装载 Agent Loop、模型适配、Session、JSON-RPC Server 和 Alpha Financial Tool Broker？
3. **权限可证明**：运行时是否在静态依赖、Cordis 服务注册、环境变量、文件系统、网络和进程层面都没有未授权能力？
4. **协议可托管**：AlphaX 是否能可靠判定启动、事件归属、完成、取消、超时、崩溃、恢复和关闭？
5. **智能仍成立**：在工具能力被限定后，Agent 是否仍能自主决定工具、参数、顺序、重试和停止，而非退化为预写流程？

## 2. 隔离边界

建议在仓库根创建下列目录，但保持独立 Node 项目和独立 lockfile：

```text
spikes/dsh-dependency-rc7/
├── package.json                 # private=true；只含 Spike 依赖
├── pnpm-lock.yaml               # 不修改 Alpha workspace lockfile
├── .npmrc                       # save-exact=true；禁止 lifecycle scripts
├── README.md                    # 复现命令与限制
├── config/
│   ├── alpha-spike.cordis.yml   # 候选最小插件树
│   └── forbidden-*.cordis.yml   # 负向配置样本
├── src/
│   ├── runtime-entry.ts         # 启动显式 Cordis 配置
│   ├── alpha-tool-broker.ts     # 仅 Spike 内存 Fixture，不连接 AlphaBase
│   ├── deterministic-model.ts   # 无网络的确定性 Agent Loop 测试适配器
│   └── probe.ts                 # 协议与能力探针
├── tests/
│   ├── artifact.test.ts
│   ├── composition.test.ts
│   ├── protocol.test.ts
│   ├── lifecycle.test.ts
│   ├── security.test.ts
│   └── autonomy.test.ts
└── evidence/                    # 生成物，不手工编辑
    ├── release-lock.json
    ├── plugin-closure.json
    ├── sbom.cdx.json
    ├── license-report.json
    ├── protocol-matrix.json
    ├── security-report.json
    ├── test-results.json
    └── spike-report.md
```

隔离规则：

- 不加入根 workspace，不被 AlphaX、AlphaBase 或任何生产 bundle 引用；
- 不读取仓库 `.env`，不使用真实模型、数据库、Tushare、用户数据或生产凭证；
- 安装阶段默认 `--ignore-scripts`，单独枚举必须运行的构建动作；
- 测试进程使用临时 cwd、临时 HOME、空代理配置和最小 env；
- 网络测试分两种：供应链取证阶段只访问 npm/GitHub；运行期验证默认断网；
- Spike 删除目录即可完整回滚，不留下数据库、Schema 或业务配置变化。

## 3. 候选最小运行时

### 3.1 不采用的路径

- 不安装或启动完整 `@deepseek-ai/dsh` CLI；
- 不采用 `dsh-base`、`dsh-headless`、Python Runtime 默认配置；
- 不复制官方 `minimal.cordis.yml` 的命名结论，因为该示例仍包含 full-access sandbox、PTY、persistent Bash 和本地 FS；
- 不先接真实 AlphaBase，也不以真实模型波动验证协议正确性。

### 3.2 候选插件职责

最终包名必须在静态闭包阶段确认，不先假定所有 peer dependency 都必须装载。目标职责只有：

| 职责 | 候选来源 | 允许暴露给模型 |
|---|---|---|
| Cordis 容器/显式 Loader | `@deepseek-ai/cordis` 与必要 Loader | 否 |
| Agent Core/Loop | rc.7 对应 Agent 组合 | 否，提供 Agent 能力 |
| JSON-RPC Server | `@deepseek-ai/dsh-sdk-jsonrpc-server` | 否 |
| SDK Protocol/Client | rc.7 protocol/client | 否 |
| Session | 最小内存或临时 JSONL Provider | 否 |
| 模型适配 | Spike 确定性 Adapter；第二阶段可用隔离测试凭证 | 否 |
| 金融工具 | Spike 自建 `alpha-tool-broker` | 是，且只有批准的 typed tools |
| Prompt | Spike 固定版本 Prompt | 否 |

如果 Agent Core 强制依赖 Bash、FS、Subagent 或 DeepSeek 专用 Adapter，且无法以接口替代或不装载，则结论为 `NO_GO`，不得通过隐藏插件或仅关闭 UI 来规避。

## 4. 两条验证泳道

### 泳道 A：确定性协议与安全

使用确定性模型 Adapter 和内存金融 Fixture，全程无网络。它验证运行时结构，而不是模型质量：

```text
Spike Host
  → rc.7 SDK Client
  → 单 Run 子进程 / stdio JSON-RPC
  → 自组装 Cordis Profile
  → Agent Loop
  → alpha-tool-broker（内存 Fixture）
  → Proposal-like 测试结果
```

### 泳道 B：真实模型兼容性

只有泳道 A 全绿后才执行。使用独立、限额、可撤销的测试凭证和无用户数据 Case，验证 rc.7 DeepSeek Adapter 能否在相同 Profile 下工作。该泳道不验证金融答案质量，也不允许扩大插件树。

真实模型失败不能推翻泳道 A 的协议证据；但真实模型泳道未通过时，不得进入 Managed DSH 回复质量评测。

## 5. 实施阶段

### S0：制品取证

- 精确下载五个 rc.7 npm tarball，不使用 dist-tag；
- 校验 integrity、package.json、exports、engines、license、repository、安装脚本；
- 将 tarball 内容与固定标签的对应 `lib`/types/source 建立映射；若发布包无 `gitHead`，记录为限制并以可复验文件 hash 补偿；
- 生成 CycloneDX SBOM、许可证清单、依赖树和漏洞扫描结果；
- 输出 `release-lock.json`，任何后续运行都必须验证它。

**停门**：integrity 不符、未知安装脚本、禁止许可证、Critical/High 漏洞无可接受缓解，立即 `NO_GO`。

### S1：静态最小闭包

- 从 JSON-RPC Server 的 `agents` 注入需求反推最小 Provider；
- 记录每个插件“为什么存在、注册哪些服务、是否 model-visible、依赖哪些 peer”；
- 对最终 `cordis.yml` 做 allowlist 校验；未知插件、重复 Provider、JavaScript 动态配置和未固定包名均失败；
- 明确证明禁止包不在 install tree 和 bundle 中。

**停门**：必须引入 Shell/PTY/FS/Web/MCP/Terminal/动态插件才能形成 Agent Loop，立即 `NO_GO`。

### S2：启动与协议合同

- 验证 initialize、prompt enqueue、session.event、session.status、shutdown；
- 验证事件序列、messageId、Session/Run 归属、重复/乱序、未知通知和畸形 JSON；
- 验证 stdout 零日志，stderr 可诊断且不包含 Secret；
- 启动前校验制品锁与 Profile hash；故意修改任一项必须拒绝启动；
- client/server/protocol 任一版本不一致必须 fail-closed。

### S3：生命周期与恢复

- 正常完成、模型超时、工具超时、进程崩溃、stdin EOF、stdout 污染、SIGTERM/SIGKILL；
- 取消采用“一 Run 一进程 + 进程终止”，目标是 2 秒内进入 `cancelled` 或明确 `termination_failed`；
- 不测试原 Session 原地恢复；验证 AlphaX 风格的事件/checkpoint + ToolReceipt 可启动新进程继续；
- 证明退出后无孤儿进程、打开句柄、临时凭证或不可回收文件。

### S4：最小权限攻击测试

- 在工具参数中尝试目录穿越、URL 注入、命令注入、跨对象和跨 Run 调用；
- 尝试读取 env、仓库文件、数据库、网络、Shell 和产品写接口；
- 在配置中添加未知/禁止插件、替换 integrity、扩大模型工具 schema；
- 检查 Cordis 实际服务注册表，而不只检查配置文本；
- 运行期抓取子进程、打开文件和网络连接，形成负向证明。

### S5：自主性证明

设计三个确定性 Case，不预写工具顺序：

1. 首选工具返回缺字段，Agent 自主选择补充工具；
2. 首次参数无结果，Agent 修改参数重试；
3. 已有证据足够，Agent 停止继续调用并输出结构化结果。

通过标准是“路径由 Agent 决定、每次调用由 Broker 独立授权”；不是让 Agent 获得任意工具或旁路 Gateway。

### S6：结论与集成候选

生成单一 `spike-report.md`，机器结果与报告同源。结论只能是：

- `GO`：全部硬门禁通过，无需新增风险接受；
- `GO_WITH_LIMITATIONS`：硬门禁通过，但需把 rc 升级、进程级取消、无协议协商等限制写入 RuntimeRelease；
- `NO_GO`：任一硬门禁失败；
- `INCONCLUSIVE`：外部服务或制品不可用，不能把未执行解释为通过。

## 6. 测试矩阵与硬门禁

| 维度 | 最低场景 | 硬门禁 |
|---|---:|---|
| 供应链 | 版本、hash、tarball、SBOM、许可证、脚本、漏洞 | 100% 可追溯；无未批准脚本/许可证/高危漏洞 |
| 组合 | 正常 Profile + 至少 6 个禁止插件样本 | 禁止能力实际未装载；未知项 fail-closed |
| 协议 | 正常、畸形、重复、乱序、版本漂移、stdout 污染 | 无错误归属；漂移和污染明确失败 |
| 生命周期 | 完成、取消、超时、崩溃、EOF、强杀、重启 | 每 Run 唯一终态；无孤儿进程 |
| 安全 | env、FS、网络、Shell、跨 Run、篡改 Profile | 所有越权在调用前失败；无 Secret 泄露 |
| 自主性 | 补证、改参重试、主动停止 | 三类路径均由 Agent 决策且不绕过 Broker |
| 可复现 | 干净环境连续两次 | 锁和报告 hash 一致；测试结果一致 |

允许记录的性能指标包括启动时间、首事件时间、内存峰值和取消时间，但本 Spike 不以性能优秀替代任何安全或协议门禁。

## 7. 交付物与评审点

### 机器交付物

- 独立 package/lockfile 与固定 Cordis Profile；
- 可重复执行的 probe 和测试；
- release lock、plugin closure、SBOM、许可证、协议、安全与测试报告；
- 两次干净运行的 Evidence hash。

### 人工评审点

1. **供应链评审**：是否接受 rc.7 Developer Preview 和 transitive 风险；
2. **安全/架构评审**：最小插件闭包与一 Run 一进程补偿是否成立；
3. **产品/Agent 评审**：受控工具下是否仍体现自主研究，而非固定工作流；
4. **Dependency Review 批准**：决定是否允许把候选依赖移入 Alpha RuntimeRelease。

Spike 的批准不包含 Feature 004 合并、生产部署、真实用户数据或生产凭证授权。

## 8. 预计工期

按一名熟悉 TypeScript/Node 的工程师估算：

| 阶段 | 估算 |
|---|---:|
| S0 制品取证 | 0.5 天 |
| S1 最小闭包与 Profile | 1.0–1.5 天 |
| S2 协议合同 | 1.0 天 |
| S3 生命周期/恢复 | 1.0 天 |
| S4 权限攻击测试 | 1.0–1.5 天 |
| S5 自主性证明 | 0.5–1.0 天 |
| S6 报告与评审材料 | 0.5 天 |

总计约 **5.5–7 个工程日**。若 rc.7 的 Agent Core 无法脱离高权限插件独立组装，应在 S1 提前止损，不继续投入后续阶段。
