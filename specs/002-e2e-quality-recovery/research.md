# Research: E2E Quality Baseline Recovery

## Decision 1: 在应用来源建立后清理 localStorage

**Decision**: 调整共享测试 helper，使客户端存储清理只在已导航到 AlphaX 来源的页面执行，并验证认证 Cookie 不受影响。

**Rationale**: 当前 Investments `beforeEach` 在第一次导航前调用 `page.evaluate(localStorage...)`；`about:blank` 不允许访问 localStorage，因此 13 条场景在业务断言前统一失败。

**Alternatives considered**:

- 捕获并忽略 SecurityError：拒绝，会掩盖状态没有被清理的事实。
- 删除状态清理：拒绝，会引入测试顺序依赖。
- 全局增加 retry：拒绝，根因是确定性的初始化错误而非偶发失败。

## Decision 2: 测试前置条件必须显式准备目标业务对象

**Decision**: 搜索、通知和披露黄金路径分别建立自己的确定性入口和 Fixture 前置条件，不依赖页面偶然存在的数据。

**Rationale**:

- 搜索页当前不存在“引导式筛选”按钮，但提供“找值得研究的标的”等当前入口；
- 手动刷新通知后页面可能合法处于空状态，现有场景没有先准备关注条件与可触发事实；
- 研究页明确提示录入组合或自选后才展示相关披露，而现有场景没有准备关联对象。

**Alternatives considered**:

- 只替换字符串选择器：拒绝，不能解决数据前置条件和能力契约问题。
- 延长 60 秒超时：拒绝，目标对象根本不存在。
- 修改产品页面恢复旧按钮/固定卡片：暂不采用；只有证据证明是产品回归时才能扩大 scope。

## Decision 3: 视觉基线采用逐页决策，不批量更新

**Decision**: 每个失败页面独立保留 expected、actual、diff、建议结论和人工审批。只有 approved 项可以更新对应快照。

**Rationale**: 7 个页面的差异比例约 2%–4%，显著高于 0.5% 阈值，不能视为字体噪声；批量 `--update-snapshots` 会把潜在回归永久写入基线。

**Alternatives considered**:

- 将阈值提高到当前差异以上：拒绝，会降低未来回归检测能力。
- 自动接受当前渲染：拒绝，视觉契约属于产品责任。
- 暂时 skip 视觉测试：拒绝，Full Gate 必须真实反映未决风险。

## Decision 4: 连续两次 Full Gate 作为稳定性证明

**Decision**: 在同一受支持运行时、Fixture 模式和同一变更集上连续两次获得 47/47。

**Rationale**: 单次通过不足以排除顺序依赖和残留状态；两次运行在成本与置信度之间更适合本轮恢复。

**Alternatives considered**:

- 单次通过：拒绝，无法证明状态隔离。
- 建立 E2E 失败基线：拒绝，Constitution 禁止把 E2E 失败变成通过例外。
- 无限重复直到通过：拒绝，属于隐藏 flaky failure。
