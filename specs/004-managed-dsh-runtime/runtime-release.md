# RuntimeRelease 部署、升级与回滚合同

P0 使用 AlphaX 管理的本地隔离子进程；生产使用 Durable Queue + Managed DSH Worker Pool。AlphaX 是控制面，DSH 是受托执行域，AlphaBase 是金融事实权威。

`RuntimeRelease` 必须固定：DSH package/source commit/integrity、运行镜像、Curated Profile、Plugin manifest、模型策略、Prompt、Tool/Adapter Contract、沙箱/网络策略、Eval Baseline。Run 创建后版本不可变。

升级执行：供应链审计 → 构建不可变制品 → Adapter 合同 → 固定快照重放 → 回复质量门禁 → Shadow → Canary → 人工批准 → 分阶段切流。Shadow 不写用户状态；旧 Run 不热切版本。

至少保留一个上一批准 RuntimeRelease。回滚只改变新 Run 路由；历史 Artifact 保留生成版本和证据，不静默重写。
