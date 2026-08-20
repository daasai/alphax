# Pi Agent Core Dependency Spike 第二轮报告

> 日期：2026-08-19  
> 阶段结论：`CONTINUE_WITH_RUNTIME_PREREQUISITE`，不是 Dependency Review 批准

## 本轮新增通过

- Node `24.19.0` 下 9 项确定性测试全部通过。
- `Agent.abort()` 的信号传递到模型 stream，运行最终以 `agent_end` 收敛且回到 idle。
- 异步事件 listener 被 Agent 完成语义等待，可作为 Evidence 持久化屏障。
- 环境变量采用显式 allowlist；HOME、AWS 凭据、数据库和代理变量不会进入 Worker 环境。
- Runtime Profile attestation 篡改 fail-closed；即使重新签名，Shell 和额外工具仍被 policy 拒绝。
- Spike 自有执行代码未引入 Shell、FS、HTTP、MCP、`pi-coding-agent` 或动态 loader。
- SQLite Session 写入 message 与 evidence reference 后，关闭旧 repository 并创建新 repository，可以恢复 canonical entries。
- `deepseek-v4-flash` 真实单样本完成一次 `alpha_lookup` 调用和最终中文回答，报告见 `live-deepseek-report.json`。
- Node 24 下两次独立 `npm ci --ignore-scripts` 均安装 95 packages；根 lock 与 installed lock 的两组 SHA-256 分别完全一致。

## 新发现与生产前置条件

1. **Alpha 默认 Node 不满足 Pi engines。** 当前默认 Node `22.17.1`，Pi 0.84.2 要求 `>=22.19.0`。Spike 合规证据已改用项目内 Node `24.19.0`。正式引入 Pi 前，Managed Runtime 镜像必须明确固定 Node 24（或至少 22.19），但本 Spike 不修改根 Node 配置。
2. **SQLite backend 的生产成熟度需单独决策。** Node 22 执行时会提示 `node:sqlite` ExperimentalWarning；Node 24 测试通过。AlphaX 仍应是权威恢复源，Pi Session 只能作为 Runtime 短期上下文与可恢复缓存，不能成为产品事实权威。
3. **进程内 policy 不是 OS sandbox。** 本轮证明了 profile/attestation/allowlist 逻辑，但尚未证明实际 Worker 在 OS 层断网、拒绝敏感文件和无孤儿进程。
4. 真实模型仅完成一次兼容性样本，不能替代自主性、稳定性和金融回复质量评测。

## 剩余硬门禁

- 并行工具完成乱序但结果保持 source order；工具挂起与超时；进程 crash、SIGTERM/SIGKILL、无孤儿进程、stdout 纯净；
- 真正的 OS 断网、敏感文件拒绝、跨 Run/第二 Session 隔离；
- 补证、改参重试、证据充分主动停止三类自主路径；
- crash-tail、compaction 后证据引用和 AlphaX 权威恢复；
- 对完整确定性 Evidence Bundle 进行第二次复现并作最终 `GO/GO_WITH_LIMITATIONS/NO_GO` 判断。

当前仍不得写入 Alpha 根 lockfile、合并或部署。
