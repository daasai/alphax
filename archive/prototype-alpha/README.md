# Alpha PRD v0.4 全功能原型

> 目录：`prototype-alpha/`（原 `prototype-prd/`）

基于 [PRD v0.4｜Magnifi 体验重构](../docs/prd/v0.4-magnifi体验重构.md) 的可交互原型。从 `reference-magnifi/`（Magnifi 壳，原 `prototype/`）复制后按 IA 重构。

原 Magnifi 参考原型已合并至仓库根（AlphaX）。

## 栈

Next.js App Router · TypeScript · Tailwind v4 · Zustand · Kevin 2.0 设计 token

## 运行

```bash
npm install
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) → `/home`

## IA（四导航）

| 入口 | 路径 | 能力 |
|---|---|---|
| 首页 | `/home` | 研究脉冲：组合 / 关注 / 继续研究 / 待复核 / 下一问 |
| 提醒 | `/alerts` | 变化收件箱：四段式复核 + 继续观察 / 深度研究 / 记录决定 / 关闭 |
| 我的投资 | `/investments/*` | 总览 · 组合 · 关注 · 研究 · 方法/规则 · 决策记录 |
| 探索 | `/explore` | NL 搜索 · Guide me · 条件编译 · 探索卡 · 保存的探索 |

## 全局 Ask

底部固定输入框：自由输入 + 任务抽屉 + 对象抽屉 + 范围/来源。发送后进入 `/plan` 确认研究计划，再创建工作区。

## 其他路由

- `/plan` — 研究计划确认
- `/workspace/[id]` — 持续研究画布（判断 / 前提 / 证据 / 规则 / 时间线）
- `/company/[code]` — 个股 Bottom Line → 分层（原型内置 300502）

## 边界

只做研究、证据、规则映射与决策记录；无买卖、仓位、目标价或自动交易。
