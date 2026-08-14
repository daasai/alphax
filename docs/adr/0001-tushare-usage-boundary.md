# ADR 0001｜Tushare 使用边界（Gate 0）

**状态：** Accepted  
**日期：** 2026-08-08  
**范围：** Alpha Founder Alpha（本地技术验证）

## 背景

`research/13-founder-v1-live-data-sources-2026-08-07.md` 核实结论：Tushare 标准协议授予的是个人、不可转让、非商业用途许可；Founder-only 不等于个人非商业用途已成立。

## 决定

1. 当前阶段允许使用个人 Tushare token **仅用于本地非商业技术验证**（开发者本机、fixture 录制、接口探针）。
2. 该用法 **不代表产品授权成立**，不得据此：
   - 部署对外服务；
   - 邀请外部测试用户使用真实市场数据；
   - 进行商业展示、销售或付费试用；
   - 缓存/分发原始数据给第三方。
3. 默认运行模式为 `MARKET_DATA_PROVIDER=fixture`。仅在本机显式设置 `MARKET_DATA_PROVIDER=tushare` 且提供 `TUSHARE_TOKEN` 时访问真实接口。
4. 任何“上线、邀请用户、商业展示、对外演示含真实行情”动作，必须先取得 Tushare 书面商业合同或书面确认，并新增 ADR 关闭本闸门。
5. Token、原始响应中的密钥不得提交到 git；fixtures 仅保存脱敏样本。

## 后果

- 外部可用性测试只能使用 fixture/mock 数据。
- 产品文案与 README 必须声明“本地技术验证 / 非产品授权”。
- Gate 0 通过不等于可以跳过商用授权。

## 确认清单

- [ ] Founder 确认理解本 ADR
- [ ] `.env` 仅存在于本机且已加入 `.gitignore`
- [ ] README 写明授权红线
- [ ] 商用前重新打开授权评审
