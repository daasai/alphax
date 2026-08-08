# AlphaX（Magnifi 壳 · A 股 Founder Alpha）

唯一产品应用。保留 Magnifi 八个工作面、全局输入层与 Kevin 视觉语言；后端为确定性 A 股研究与 fixture/Tushare 数据适配。

## 测试用户 Beta（路径 B · Tushare 实时）

1. 复制环境变量：

```bash
cp .env.example .env.local
# 填入 TUSHARE_TOKEN（账号 TOKEN 页获取，勿提交 git）
```

2. 探针验证积分权限：

```bash
MARKET_DATA_PROVIDER=tushare TUSHARE_TOKEN=xxx npm run probe:tushare
```

3. 启动：

```bash
MARKET_DATA_PROVIDER=tushare npm run dev -- -p 3020
```

4. 可选内测门禁：`BETA_ACCESS_CODE=邀请码`（middleware 拦截，URL 带 `?code=邀请码` 即可进入）

5. 部署（Vercel/Railway）：在平台设置 `MARKET_DATA_PROVIDER=tushare`、`TUSHARE_TOKEN`（服务端环境变量），**切勿**使用 `NEXT_PUBLIC_` 暴露 token。

> ADR 0001：5000+ 积分适用于个人/机构数据权限；**对外测试用户**仍建议在取得 Tushare 书面商用确认后正式对外。token 仅放服务端。

## 开发（fixture 默认）

```bash
npm install
cp .env.example .env.local   # 可选；默认 fixture
npm run dev
```

## 测试

```bash
MARKET_DATA_PROVIDER=fixture npm run test
MARKET_DATA_PROVIDER=fixture npm run test:e2e
npm run check:copy
```

E2E 使用端口 `3020`（见 `playwright.config.ts`）。

## 环境变量

| 变量 | 说明 |
|------|------|
| `MARKET_DATA_PROVIDER` | `fixture`（默认）或 `tushare`（仅本机非商业验证） |
| `TUSHARE_TOKEN` | Tushare token（tushare 模式） |
| `USE_LLM_PLANNER` | `true` 启用 DeepSeek 规划（可选） |

详见仓库根目录 [ADR 0001](../docs/adr/0001-tushare-usage-boundary.md)。
