"""Optional low-frequency Tushare probe that never writes raw provider data."""

from __future__ import annotations

import hashlib
import json
from datetime import date, timedelta
from typing import Any, Callable


PROBE_FIELDS = {
    "stock_company": "ts_code,com_name,com_id,main_business,website",
    "index_member_all": "l1_code,l1_name,l2_code,l2_name,l3_code,l3_name,ts_code,name,in_date,out_date",
    "fina_mainbz": "ts_code,end_date,bz_item,bz_code,bz_sales,update_flag",
    "anns_d": "ann_date,ts_code,name,title,url,rec_time",
}


def _summary(dataset: str, frame: Any) -> dict[str, Any]:
    columns = list(getattr(frame, "columns", []))
    row_count = int(len(frame))
    required = PROBE_FIELDS[dataset].split(",")
    present = [field for field in required if field in columns]
    # A digest of schema + cardinality verifies replay behaviour without retaining records.
    digest_payload = {"dataset": dataset, "columns": sorted(columns), "row_count": row_count}
    return {
        "dataset": dataset,
        "status": "passed" if set(required).issubset(columns) else "partial",
        "row_count": row_count,
        "field_completeness": round(len(present) / len(required), 4),
        "fields": sorted(columns),
        "summary_hash": hashlib.sha256(json.dumps(digest_payload, sort_keys=True).encode()).hexdigest(),
    }


def _unverified(reason: str) -> dict[str, Any]:
    return {
        "schema_version": 1,
        "runs": [{"dataset": dataset, "status": "unverified", "reason": reason} for dataset in PROBE_FIELDS],
    }


def _failure_reason(exc: Exception) -> str:
    """Classify provider failures without preserving provider payloads or messages."""
    message = str(exc).lower()
    if "没有接口" in str(exc) or "permission" in message or "权限" in str(exc):
        return "PermissionDenied"
    if "connection" in message or "network" in message:
        return "ConnectionError"
    return type(exc).__name__


def run_live_probe(client_factory: Callable[[], Any] | None = None) -> dict[str, Any]:
    """Use existing local Tushare credentials only; do not accept or print tokens."""
    try:
        if client_factory is None:
            import tushare as ts

            # This accesses Tushare's configured local token internally but never exposes it.
            if not ts.get_token():
                return _unverified("No configured Tushare token in the current environment.")
            client = ts.pro_api()
        else:
            client = client_factory()
    except Exception as exc:  # pragma: no cover - environment-dependent
        return _unverified(f"Tushare client unavailable: {type(exc).__name__}")

    end = date.today()
    start = end - timedelta(days=31)
    calls = {
        "stock_company": lambda: client.stock_company(ts_code="600519.SH", fields=PROBE_FIELDS["stock_company"]),
        "index_member_all": lambda: client.index_member_all(ts_code="600519.SH", fields=PROBE_FIELDS["index_member_all"]),
        "fina_mainbz": lambda: client.fina_mainbz(ts_code="600519.SH", type="P", fields=PROBE_FIELDS["fina_mainbz"]),
        "anns_d": lambda: client.anns_d(
            ts_code="600519.SH",
            start_date=start.strftime("%Y%m%d"),
            end_date=end.strftime("%Y%m%d"),
            fields=PROBE_FIELDS["anns_d"],
        ),
    }
    runs = []
    for dataset, call in calls.items():
        try:
            runs.append(_summary(dataset, call()))
        except Exception as exc:  # pragma: no cover - network/provider dependent
            runs.append({"dataset": dataset, "status": "unverified", "reason": _failure_reason(exc)})
    return {"schema_version": 1, "runs": runs}
