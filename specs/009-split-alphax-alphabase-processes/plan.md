# Implementation Plan: AlphaX 与 AlphaBase 双进程迁移

## 影响面声明

- **敏感面**：模块与进程边界、内部 HTTP、服务鉴权、配置、日志、启动方式和架构护栏。
- **ADR 0004**：推翻“单一 Next.js 应用，不是多服务拆分”；独立凭证、故障、审计和服务身份要求使旧结论不再成立。
- **ADR 0005**：不推翻；其 AlphaBase 服务端约束进入当前实施态。
- **依赖**：无新增外部依赖。**Schema**：无 AlphaX 数据库 migration。

## 方案

- 新建 `packages/contracts/` 保存纯 DTO、版本和错误码。
- 在 `packages/alphabase/src/http/` 建立绑定 loopback 的独立 HTTP 服务、健康检查、服务鉴权和审计。
- AlphaX 仅通过 `packages/alphax/lib/alphabase/` 的远程 Client 获取正式金融结果，失败时 fail closed。
- 禁止 AlphaX 运行时代码导入 AlphaBase 的 market、tushare、analytics、services 等实现。
- MCP 保留为受控工具面，不作为 AlphaX 第一方内部协议。

## 实施步骤

1. 固化 ADR 与共享契约。
2. 建立 AlphaBase 服务和契约测试。
3. 建立 AlphaX Client 并迁移正式数据路径。
4. 移除运行时实现直连并加入负验证护栏。
5. 更新 C4/AGENTS/运行说明，执行双进程和全量变更验证。

## 风险与回滚

- 风险 C2；不授权 commit、merge、push、deploy 或生产切换。
- 迁移期间保留旧代码便于回滚，但生产默认不得静默回退。
- 本 Feature 不引入生产进程管理器或新数据库。
- 既有 V3 ETF Fixture 生成器仍是显式离线 Double；它不读取 Provider 或凭证，也不构成本 Feature 的正式金融结果。转正前必须另行迁入 AlphaBase 服务。

## 验证

- 契约、鉴权、双进程、不可用、超时、无回退、凭证隔离和护栏负测试。
- `npm run arch:lint`、fixture lint/test、`verify:changed` 和 Evidence Bundle。
