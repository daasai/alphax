# ADR 0003｜Tushare 商用合规确认（关闭 Gate 0 商用闸门）

**状态：** Accepted  
**日期：** 2026-08-10  
**范围：** AlphaX 种子用户发布（reference-magnifi）

## 背景

ADR-0001 规定：任何对外服务、邀请外部测试用户使用真实市场数据，须先取得 Tushare 书面商业合同或书面确认，并新增 ADR 关闭商用闸门。

## 决定

1. **Tushare 商用合规已获书面确认**，允许在种子用户发布阶段对外激活 `MARKET_DATA_PROVIDER=tushare`。
2. 关闭 ADR-0001 第 4 条商用闸门，种子用户环境可使用真实 A 股行情、财务、公告数据。
3. 部署生产环境时 `TUSHARE_TOKEN` 为必填项；`MARKET_DATA_PROVIDER=tushare` 为默认对外配置。
4. 仍遵守 ADR-0001 其余约束：
   - Token 不得提交 git；
   - 不得缓存/分发原始数据给第三方；
   - fixture 模式须明确标注「样本数据」水印。

## 后果

- `.env.example` 标注 `TUSHARE_TOKEN` 为必填。
- 产品对外不再声明「仅本地技术验证 / 非产品授权」。
- fixture 降级路径保留，用于 CI 与离线开发。

## 确认清单

- [x] Tushare 书面商用确认已归档
- [x] ADR-0003 记录关闭闸门
- [x] `.env.example` 更新必填项
