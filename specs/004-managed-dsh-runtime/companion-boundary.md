# AlphaX Companion Plugin 边界

未来 Alpha DSH Plugin 是不可信宿主中的渠道客户端，而非 Alpha 产品内核。宿主 Agent 决定是否委派；AlphaX Super Agent 执行金融研究；AlphaBase 提供事实；AlphaX Final Gate 和 Store 持有最终状态。

Companion 仅通过 OAuth/PKCE 和有限 Scope 调用 Public Edge：`alpha.ask`、Run 状态、Workbench/Inbox 读取、受控 Proposal 和 Deep Link。禁止 AlphaBase/Prisma/Managed Session/Gateway 内部接口、模型凭证、社区 Plugin 继承权限和第二套 Agent Loop。

协议必须协商 plugin/protocol/component schema 版本；未知组件降级为摘要 + Deep Link。写命令绑定 installation、idempotency key 和 resource version。此文档只固化未来边界，Feature 004 不实现 Plugin 或 Public Edge。
