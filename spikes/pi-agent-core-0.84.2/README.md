# Pi Agent Core 0.84.2 Dependency Spike

这是与 Alpha monorepo 隔离的依赖验证项目。它拥有独立 `package.json`、lockfile、证据和测试，不属于根 workspace，也不授权把 Pi 写入 Alpha 根依赖。

## 最小闭包

- `@earendil-works/pi-agent-core@0.84.2`
- `@earendil-works/pi-ai@0.84.2`
- `@earendil-works/pi-session-backend-sqlite-node@0.84.2`，仅用于 Session 专项

禁止安装 `pi-coding-agent`，禁止加载 Bash、FS、HTTP、MCP、用户级 `.pi` 配置、动态扩展或任意 Skills。

## 当前阶段

第一轮验证制品、依赖树、许可证、漏洞、最小 Agent Loop、事件顺序和工具拦截。生命周期、OS 沙箱、Session crash-tail、两次干净复现和真实模型泳道在后续门禁中逐步关闭。

## 命令

```text
npm ci --ignore-scripts
npm run verify
```

