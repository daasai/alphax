# Pi Agent Core 0.84.2 Dependency Spike 最终报告

> 日期：2026-08-19  
> 技术结论：`GO_WITH_LIMITATIONS`  
> 治理状态：等待 Pi Dependency Review；不等于根 lockfile、合并或生产部署批准

## 结论

Pi Agent Core 0.84.2 可以进入 Alpha 的下一阶段 Dependency Review，并可作为 Managed Agent Runtime 的正式 Adapter 候选。它满足 Agent loop、typed tools、工具前置阻断、事件顺序、abort、并行结果归序、Session crash-tail 与真实 DeepSeek 工具闭环需求。

该结论不是无条件 `GO`。Pi 本身没有权限系统，Alpha 必须继续拥有 Worker 进程、OS sandbox、环境 allowlist、Financial Tool Gateway、Run attestation、权威恢复和 Final Gate。任何一项被绕过，都应视为架构违规。

## 通过证据

- 供应链：95 packages；4 个 Pi packages 固定为 0.84.2；无 `pi-coding-agent`；所有 package 有许可证字段；npm audit 为 0。
- 源码绑定：三个直接候选均对应 npm `gitHead=914cf1472e715297caa30db4b9535d534a9eb718`，tarball 与 integrity 已锁定。
- Agent Core：受控工具闭环、越权对象 pre-call 阻断、abort/idle、awaited listener 屏障通过。
- 并行：工具结束事件按实际完成顺序产生，tool results 和后续模型上下文保持原始 source order。
- 自主性：确定性验证主动补证、非法参数被拒后改参重试、证据充分后主动停止。
- Worker：超时终止、崩溃退出码、SIGTERM/SIGKILL、进程组清理、无孤儿进程、stdout 污染拒绝通过。
- OS 隔离：macOS `sandbox-exec` 专项泳道真实拒绝外网和 `/private/etc/passwd`；普通沙箱内测试跳过，沙箱外专项测试通过。
- Session：SQLite 跨 repository 恢复、未完成 operation crash-tail、显式失败终结、compaction 稳定 evidenceId 引用通过。
- 真实模型：Node 24 下 `deepseek-v4-flash` 调用一次 `alpha_lookup` 后生成最终中文回答。
- 复现：Node 24.19.0 下两次干净安装的 root lock 与 installed lock hash 分别一致；最终确定性 Evidence Bundle 连续两次 SHA-256 均为 `37d3976205b39317b9be48ddaa2621c0ab72a8e4bd33b777b81922757a34a9af`。

## 不可取消的限制

1. Managed Pi Worker 必须固定 Node `>=22.19.0`，建议 Node 24；Alpha 当前默认 Node 22.17.1 不合规。
2. one-run-per-process，进程组级取消和强制回收；禁止在 AlphaX Web 进程内嵌 Pi Agent loop。
3. 生产环境必须使用部署平台的 Linux container/seccomp/network policy 等价实现；macOS sandbox 仅证明隔离合同可执行，不是生产部署证据。
4. 仅注入 allowlist 环境；除模型 Provider 网络出口外默认断网；Pi/Plugin 无直接 AlphaBase、Prisma、长期记忆或 Final Gate 写权限。
5. Pi SQLite Session 只作为 Runtime 短期上下文与恢复缓存；AlphaX Run Store、Tool Receipt、Evidence 与 Artifact 始终权威。
6. `pi-ai` 会把多个 Provider SDK 带入 95-package 供应链闭包；升级必须重新生成 SBOM、audit、integrity 和双次复现证据。
7. `node-domexception@1.0.0` deprecated 警告进入升级观察清单。
8. 真实 DeepSeek 目前是单一兼容性样本；回复质量仍由 Alpha 专项评测与人工评审决定。

## 建议 Dependency Review 决策

建议批准：在独立 Feature 分支中把精确版本 `@earendil-works/pi-agent-core@0.84.2` 与 `@earendil-works/pi-ai@0.84.2` 写入根 lockfile，并实现最小 Managed Pi Adapter；SQLite backend 是否进入根依赖应在 Adapter 方案中单独决定。

该批准如获得，也只允许依赖写入和 Adapter 开发，不自动批准合并、生产部署或替换 Runtime Double。
