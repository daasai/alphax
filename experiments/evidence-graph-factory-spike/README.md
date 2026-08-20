# 证据图谱工厂 Spike

隔离实验：验证“12–20 条产业骨架 + 公司候选覆盖 + 按需披露关系”的生产过程，非 AlphaBase 运行时。

## 运行

```bash
python3 -m pytest
PYTHONPATH=src python3 live_probe.py
```

实时探针只使用本机已配置的 Tushare 凭证，调用四个低频、只读接口；没有凭证或权限时输出 `unverified`。脚本不接收、显示或保存 token/原始响应/PDF 正文。
