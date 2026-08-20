# Feature Specification: AlphaX 与 AlphaBase 双进程迁移

**Feature Branch**: `009-split-alphax-alphabase-processes`  
**Created**: 2026-08-19  
**Status**: Approved for implementation

## User Scenarios & Testing

### User Story 1 - AlphaX 通过独立 AlphaBase 服务取得金融结果

作为 AlphaX 用户，我发起行情或确定性金融研究时，AlphaX 通过受控内部接口取得 AlphaBase 的正式结果，产品体验和证据字段不因进程拆分而退化。

**Acceptance**: 双进程集成测试证明 AlphaX 不在本进程执行行情 Provider 或正式金融计算；AlphaBase 不可用时返回明确失败，且不静默回退。

### User Story 2 - 凭证和用户状态保持隔离

作为系统负责人，我可以分别启动 AlphaX 与 AlphaBase，使 Tushare 凭证只进入 AlphaBase，而 AlphaBase 不读取 AlphaX 用户数据库、长期记忆或私有判断。

**Acceptance**: 环境与契约测试证明两个进程使用独立配置；AlphaBase 请求只包含最小调用声明、金融查询和追踪字段。

### User Story 3 - 架构边界可持续执行

作为维护者，我可以独立启动、停止和验证两个进程，并由 CI 阻止 AlphaX 重新直接导入 AlphaBase 运行时实现。

**Acceptance**: 架构护栏对新增违规样本失败；健康检查、契约版本、超时、幂等和审计字段有确定性测试。

## Requirements

- **FR-001**: AlphaBase 必须提供独立 Node 服务进程与存活、就绪检查。
- **FR-002**: AlphaX 的正式金融数据与确定性计算必须通过唯一 `AlphaBaseClient` 调用 AlphaBase 服务。
- **FR-003**: 生产路径不得在 AlphaBase 不可用时静默回退到进程内 Provider 或计算实现。
- **FR-004**: Tushare 凭证必须只由 AlphaBase 进程读取，AlphaX 不得读取或转发凭证。
- **FR-005**: 跨进程请求必须包含版本、请求 ID、调用方、幂等键、数据截止时间和受限能力声明。
- **FR-006**: AlphaBase 不得接收或反查 AlphaX 用户数据库、长期记忆、私有判断或完整产品意图。
- **FR-007**: AlphaX 与 AlphaBase 必须可以独立启动、停止、重启和健康检查。
- **FR-008**: CI 必须阻止 AlphaX 运行时代码直接导入 AlphaBase 实现模块。
- **FR-009**: 跨进程错误必须使用稳定错误码区分不可用、超时、未授权、契约不兼容和上游数据失败。
- **FR-010**: 迁移必须保留 fixture 默认 CI 与来源、时间、口径、单位、数据状态和计算版本语义。
- **FR-011**: ADR 0013、C4、AGENTS.md 和运行说明必须与双进程现实一致。
- **FR-012**: 不得自动 commit、merge、部署、写生产数据或开放 AlphaBase 公网端口。

## Success Criteria

- **SC-001**: 双进程测试完成代表性行情和确定性计算请求。
- **SC-002**: 停止 AlphaBase 后，AlphaX 在规定超时内明确失败且没有进程内回退。
- **SC-003**: AlphaX 在没有 Tushare 凭证时通过全部 fixture 验证。
- **SC-004**: 契约、鉴权、版本、幂等、超时和错误映射测试通过。
- **SC-005**: 架构护栏负验证证明新增运行时直连会使检查失败。
- **SC-006**: `verify:changed -- 009-split-alphax-alphabase-processes` 与 Evidence Bundle 通过。

## Edge Cases

- AlphaBase 尚未就绪、契约版本不兼容、请求执行后响应超时。
- 重复幂等键携带不同请求体。
- AlphaBase 返回 partial、stale、conflict 或 failed 状态。

## Non-Goals

- 不选择或部署生产容器平台、Service Mesh、Queue 或新数据库。
- 不开放公众 AlphaBase API，不允许本地 Agent 绕过 AlphaX Gateway。
- 不改变用户数据库 Schema、Managed DSH 权限或数据许可范围。

## Assumptions

- 使用版本化内部 HTTP/JSON 和 Node 原生 `fetch`，不新增运行时依赖。
- 本地服务绑定 loopback；生产网络和进程管理器后续选型。
