# V3 视觉证据状态

本隔离实现已准备 `/agent`、Proposal、`/workbenches/[id]` 和 `/inbox` 的可运行界面。用户已明确批准 8 个传统页面因系统字体替换产生的视觉差异，并允许更新这些页面的 Snapshot；该批准不包含 V3 新页面。

- expected：8 个传统页面 Snapshot 按用户限定批准更新；V3 新页面仍待产品确认后建立。
- actual：全量视觉回归已经生成 8 个传统页面的 expected/actual/diff，共 24 张图；系统字体替换导致约 1%–3% 像素差异。稳定评审副本位于 `artifacts/agentic/003-v3-agent-workbench-loop/visual-review/`。
- diff：8 个传统页面差异已由用户人工确认，可更新对应基线；V3 新页面尚无已批准 expected。
- 结论：`legacyVisualBaseline.approved=true`；V3 五项修订完成后，用户已明确批准 `visualBaseline.approved=true`。批准不扩展到移动端或未来新增状态。

## V3 桌面端候选图

已生成 1440 × 1000 的五项候选图：通用 Agent 初始界面、通用输入进入 ETF Skill 后的 Generative UI、Workbench Proposal、长期工作台、聚合 Inbox。候选图及哈希清单位于 `artifacts/agentic/003-v3-agent-workbench-loop/visual-review/v3/README.md`。

Convergence 新增第六项“聚合 Inbox 详情”候选图。原五项批准不自动覆盖该新增状态；第六项须独立人工批准后才能固化为 expected 并重新关闭整体视觉门禁。

根据产品评审，第六项已由“事件数据详情”重构为“投资判断影响详情”：首屏优先呈现可能受影响的判断、需要回答的问题和复核范围；工作台卡片说明原判断基础与本次事件影响；事件版本、计算 ID 和来源下沉至折叠证据区。

用户已明确批准重设计后的第六项桌面视觉基线；候选已固化为 `06-inbox-detail-expected.png`。批准不扩展至移动端、异常态或未来新增页面。

根据产品修正，Agent 首页不再以 ETF 比较定义产品形态；输入层采用“自由问题 + Skills + 投资对象上下文”，ETF 比较仅为首个已接入能力。旧候选图已作废并由新哈希覆盖。

根据第二次产品修正，Composer 在初始态和结果态都固定于内容区屏幕底部；Proposal 打开时隐藏 Composer，保证确认焦点唯一。01–03 候选图已重新生成。

五项图片均已复制为正式 `expected` 基线并绑定文件哈希；`visualBaseline.approved=true`。
