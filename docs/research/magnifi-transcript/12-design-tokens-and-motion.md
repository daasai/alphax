# 12 — Design Tokens & Motion

> 覆盖度：**部分（布局与字体已实测；语义色 hex 仍为目测）** | 证据：A-09 `getComputedStyle`、S-09 DOM、截图分析

## 0. 实测计算样式（A-09，视口 1512×950）

| 目标 | 属性 | 实测值 |
| --- | --- | --- |
| `body` | font-family | **`Inter, sans-serif`** |
| `body` | font-size / weight | `16px` / `400` |
| `body` | color / background | `rgb(0, 0, 0)` / `rgb(255, 255, 255)` |
| `body` | border-color | `rgb(222, 222, 222)`（= `#DEDEDE`，全局描边色） |
| 侧栏图标 | font-family | **`magnifi-icons-regular`**（自建图标字体，非 SVG） |
| 侧栏图标 | font-size | `20px` |
| button | font-weight | `500` |
| button | border-radius | **`6px`** |

关键结论：

1. 正文字体是 **Inter**，不是 system-ui。
2. 全局描边统一为 **`#DEDEDE`**。
3. 按钮圆角是 **6px**（此前目测 8px 偏大）。
4. 侧栏图标由**图标字体** `magnifi-icons-regular` 渲染 —— 复刻若用 SVG 图标库，字重与光学尺寸会不一致，需按 20px 字号对齐。
5. 正文色是纯黑 `#000`，不是 `#111827`。

## 1. 布局 Token（S-09 DOM）

| Token | 值 |
| --- | --- |
| 页面根 | `flex h-screen w-screen flex-col overflow-x-hidden` |
| 主区 | `section flex-1 relative` |
| 内容容器 | `mx-auto w-full max-w-5xl pt-[2.5vh] flex flex-col gap-8 sm:gap-5` |
| 滚动区 | `h-[calc(100%-200px)] overflow-auto scroll-hide scrollbar-hide` |
| 侧栏宽 | ~96px（实测 bounds） |
| Composer 预留 | ~200px 底高（scroll 计算） |

## 2. 色板

| Token | 用途 | 近似 hex |
| --- | --- | --- |
| `bg-page` | 主背景 | `#FFFFFF` |
| `bg-section` | 卡片分隔 | 浅蓝灰 |
| `accent-gold` | 选中侧栏、CTA、My Asks 按钮 | `#E8DCC8` ~ `#C4A962` |
| `accent-gold-text` | Hero 副标题 | 金色 |
| `text-primary` | 标题 | `#111827` |
| `text-label` | PORTFOLIO VALUE 等 | `#9CA3AF` uppercase |
| `positive` | 涨 | `#16A34A` / 亮绿 |
| `negative` | 跌 | `#DC2626` /  coral |
| `badge-owned` | Owned | 蓝底白字 |
| `badge-free` | FREE pill | 灰边 |
| `tab-active` | 个股 tab | 橙 `#EA580C` 下划线 |
| `quick-read-bg` | Quick Read | `#FAF7F2` |
| `chip-suggestion` | 建议问题 | 浅蓝 pill |
| `fab-scroll` | 滚动按钮 | `#000000` 圆 |

## 3. 字体

| 用途 | 规格 |
| --- | --- |
| 族 | **`Inter, sans-serif`**（实测） |
| 图标 | **`magnifi-icons-regular`** @ 20px（实测） |
| 日期 | 小 caps tracking-wide |
| 问候 | text-3xl+ bold |
| 卡主值 | text-2xl+ bold |
| 标签 | text-xs uppercase gray |

## 4. 圆角与阴影

| 元素 | 圆角 | 阴影 |
| --- | --- | --- |
| Composer | ~16–24px | light |
| Modal | ~12px | drop-shadow |
| 个股 overlay | ~12px | medium |
| Intent 卡 | ~8px | subtle |
| CTA 金按钮 | ~8px | subtle |

## 5. 图标

| 位置 | 风格 |
| --- | --- |
| 侧栏 | 细线 monochrome；选中金底 |
| 摘要卡右上 | 灰色 chat bubble |
| Premium | 👑 |
| Ask | ✨ + 金色 pill |

## 6. 动效与时序（A-09 实测）

| 交互 | 实测 |
| --- | --- |
| 页面首屏数据就绪 | **~5–9s**（Investments 表格约 9s 才渲染完） |
| 回答正文流式 | 句子级增量，~4s 起、~30s 完成 |
| 结果表落地 | 正文完成后再追加，~50s |
| Tab 切换 | 即时（同路由状态切换，无导航） |
| 公司页 overlay | 不改 URL，宿主页保留在底层 |
| Premium coach-mark | 页面加载即弹，`Got it` 关闭 |

未测：下划线 slide、modal fade+scale、treemap hover、侧栏折叠 transition 的精确曲线与时长。

## 7. 剩余补证方式

需要精确语义色 hex 时，对具体元素跑 `getComputedStyle`：脚本框架见 [`magnifi-walk.mjs`](../../../scripts/magnifi-walk.mjs) 的 `tokens` 提取段，扩展 `probe` 选择器即可。

## 8. 复刻验收点

- [ ] 字体族 `Inter`；图标字体 20px 光学对齐
- [ ] 全局描边 `#DEDEDE`
- [ ] 按钮圆角 `6px`
- [ ] 正文色纯黑 `#000`
- [ ] `max-w-5xl` + `pt-[2.5vh]` + `gap-8`
- [ ] 金选中态 vs Kevin 2.0
- [ ] uppercase 灰标签
- [ ] treemap 绿/红块
- [ ] 数据就绪前的骨架/加载态（真实首屏要 5–9s）
