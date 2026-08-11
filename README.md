# AlphaX（Magnifi 壳 · A 股 Founder Alpha）

唯一产品应用。保留 Magnifi 八个工作面、全局输入层与 Kevin 视觉语言；后端为确定性 A 股研究与 Tushare/fixture 数据适配。

## 快速开始（种子用户）

1. 复制环境变量：

```bash
cp .env.example .env.local
# 必填：DATABASE_URL、NEXTAUTH_SECRET、NEXTAUTH_URL、TUSHARE_TOKEN、DEEPSEEK_API_KEY
```

2. 初始化数据库：

```bash
npx prisma migrate dev
```

3. 启动开发服务器：

```bash
npm run dev
```

4. **测试登录**：未配置 `WECHAT_APP_ID` 或 `AUTH_TEST_MODE=true` 时，访问 `/auth/login` 可使用虚拟用户一键登录（无需微信开放平台）。

5. **Tushare 探针**（可选，验证积分权限）：

```bash
MARKET_DATA_PROVIDER=tushare TUSHARE_TOKEN=xxx npm run probe:tushare
```

## 开发（fixture 模式）

CI 与本地无 token 时使用 fixture 样本数据：

```bash
MARKET_DATA_PROVIDER=fixture npm run dev
```

## 测试

```bash
npm test                    # 单元测试 + check:copy
npm run build               # 生产构建
npm run test:e2e            # Playwright（端口 3021，见 playwright.config.ts）
```

E2E 若本地已有 dev server 占用端口，可设置 `PW_REUSE_SERVER=1`。

## 环境变量

| 变量 | 说明 |
|------|------|
| `DATABASE_URL` | SQLite 路径，如 `file:./alphax.db`（**必填**） |
| `NEXTAUTH_SECRET` | Session 加密密钥（**必填**） |
| `NEXTAUTH_URL` | 应用根 URL（**必填**） |
| `WECHAT_APP_ID` / `WECHAT_APP_SECRET` | 微信 OAuth（生产必填；未配置则启用测试登录） |
| `AUTH_TEST_MODE` | `true` 强制开启虚拟用户登录（开发专用） |
| `MARKET_DATA_PROVIDER` | `fixture`（CI 默认）或 `tushare`（**必填** 于生产） |
| `TUSHARE_TOKEN` | Tushare Pro token（**必填** 于生产，仅服务端） |
| `DEEPSEEK_API_KEY` | LLM 规划器（**必填**，存在时默认启用） |
| `RESEND_API_KEY` / `EMAIL_FROM` | 邮件通知（可选） |
| `BETA_ACCESS_CODE` | 遗留内测门禁（可选，Auth 完成后可废弃） |

详见 `.env.example` 与 ADR：

- [ADR 0001](../docs/adr/0001-tushare-usage-boundary.md) — Tushare 使用边界
- [ADR 0003](../docs/adr/0003-tushare-commercial-compliance.md) — 商用合规已确认

## 架构说明

- **认证**：NextAuth v5 + Prisma adapter；微信 qrconnect 或测试模式
- **数据持久化**：Portfolio / Holding / Watchlist / Conversation 存 SQLite
- **行情**：`/api/market/quote` 实时快照；fixture 模式显示「样本数据」徽章
- **路由守卫**：`proxy.ts`（Next.js 16.3，勿与 `middleware.ts` 并存）

更多细节见 `docs/architecture-audit.md`。
