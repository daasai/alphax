# DSH rc.7 Dependency Spike

这是 Feature 004 的独立技术 Spike，不属于 Alpha npm workspace，也不得被
`packages/alphax` 或 `packages/alphabase` 引用。

## 当前状态

第二轮已完成：

- S0–S2：制品锁、最小闭包、启动前 attestation 与真实 JSON-RPC 闭环；
- S3：完成、运行中取消、崩溃、重启、stdout 纯净和无孤儿进程；
- S4：最小 env、恶意 Profile、跨 Run、篡改、OS 级网络/文件负向验证；
- S5：补证、改参重试、证据充分主动停止三类确定性自主路径；
- S6：两个临时目录分别 `npm ci` 后运行全门禁，确定性 Evidence hash 一致。

本 Spike 不连接真实模型、AlphaBase、数据库或用户数据。通过只代表候选依赖已具备
进入新一轮 Dependency Review 的证据，不代表已批准进入 Alpha lockfile、合并或生产。

## 复现

必须使用 Node `^22.19.0 || >=24.0.0`：

```bash
npm install --ignore-scripts
npm run verify
npm run verify:reproducibility
```

所有机器证据生成到 `evidence/`。`npm audit` 的退出码会记录到报告；High/Critical
漏洞会使测试失败。

## 直接体验 Demo Agent

离线模式不需要任何凭证，仍通过真实 rc.7 SDK client、stdio JSON-RPC、Agent Loop 和受控金融工具：

```bash
npm run demo:dsh-spike
```

建议依次尝试：

- `缺少 510300 持仓结构时请自主补证`
- `首次查不到时请改用证券代码重试`
- `研究 510300，证据足够就停止`

如需体验真实 DeepSeek 模型，在 Spike 目录的 `.env` 填入隔离测试凭证：

```dotenv
DEEPSEEK_API_KEY=你的测试密钥
# 可选；留空时使用 deepseek-v4-flash
DEEPSEEK_MODEL=
```

然后从仓库根执行：

```bash
npm run demo:dsh-spike:live
npm --prefix spikes/dsh-dependency-rc7 run verify:live
```

`.env` 被根目录与 Spike 双重 `.gitignore` 忽略；运行脚本只在显式 live 模式读取它。
真实模型模式只向子进程传递 `DEEPSEEK_API_KEY`，仍只提供获准的
`alpha_lookup(510300)` Fixture 工具。它是体验泳道，不属于离线安全门禁，也不允许
真实用户数据、AlphaBase 或生产凭证。
