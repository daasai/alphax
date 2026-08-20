# 文档索引

## architecture/ —— 运行基线架构

| 文档 | 说明 |
|---|---|
| [c4.md](architecture/c4.md) | 现状 C4（Context / Container）；目标态见 [agent-os-target.md](architecture/agent-os-target.md) |
| [agent-os-target.md](architecture/agent-os-target.md) | AlphaX Personal Investment Agent OS + DSH Runtime Worker 目标架构 |
| [architecture-audit.md](architecture-audit.md) | Sprint 5 实现核对（非 C4） |
| [ADR 0004](adr/0004-nextjs-sqlite-tushare-baseline.md) | 已被 ADR 0013 取代的 Next.js 单体历史基线 |
| [ADR 0013](adr/0013-separate-alphax-alphabase-processes.md) | Accepted：AlphaX 与 AlphaBase 独立进程、私有 HTTP 契约与凭证隔离 |
| [ADR 0005](adr/0005-limit-pre-v1-data-service-boundary.md) | V1.0 前仅限个人/种子试用；Tushare 只服务 AlphaX |
| [ADR 0012](adr/0012-tushare-multi-credential-gateway.md) | Tushare 多凭证 Gateway（积分/独立/promax 分流） |
| [ADR 0006](adr/0006-alphax-agent-control-plane-dsh-runtime.md) | Accepted：AlphaX Agent Control Plane + DSH Runtime Worker |
| [ADR 0007](adr/0007-independent-alphax-dsh-companion.md) | Accepted：独立 AlphaX + 薄客户端 DSH Companion；Managed DSH 是唯一深研究执行面 |

领域用语在仓库根 [CONTEXT.md](../CONTEXT.md)，不要另造同义词。

## spec/ —— 产品 Spec（对内对齐主文档）

| 文档 | 说明 |
|---|---|
| [Alpha-产品Spec-v0.1.md](spec/Alpha-产品Spec-v0.1.md) | 整合 PRD v0.4.1 + BP v0.4 + 技术调研的初版产品 Spec；运行时章节已被目标架构部分取代，待 Spec v0.2 |

## prd/ —— 产品需求文档（版本历史）

| 版本 | 文档 | 说明 |
|---|---|---|
| v0.5-draft（愿景对齐稿） | [v0.5-agent-os-概要.md](prd/v0.5-agent-os-概要.md) | 将 BP 价值主张接到 Personal Investment Agent OS；未取代 v0.4.1 交互权威 |
| v0.5 AlphaBase 设计草案 | [v0.5-alphabase-industry-evidence-monitoring-design-v0.1.md](prd/v0.5-alphabase-industry-evidence-monitoring-design-v0.1.md) | 金融事实、证据、产业关系、确定性计算与变化检测内核；待架构批准后进入 Spec Kit |
| v0.4.1（当前交互基线） | [v0.4.1-交互与状态收敛.md](prd/v0.4.1-交互与状态收敛.md) | 拆分快速核查/深度研究/持续监控三路；证据状态与复核状态两轴；收敛组件与对象契约 |
| v0.4 | [v0.4-magnifi体验重构.md](prd/v0.4-magnifi体验重构.md) | 以 Magnifi UX 重构信息架构 |
| v0.3 | [v0.3-核心交互对齐.md](prd/v0.3-核心交互对齐.md) | 核心交互与设计系统对齐 |
| v0.2 | [v0.2-ai-native.md](prd/v0.2-ai-native.md) | AI-Native 个股与主题投资研究平台 |
| v0.1 | [v0.1.md](prd/v0.1.md) | 初版 PRD |

## bp/ —— 项目 BP（商业与战略叙事）

| 版本 | 文档 |
|---|---|
| v0.4 | [v0.4.md](bp/v0.4.md) |
| v0.3 | [v0.3.md](bp/v0.3.md) |
| v0.2 | [v0.2.md](bp/v0.2.md) |

## ux-review/ —— 原型体验走查

| 文档 | 说明 |
|---|---|
| [reference-magnifi-fix-round1-2026-08-11.md](ux-review/reference-magnifi-fix-round1-2026-08-11.md) | **第 1 轮自动修复报告**（F01/F02/F03/F06/F11/F21/F22/F28/F30–F32） |
| [reference-magnifi-deep-walkthrough-2026-08-11-r3.md](ux-review/reference-magnifi-deep-walkthrough-2026-08-11-r3.md) | **第 3 轮深度细查**（经验总结 + 全表面清单 + F21–F32） |
| [reference-magnifi-ux-walkthrough-2026-08-11.md](ux-review/reference-magnifi-ux-walkthrough-2026-08-11.md) | 第 1–2 轮汇总（冷启动×Magnifi 镜像 + 假数据专题） |
| [prototype-gap-v0.1.md](ux-review/prototype-gap-v0.1.md) | `prototype-alpha` 与 Magnifi 的体验差距及下一版原型改造建议 |

## research/ —— 前期调研

按主题编号（不代表阅读顺序，`00-overview.md` 是导读）：

| 文档 | 主题 |
|---|---|
| [00-overview.md](research/00-overview.md) | 前期研究总报告（导读） |
| [01a](research/01a-classic-theory-factor-behavioral.md) / [01b](research/01b-ml-altdata-risk-allocation.md) | 经典理论、因子/行为金融、机器学习与另类数据、风险与资产配置 |
| [02-opensource-projects.md](research/02-opensource-projects.md) | 开源量化/AI投资项目全景 |
| [03-ai-investment-platforms.md](research/03-ai-investment-platforms.md) | 竞品分析、多智能体架构、合规监管、技术架构建议 |
| [04](research/04-ai-native-ia-patterns.md) / [05](research/05-ai-native-cross-domain-ui-ue-patterns.md) | AI-Native 信息架构与跨领域 UI/UE 模式 |
| [06](research/06-magnifi-logged-in-ux-audit-2026-08-04.md) / [07](research/07-magnifi-individual-stock-research-page-2026-08-04.md) | Magnifi 登录态 UX 走查、个股研究页设计证据 |
| [08-alphasense-product-research-2026-08-04.md](research/08-alphasense-product-research-2026-08-04.md) | AlphaSense 产品研究 |
| [09-2025-2026-ai-ui-interaction-trends.md](research/09-2025-2026-ai-ui-interaction-trends.md) | 2025-2026 AI UI 交互趋势 |
| [10](research/10-notion-block-architecture.md) / [11](research/11-notion-ai-products-2026.md) | Notion 区块架构与 AI 产品 |
| [12-opensource-deep-analysis-2026-08-06.md](research/12-opensource-deep-analysis-2026-08-06.md) | 面向 Alpha 架构的开源项目深度源码分析（15 个项目、Schema、License 矩阵） |
| [13-founder-v1-live-data-sources-2026-08-07.md](research/13-founder-v1-live-data-sources-2026-08-07.md) | Founder v1 实时数据源边界 |
| [14-founder-v1-holdings-screenshot-import-2026-08-07.md](research/14-founder-v1-holdings-screenshot-import-2026-08-07.md) | Founder v1 持仓截图导入 |
| [15-wechat-open-platform-qr-login-application-2026-08-11.md](research/15-wechat-open-platform-qr-login-application-2026-08-11.md) | 微信开放平台网站应用扫码登录申请流程 |
| [16-pi-agent-feasibility-2026-08-12.md](research/16-pi-agent-feasibility-2026-08-12.md) | pi-mono 作为金融 Agent 基础 Harness 的可行性评估 |
| [17-alphabase-data-source-feasibility-2026-08-13.md](research/17-alphabase-data-source-feasibility-2026-08-13.md) | AlphaBase 数据源覆盖、成本与 MCP/CLI 授权风险评估 |
| [17-deepseek-harness-feasibility-2026-08-14.md](research/17-deepseek-harness-feasibility-2026-08-14.md) | DeepSeek Harness 作为 Alphax 金融 Agent Harness 基础的可行性评估 |
| [18-agent-harness-comparison-2026-08-14.md](research/18-agent-harness-comparison-2026-08-14.md) | Alphax 自研、Pi 与 DeepSeek Harness 对比及选型建议 |
| [20-alphabase-v0.5-data-requirements-and-collection-2026-08-18.md](research/20-alphabase-v0.5-data-requirements-and-collection-2026-08-18.md) | AlphaBase v0.5 数据清单、Tushare 覆盖、定向采集与产业链数据路线 |
| [21-alphabase-open-source-reference-assessment-2026-08-18.md](research/21-alphabase-open-source-reference-assessment-2026-08-18.md) | AlphaBase/AlphaX 可借鉴开源项目的许可证、边界和试点建议 |
| [AlphaX-DSH插件化产品策略.html](research/reports/AlphaX-DSH插件化产品策略.html) | AlphaX 独立产品与 DSH Companion Plugin 的可视化产品策略单页 |
| [AlphaX-DSH-Companion详细目标架构.html](research/reports/AlphaX-DSH-Companion详细目标架构.html) | AlphaX 双入口、Public Edge、Managed DSH Runtime Plane 与信任边界的详细目标架构图（待 Task 3 创建） |
| [_magnifi-official-feature-inventory.md](research/_magnifi-official-feature-inventory.md) | Magnifi 官方功能清单 |

子目录：

- `reports/` —— 深度调研的可视化 HTML 报告（竞品分析、标杆产品设计分析、P0 技术方案调研、MVP 数据源与技术架构方案等）
- `screenshots/` —— Magnifi 产品截图（走查证据）

## 已知缺口 / 待补充

- `docs/research/reports/` 中的 HTML 报告与 `docs/research/*.md` 之间存在少量重叠与先后迭代关系（例如竞品结论在 03 号文档之后又有 `reports/` 中的更新版本），阅读时以日期较新的文档为准。
- 早期 `01a/01b/02/03` 号调研反映的是"多智能体 AI 对冲基金"方向的早期探索；PRD 已经收敛到"判断—证据—复核"工作台方向，这些文档的**理论/开源/合规结论仍然有效**，但其"竞品对标"部分已被 `reports/` 中较新的报告部分取代，详见 [产品 Spec v0.1 §0](spec/Alpha-产品Spec-v0.1.md)。
