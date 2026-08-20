# 0012. Tushare 多凭证 Gateway 分流独立权限接口

日期: 2026-08-19
状态: Accepted

## 上下文（Context）

Tushare Pro 分积分接口与独立权限接口（见 [doc_id=290](https://tushare.pro/document/1?doc_id=290)）。项目此前用单一 `TUSHARE_TOKEN` POST 官方 `api.tushare.pro`，导致 `anns_d` 等独立接口权限失败（2002/40203）。种子期已配置独立权限的 SDK 兼容网关与 promax 备选通道。

ADR 0005 要求 Tushare Key 仅存在于 AlphaBase，且禁止对产品暴露 raw `api_name` 透传。

## 决策（Decision）

1. 在 `packages/alphabase/src/tushare/` 建立 **TushareGateway**，作为 AlphaBase 内唯一 Tushare HTTP 编排层。
2. **积分接口**（`daily`、`stock_basic` 等）继续 `POST https://api.tushare.pro`，token = `TUSHARE_TOKEN`。
3. **独立权限接口**（catalog 显式名单，含 `anns_d`、`stk_auction`、新闻类）主路径 `POST {TUSHARE_INDEPENDENT_HTTP_URL}`，token = `TUSHARE_INDEPENDENT_TOKEN`。
4. 独立接口仅在 SDK 主路径网络/5xx 失败时，可选走 promax GET（`TUSHARE_PROMAX_*`）；积分接口 **永不** 备选到第三方 Host。
5. 未知 `api_name` 默认积分官方路径；禁止「失败就换通道」。
6. 产品仍只通过 `MarketData` / `getMarketData()`；Gateway 不对 AlphaX 导出 raw query。
7. `getLatestTradeDate()` 纳入 `MarketData`，消除 `status`/`indices` 对 `TushareClient` 的直连（清偿 ADR 0004 债务）。

## 后果（Consequences）

- `anns_d` 可在独立凭证配置下正常返回公告；未配置时软失败，不回退积分 Key。
- 独立/promax 主机为非官方 Tushare 端点；可用性与 TLS 由运营方承担，须在许可范围内使用。
- catalog 扩容独立 API 需改代码与测试，不可运行时任意添加。
- CI 仍 `MARKET_DATA_PROVIDER=fixture`；live 三端验证为 opt-in。

## 相关

- [ADR 0004](./0004-nextjs-sqlite-tushare-baseline.md)
- [ADR 0005](./0005-limit-pre-v1-data-service-boundary.md)
- [ADR 0009（Proposed）](./0009-expand-seed-alphabase-tushare-data-service-authority.md)
