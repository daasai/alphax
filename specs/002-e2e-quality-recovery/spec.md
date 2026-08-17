# Feature Specification: E2E Quality Baseline Recovery

**Feature Branch**: `002-e2e-quality-recovery` *(planned; isolated workspace not yet created)*

**Created**: 2026-08-17

**Status**: Awaiting C2 Implementation Approval

**Input**: User description: "启动 Feature 002，恢复全量 E2E 质量基线，禁止通过扩大豁免、降低断言或未经确认覆盖视觉快照来获得通过。"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 获得可重复的 E2E 运行环境 (Priority: P1)

作为 Alpha 开发者，我希望同一套测试前置条件在每条场景开始前都建立正确的浏览器来源、登录态和 Fixture 数据，使失败代表产品或测试契约问题，而不是测试初始化顺序导致的偶发错误。

**Why this priority**: 当前 13 条投资场景在执行第一条业务断言前即因浏览器存储访问失败，阻断了后续真实问题的识别。

**Independent Test**: 单独连续运行 Investments 测试集两次；每次都完成环境初始化，且不再出现浏览器存储来源权限错误。

**Acceptance Scenarios**:

1. **Given** 一个全新的浏览器页面，**When** 测试清理客户端状态并建立测试用户会话，**Then** 清理动作必须发生在有效应用来源中且不影响认证 Cookie。
2. **Given** 测试数据库为空或已有重复测试数据，**When** 场景准备投资组合和自选数据，**Then** 测试获得同一组可识别数据且不会因重复初始化失败。
3. **Given** 任意 Investments 场景独立运行，**When** 场景完成前置准备，**Then** 它不依赖此前其他场景留下的浏览器状态或执行顺序。

---

### User Story 2 - 让黄金路径表达当前有效产品契约 (Priority: P2)

作为产品与研发评审者，我希望黄金路径断言验证已经确认的用户能力，而不是依赖已经移除的按钮文案、未被确定性创建的数据或偶然页面内容。

**Why this priority**: 当前 3 条黄金路径分别依赖已消失入口、未准备的提醒数据和不存在的披露卡片，无法区分产品回归与测试陈旧。

**Independent Test**: 单独运行黄金路径测试集；所有场景使用可访问角色或稳定语义定位，并能用 Fixture 前置条件重复复现目标能力。

**Acceptance Scenarios**:

1. **Given** 当前搜索页提供已确认的研究入口，**When** 用户从该入口开始引导式研究，**Then** 场景验证进入对话、澄清和后续筛选的完整能力，而不是固定旧按钮名称。
2. **Given** 通知页没有天然产生提醒，**When** 测试验证已读与已处理状态，**Then** 测试必须先以确定性方式创建满足条件的提醒或明确验证空状态，不得等待偶然数据。
3. **Given** 研究页没有与测试用户相关的披露，**When** 测试验证披露研究入口，**Then** 测试必须先准备关联对象与披露，或改从仍受支持的披露入口验证同一能力。

---

### User Story 3 - 只更新经过审阅的视觉基线 (Priority: P3)

作为产品负责人，我希望每一项视觉差异都能被解释为“预期设计变化”或“非预期回归”，只有前者在人工确认后才能形成新的快照基线。

**Why this priority**: 7 个页面超过现有 0.5% 像素差阈值；直接覆盖快照会让真实布局回归永久失去检测能力。

**Independent Test**: 对每个失败页面生成预期图、实际图和差异图，逐项记录结论；只有标记为已批准的页面可以更新快照，之后视觉测试连续两次通过。

**Acceptance Scenarios**:

1. **Given** 一个视觉测试失败，**When** 评审者查看预期、实际和差异证据，**Then** 必须记录接受、修复或暂缓三种决定之一及理由。
2. **Given** 差异被判定为预期变化，**When** 更新视觉快照，**Then** 只更新对应页面，不得批量覆盖未评审页面。
3. **Given** 差异被判定为产品回归，**When** 开发者处理该项，**Then** 应修复产品表现并保留原快照。

### Edge Cases

- 测试数据库残留同名组合、已读提醒或历史对话时，场景仍必须幂等并能独立运行。
- Fixture 未能产生提醒或披露时，测试必须快速给出可诊断失败，不得以延长超时掩盖问题。
- 实际页面同时包含多个相似名称时，定位必须基于角色、可访问名称或明确作用域，不能依赖位置顺序。
- 字体渲染、时间戳和动画造成的非业务差异，只能通过稳定化动态区域处理，不得整体放宽视觉阈值。
- 单项测试通过但全量顺序运行失败时，必须保留并修复状态泄漏证据。
- 如果调查表明当前产品行为与 V3 已确认方向冲突，本 Feature 只记录冲突并停止；不得借质量恢复之名实施 V3 产品重构。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 每条 E2E 场景 MUST 在有效应用来源中初始化浏览器存储、认证状态和 Fixture 前置条件。
- **FR-002**: Investments 测试集 MUST 支持独立运行、任意顺序运行和全量顺序运行，不依赖其他场景残留状态。
- **FR-003**: 测试数据准备 MUST 幂等，并为组合、自选、提醒与披露提供可识别、可诊断的确定性结果。
- **FR-004**: 黄金路径断言 MUST 对应当前已确认的用户能力，并优先使用角色、可访问名称和稳定业务语义定位。
- **FR-005**: 修改测试预期前 MUST 记录产品契约依据；不得仅以“当前页面如此”作为接受行为变化的充分理由。
- **FR-006**: 所有失败场景 MUST 生成足以定位问题的截图、Trace 或错误上下文，且不得包含生产凭证或真实用户数据。
- **FR-007**: 每个视觉差异 MUST 形成独立的 Visual Baseline Decision，包含证据、结论、理由和审批状态。
- **FR-008**: 未获得人工视觉确认的页面 MUST NOT 更新快照；不得批量执行无差别快照覆盖。
- **FR-009**: Feature MUST NOT 通过增加 retry、skip、条件跳过、扩大像素阈值、延长无依据超时或新增失败豁免来获得绿色结果。
- **FR-010**: Feature MUST 使用 Fixture 数据和测试认证，不得访问生产数据、生产凭证或未经授权的外部网络。
- **FR-011**: Feature MUST 保持既有 lint 与 TypeScript 精确基线不增长，且不得把 E2E、金融正确性、安全或跨用户问题加入通过基线。
- **FR-012**: 产品源代码变更 MUST 只用于修复经证据确认的真实回归；任何超出 E2E 测试基础设施的产品行为变更必须先扩大 Feature scope 并重新经过 C2 审批。
- **FR-013**: Full Gate MUST 在受支持的 Node 运行时连续两次完成全部 47 条现有 E2E，且两次均为 47/47 通过。
- **FR-014**: Feature 收口前 MUST 运行变更级验证、完整验证并生成包含限制与视觉决策的 Evidence Bundle。

### Key Entities

- **Failure Cluster**: 一组具有同一根因的失败测试，包含受影响场景、复现命令、根因与修复状态。
- **Accepted Behavior**: 测试所保护的当前产品契约，包含来源、用户能力和稳定观察点。
- **Visual Baseline Decision**: 单页面视觉差异的证据与人工决定，状态为 proposed、approved、rejected 或 deferred。
- **Quality Run Evidence**: 一次确定性验证结果，包含运行时、Commit、测试清单、通过/失败数量和产物位置。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Investments 测试集连续两次运行均不出现浏览器存储来源错误，且 13 条场景全部执行到业务断言阶段。
- **SC-002**: 3 条当前失败的黄金路径在 Fixture 环境中连续两次稳定通过，没有新增 retry、skip 或失败豁免。
- **SC-003**: 7 个视觉差异页面达到 100% 决策覆盖，每个页面都有证据、理由和审批状态。
- **SC-004**: 完整 E2E 在受支持运行时连续两次达到 47/47 通过，视觉阈值保持 0.5% 或更严格。
- **SC-005**: `verify:changed` 与 `verify:full` 均通过，现有 lint 15 项和 TypeScript 4 项基线没有增长。
- **SC-006**: 任何开发者仅依据 Feature 文档和 quickstart 即可在 10 分钟内启动目标测试并定位失败证据目录。

## Assumptions

- V3 PRD、现有明确产品文案与可访问交互共同构成产品契约依据；三者冲突时升级给产品负责人，不由测试代码自行裁决。
- 本 Feature 只恢复交付基线，不实现 V3 的新 Super Agent、Generative UI 或动态工作台能力。
- 当前 47 条 E2E 是恢复范围；新增大规模覆盖、性能测试和 lint/TypeScript 债务清理另建 Feature。
- 视觉审批是产品责任转移点，Coding Agent 只能准备对比证据和建议结论。
