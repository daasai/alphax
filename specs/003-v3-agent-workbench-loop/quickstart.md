# 快速验证：V3 P0 黄金路径

## 前置条件

- 使用 Feature Worktree 和受支持 Node Runtime。
- 使用 `MARKET_DATA_PROVIDER=fixture`、Worktree 本地数据库和测试认证。
- 不提供生产 Credential，不启用外部网络。

## 1. 环境与契约检查

```bash
npm run agentic:doctor
npm run verify:quick
```

预期：Doctor 通过；单元、类型与架构检查不增加既有基线。

## 2. 用户故事 1：交互答案

运行 Agent Stream、金融精确性和浏览器测试。预期：

- 新用户进入极简 Agent；
- 两只 Fixture ETF 产生注册组件和证据；
- 修改周期/基准生成新 Artifact；
- 未注册组件安全降级；
- 展示数值与 AlphaBase Snapshot 完全一致。

## 3. 用户故事 2：保存工作台

运行 WorkbenchProposal、Commit 和浏览器测试。预期：

- 可选中三个可持久化组件；
- Proposal 不产生长期状态；
- 明确确认只创建一个版本化 Workbench；
- 左栏渐进出现“我的工作台”；
- 后续会话恢复批准的结构和引用。

## 4. 用户故事 3：更新与聚合 Inbox

预置两个具有兼容 ETF 依赖的工作台，通过 test-only Adapter 注入一个 Fixture SourceEvent。预期：

- 事件只接收一次；
- 记录两个 WorkbenchRun；
- 复用兼容的确定性计算；
- 一条 InboxItem 包含两个 WorkbenchImpact；
- 重放事件不改变数量；
- 非重要事件只产生 Activity。

## 5. 黄金路径和视觉验收

从确定性状态连续运行完整 P0 E2E 两次。retry、skip、阈值放宽和外网保持关闭。每个 V3 页面快照必须单独获得产品批准；Feature 002 的传统截图不是 V3 验收证据。

## 6. 收敛

```bash
npm run verify:changed -- 003-v3-agent-workbench-loop
npm run verify:full
npm run agentic:evidence -- 003-v3-agent-workbench-loop
```

预期：所有 Gate 和 Evidence 完成后才申请合并批准。

