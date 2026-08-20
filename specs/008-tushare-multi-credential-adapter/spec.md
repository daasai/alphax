# Feature Specification: Tushare 多凭证 Gateway

**Feature Branch**: `008-tushare-multi-credential-adapter`  
**Created**: 2026-08-19  
**Status**: Approved for implementation

## User Scenarios & Testing

### User Story 1 - 积分与独立权限自动分流

作为 AlphaBase 维护者，我希望积分接口继续走官方 `api.tushare.pro` 与现有 `TUSHARE_TOKEN`，独立权限接口走 SDK 兼容 POST 与新 Key，避免 `anns_d` 等接口误用积分 Key。

**Acceptance**：catalog 中独立 API 仅走独立 URL；积分 API 仅走官方 Host；串台探测失败。

### User Story 2 - 独立主路径失败时可走 promax 备选

作为运维人员，当 SDK 兼容主机超时或 5xx 时，独立接口可自动或探测模式下走 promax GET，且积分接口永不备选。

**Acceptance**：`TUSHARE_PROBE_FORCE_PROMAX=1` 下 `anns_d` 走 promax；同开关下 `daily` 仍走官方。

### User Story 3 - 产品端口无感升级

作为 AlphaX 开发者，我仍通过 `getMarketData()` 取数；`getDisclosures` 在独立凭证配置下可返回公告；`status`/`indices` 不再直连 TushareClient。

**Acceptance**：`MarketData` 契约保持；新增 `getLatestTradeDate()`；fixture 与 live 均可用。

## Requirements

- **FR-001**：在 `packages/alphabase/src/tushare/` 实现 Gateway 与三 Transport（official、sdk、promax）。
- **FR-002**：显式 catalog 区分积分与独立 API；未知 API 默认积分官方路径。
- **FR-003**：环境变量注入凭证；禁止 token 进 git/日志/测试夹具。
- **FR-004**：扩展 live probe（步骤 0–3）产出脱敏报告；CI 仍 fixture。
- **FR-005**：ADR 0012 记录多凭证分流；修订 ADR 0004 已知债务说明。

## Success Criteria

- **SC-001**：mock 单测覆盖路由、串台、备选与响应归一化。
- **SC-002**：arch:lint、lint、test 在 fixture 下通过。
- **SC-003**：本地 live probe 可验证三端（凭证可用时）；缺凭证明确 skipped。

## Non-Goals

- 不把 `stk_auction`/新闻扩进 `MarketData` 产品端口。
- 不引入 Python tushare SDK。
- 不对外暴露 raw `api_name` 透传 API。
