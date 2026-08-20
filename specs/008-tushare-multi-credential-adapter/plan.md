# Implementation Plan: Tushare 多凭证 Gateway

## Technical Context

- 现有 `TushareClient` 为单 Key POST `api.tushare.pro`；`anns_d` 为独立权限但误走积分 Key。
- 独立权限主路径：SDK 兼容 POST + `TUSHARE_INDEPENDENT_*`；备选 promax GET + `X-API-Key`。
- `MarketData` 端口不变；新增 `getLatestTradeDate()` 消除 AlphaX 直连。

## Structure

```
packages/alphabase/src/tushare/
  catalog.ts, config.ts, gateway.ts, types.ts, errors.ts, probe.ts
  transports/officialPro.ts, sdkCompat.ts, promax.ts, normalize.ts, rateLimit.ts
packages/alphabase/src/market/
  tushareAdapter.ts, tushareHelpers.ts, index.ts (组装 config)
docs/adr/0012-tushare-multi-credential-gateway.md
```

## Risk and Rollback

- C2：模块边界、多密钥、新出站 HTTP。
- 回滚：恢复单 `TushareClient` 路径；移除 env 与 catalog。

## Constitutional Compliance

- Key 仅 AlphaBase；ADR 0005 禁止产品层透传。
- CI 默认 fixture；live 验证 opt-in。
