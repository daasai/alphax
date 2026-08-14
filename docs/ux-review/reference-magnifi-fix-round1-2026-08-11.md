# Round-1 自动修复报告 — reference-magnifi

**日期：** 2026-08-11  
**范围：** 走查 F01–F32 中无需产品决策即可修复的项  
**应用：** `alpha/reference-magnifi`（live / Tushare）

---

## 结论

第一轮可自动修复项已落地并通过单元测试与关键路径抽检。Ask 写回 404、假分数、登录露壳、热力图写死 0%、投资页假无行情、叙述 fixture 假价、个股页无现价、自选种子 0 价、披露新闻与用户组合脱节、ROE 重复 key 等 P0/P1 问题已清掉。

---

## 已修复（本轮）

| ID | 问题 | 修复要点 | 验证 |
|---|---|---|---|
| **F01** | Ask UI 用本地 `conv-*` 写消息 → 404 | `startConversation` **await** `/api/conversations` 后再返回服务端 id；本地 id 不再 sync message | 抽检：`POST /api/conversations` 201 → `POST …/{cuid}/messages` 201 |
| **F02** | Premium「62→75」硬编码 | 去掉假分数，改为能力说明文案 | 仪表盘无「从 62」；见新 copy |
| **F03** | `/auth/login` 挂整站壳 | `layout.tsx` 未登录只渲染 `children`，不挂 Sidebar / BottomNav / Overlay / DataBootstrap | 登录页无「仪表盘」「退出」 |
| **F06** | 个股页无现价 | 服务端 snapshot + 页首展示现价/涨跌幅 | `¥415.30 +3.93%`（新易盛） |
| **F11** | 叙述路径用 fixture 假价/假持仓 | 叙述优先拉 `/api/company` 实档；暴露段只认真实组合权重，不用 fixture `position` | 单测已改；生产路径不再短路 fixture |
| **F21** | 热力图 `changePct: 0` | `HoldingsHeatmap` + `useLiveQuotes`；无行情显示「—」 | 抽检无满屏 `▲0.00%` |
| **F22** | 投资页「暂无行情」 | 在 `useMemo` 渲染期 `mergeQuotes`，避免 effect 竞态 | 抽检无「N 个标的暂无行情」 |
| **F28** | 加入自选写入 price/changePct=0 | `StockWatchButton` 只写 ticker/name，价由行情层补 | 代码审查 |
| **F30** | 新闻硬编码 FEATURED_STOCKS | 优先用活跃组合持仓 + 自选；空则回落 featured | 代码审查 |
| **F31** | Overlay 空态 vs API 有数 | AbortController + `credentials`；失败显式 `loadError` | 抽检 overlay 展示 415.3 全档 |
| **F32** | ROE 同日重复 key | 按 `date` 去重后再渲染 | 去掉 React duplicate key 源 |

---

## 验证命令与结果

- `npm test`（vitest + check:copy）：**43/43 通过**
- Playwright 抽检（登录用户「深度走查官」）：F01 / F02 / F03 / F06 / F21 / F22 / F31 见上表

---

## 未动 / 需你决策或第二轮

这些要么是有意产品选择，要么需要设计/文案拍板，本轮未改：

| ID | 原因 |
|---|---|
| **F04** | Trade IA vs 无成交路径 — 有意「研究工作台」边界 |
| **F07** | Hydration 闪烁 — 需系统性 hydration 策略 |
| **F12** | History `mockData` 污染 — 清 localStorage 可缓解；是否删除 seed 需产品定 |
| **F14 / F15 / F16** | ResearchHero /「本周已更新」/ upgrade EXAMPLES 过度宣称 — 文案策略 |
| **F09 / F19 / F20** | 品牌分裂 / mock 残留 / 披露不对称 — 品牌与信息架构 |
| **F29** | 投资页标题闪烁 — 与 F07 同类 |

---

## 残留风险

1. **Ask 创建会话略慢**：需等 conversation create 成功才跳转/写 AI 消息；网络差时体感变长（正确性优先）。
2. **叙述路径依赖 `/api/company`**：Tushare 慢或失败时回落 `/api/ask`，不再展示 fixture 假价。
3. **新闻回落 FEATURED**：无持仓/自选时仍可能出现「示例宇宙」股票——已比硬编码全站好，但仍非「我的」动态。
4. **热更未重启生产 build**：本地 `alphax.sh` live 已验证；正式部署需重新 build/start。

---

## 主要改动文件

- `lib/store.ts` — async `startConversation`
- `lib/useAskSubmit.ts` / `components/shell/GlobalAskBar.tsx` — await 会话 id
- `lib/stockNarrative.ts` — 实档 + 真实暴露
- `app/layout.tsx` — 未登录去壳
- `components/dashboard/PremiumUpsell.tsx` / `HoldingsHeatmap.tsx`
- `app/investments/page.tsx` / `lib/hooks/useLiveQuotes.ts`
- `components/company/CompanyOverlay.tsx` / `lib/company/index.ts`
- `app/stock/[code]/page.tsx` / `StockWatchButton.tsx`
- `app/api/market/news/route.ts`

---

## 建议下一步

1. 你回看仪表盘 / 投资 / Ask / 个股 overlay 做 5 分钟冒烟。  
2. 第二轮专攻文案诚实度（F14–F16）与 hydration（F07/F29）。  
3. 需要的话我可以再开 MR / 提交（本轮未 commit）。
