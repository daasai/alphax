"""Run the optional Tushare probe and persist only a non-sensitive summary."""

from __future__ import annotations

import json
from pathlib import Path

from evidence_graph_factory.live_probe import run_live_probe


if __name__ == "__main__":
    result = run_live_probe()
    Path("artifacts").mkdir(exist_ok=True)
    Path("artifacts/live-probe-summary.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(json.dumps({"runs": [{"dataset": run["dataset"], "status": run["status"]} for run in result["runs"]]}, ensure_ascii=False))
