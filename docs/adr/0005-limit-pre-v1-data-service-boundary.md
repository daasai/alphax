# ADR 0005｜限制 V1.0 发布前的数据服务与商业边界

日期: 2026-08-13
状态: Accepted

## 上下文（Context）

Alpha 已拆分为两个职责不同的系统：

- **AlphaX**：面向个人与种子用户的研究交互产品，持有用户上下文、Agent 运行时和产品业务状态。
- **AlphaBase**：无状态金融数据与确定性计算基础设施，通过稳定契约供 AlphaX 调用，并在架构上保留未来接入其他 Agent 的能力。

当前真实金融数据由 Tushare 提供。ADR 0003 已确认 AlphaX 种子用户阶段可以启用 Tushare。此后取得的补充许可进一步明确：不超过 10 名种子用户可以通过 AlphaX 或本地 Agent 调用部署在 AlphaBase 上的加工服务，AlphaBase 可以使用项目统一持有的 Tushare Key 取数；但不得将 Tushare 原始接口直接开放、代理转接或以等价方式外放。

V1.0 发布前的目标是验证个人与受控种子用户的研究闭环，不是经营公开收费的数据产品。免费、个人或小范围试用会降低商业分发风险，但不会自动免除数据许可、隐私、安全或金融产品合规义务。

本 ADR 补充并收窄 ADR 0003 的运行范围，不取代 ADR 0001–0004。

## 决策（Decision）

V1.0 正式发布前，我们采用以下边界：

1. **限制产品范围**
   - AlphaX 仅供项目个人使用者和受邀种子用户试用。
   - 不公开售卖、不收取订阅费或数据服务费，不开放无需审核的公众注册。
   - 种子用户采用允许名单管理；试用规模、期限和数据用途可审计。

2. **统一由 AlphaBase 使用 Tushare**
   - 项目统一持有的 Tushare Key 只保存在 AlphaBase 服务端，不进入 AlphaX、本地 Agent、客户端、日志或 Git。
   - AlphaX 通过内部服务接口调用 AlphaBase；WorkBuddy、Codex 等本地 Agent 可以代表已授权种子用户直接调用部署后的 AlphaBase 服务。
   - AlphaBase 必须完成证券解析、口径统一、来源标注、聚合或确定性计算后，再按 AlphaBase 自有工具契约返回结果。
   - 禁止暴露通用 Tushare 查询入口、`api_name/params/fields` 透传、原始响应、Tushare-compatible proxy、token 共享或可以等价重建原始接口的批量导出能力。
   - 公告文件、完整历史序列、全市场明细和其他高可逆数据默认不对外开放；确需提供时必须确认属于补充许可允许的 AlphaBase 加工结果。

3. **限定种子用户访问**
   - AlphaX 与 AlphaBase 共享同一份种子用户允许名单，任一时点最多 10 名获授权用户。
   - AlphaX 和本地 Agent 都必须使用可归属到具体种子用户的身份凭证，不允许共享匿名 Key。
   - 每次 AlphaBase 工具调用记录用户、调用方、工具、数据集、时间窗、返回粒度和结果状态；不得记录 Tushare token。
   - 按用户和工具设置配额、并发限制、日期窗口、结果行数上限与紧急关闭开关。
   - 本地 Agent 的模型服务商属于独立处理链路；只向模型发送完成任务所需的最小结果，不发送 Tushare 原始响应。

4. **保留 AlphaBase 的可扩展设计**
   - AlphaBase 保持 provider-neutral 的领域契约、数据适配器和确定性计算接口。
   - AlphaBase 的 MCP/CLI 工具定义不得写死 AlphaX 用户模型或 Tushare 私有字段。
   - AlphaBase 可以为 AlphaX 和获授权种子用户的本地 Agent 提供相同的加工能力，但鉴权、配额和输出策略可以按调用方收紧。
   - 超出 10 名种子用户或面向其他产品/客户的 Agent 接入不在本许可范围内。

5. **设置 V1.0 发布 Gate**
   - 在开放收费版本、公众注册、超过 10 名种子用户或扩大 Agent 数据工具范围前，必须重新评审数据许可和产品合规。
   - 评审必须书面确认：商业用途、缓存、衍生数据、LLM/Agent 处理、API/MCP 再分发、用户/终端计费、合同终止后数据处置。
   - 通过评审后，以新 ADR 接受、取代或废止本决策；未通过时继续保持本 ADR 的限制。

## 后果（Consequences）

- 产品可聚焦验证 AlphaX 的用户研究闭环，暂不承担通用金融数据平台的商业承诺。
- AlphaBase 可以提前形成稳定的 provider-neutral 接口，为未来接入 WorkBuddy、Codex 和其他 Agent 降低迁移成本。
- 免费试用不能消除合规责任；团队仍需执行访问控制、审计、隐私保护、数据署名和供应商合同约束。
- AlphaX 与获授权种子用户的本地 Agent 可以体验同一套部署后的 AlphaBase 加工能力，无需各自提供 Tushare Key。
- AlphaBase 成为 Tushare 的唯一技术接入点，也成为防止原始接口外放的强制边界；需要实现服务端鉴权、允许名单、输出策略、配额和审计。
- 第三方 Agent 的范围被严格限定为不超过 10 名种子用户的本地 Agent；匿名调用、公开 MCP、通用数据 API 和原始接口代理仍被禁止。
- V1.0 后若要收费或开放通用 Agent 调用，将产生独立的数据采购、法务、计量、多租户隔离和审计成本。

## 相关

- [ADR 0001｜Tushare 使用边界](./0001-tushare-usage-boundary.md)
- [ADR 0003｜Tushare 商用合规确认](./0003-tushare-commercial-compliance.md)
- [ADR 0004｜运行技术基线](./0004-nextjs-sqlite-tushare-baseline.md)
- [AlphaBase 数据源可行性研究](../research/17-alphabase-data-source-feasibility-2026-08-13.md)
