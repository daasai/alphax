# 技术研究：Managed DSH 受控运行时

## R1 固定制品

**决策**：2026-08-18 已核验官方最新候选为 `0.1.0-rc.7`，标签 `dsh-v0.1.0-rc.7` 固定到提交 `99f6f02fecdb7dff40c3fbc9470f5907c29f74ca`；CLI 与 SDK client/protocol/server 均已发布 rc.7。先在独立 Dependency Spike 中核验 tarball、最小插件闭包、SBOM、许可证和协议限制，通过并重新批准 Dependency Review 后才写入 Alpha lockfile。拒绝 `latest`，也不以 Double 冒充真实 DSH。

## R2 子进程窄 Adapter

**决策**：newline-delimited JSON-RPC over stdio；Adapter 将 DSH 事件转成项目 `RuntimeEvent`，SDK 类型不向上泄漏。相比同进程 import，它隔离 RC 崩溃与插件树；相比 HTTP 服务，它不扩大 P0 部署面。

## R3 自主性与权限

**决策**：RunEnvelope 一次性授予工具、对象、数据截点和预算。DSH 自主改变工具、顺序和参数；每次调用仍带幂等键经过 Gateway。Gateway 控制权限，不规定研究路径。

## R4 恢复语义

**决策**：AlphaX 保存归一化事件/checkpoint。中断后基于已完成幂等调用创建新 DSH Session 并提供恢复 Context；未知状态标记 `interrupted`。固定核验版本 SDK 的 cancel/resume 不完整，不宣称原 Session 原地恢复。

## R5 三种事实源

DSH Session 是运行事实；AlphaBase Fact/Calculation/Source 是金融事实；AlphaX Audit/FinalGate 是产品事实。稳定 ID/hash 关联，不互相替代。

## R6 三层回复质量评测

先执行不可豁免确定性规则，再运行固定 Rubric 的 Judge，最后生成问答报告供金融工程和产品评审。报告保存显式计划、行动摘要和工具事件，不保存隐藏思维链。

## R7 证据分栏

报告必须记录 `runtimeKind=managed-dsh|runtime-double`、制品版本与完整性。真实 DSH 集成未通过时 Feature 不得完成。

## R8 RuntimeRelease 与升级

**决策**：升级单位是完整 RuntimeRelease，不是单独 DSH package。使用新旧 Worker Pool 并存、固定快照重放、Shadow/Canary 和按 Run 固定版本；回滚只切换新 Run 路由。

## R9 Companion 独立于 Managed Runtime

**决策**：未来 Alpha DSH Plugin 是通过 Public Edge 调用 AlphaX 的不可信 Companion Client，不进入 Feature 004 的生产运行图。它不得访问 Managed DSH Session、Gateway 内部接口或 AlphaBase，不形成第二套 Super Agent。

## 已知限制

当前研究已刷新到 2026-08-18 的 rc.7。该版本无协议版本协商、无 cancel/session-close，且 `session.event` 对进程内 Session 不过滤；P0 因而采用一 Run 一进程、带外制品校验和 AlphaX 权威恢复。P0 不验证生产网络、分布式恢复、Worker Pool、DSH Web、web fetch、Shell、MCP、社区插件或动态安装。
