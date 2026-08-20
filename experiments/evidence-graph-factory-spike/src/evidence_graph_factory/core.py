"""Deterministic, evidence-constrained graph construction for the Spike."""

from __future__ import annotations

import hashlib
import json
from collections import Counter
from typing import Any


VALID_RELATION_KINDS = {"structural", "disclosed", "candidate"}


def _canonical(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def replay_hash(value: Any) -> str:
    """Return a stable digest without retaining the original payload."""
    return hashlib.sha256(_canonical(value).encode("utf-8")).hexdigest()


def relation_is_confirmed(relation: dict[str, Any]) -> bool:
    """Only reviewed, disclosed company relations can enter the fact layer."""
    return (
        relation.get("kind") == "disclosed"
        and relation.get("review_status") == "confirmed"
        and bool(relation.get("source_ref", {}).get("locator"))
        and bool(relation.get("direction"))
        and bool(relation.get("period_end"))
    )


def _validate_theme(theme: dict[str, Any]) -> None:
    theme_id = theme.get("theme_id")
    stages = theme.get("stages", [])
    source = theme.get("source_ref", {})
    if not theme_id:
        raise ValueError("theme_id is required")
    if not 8 <= len(stages) <= 15:
        raise ValueError(f"{theme_id}: stage count must be 8–15")
    if len(set(stages)) != len(stages):
        raise ValueError(f"{theme_id}: stages must be unique")
    if not source.get("locator") or not source.get("published_at"):
        raise ValueError(f"{theme_id}: source locator and published_at are required")


def build_factory_output(payload: dict[str, Any]) -> dict[str, Any]:
    """Build deterministic skeleton graphs and preserve evidence semantics."""
    themes = payload.get("themes", [])
    if not 12 <= len(themes) <= 20:
        raise ValueError("theme count must be 12–20")
    theme_ids = [theme.get("theme_id") for theme in themes]
    if len(set(theme_ids)) != len(theme_ids):
        raise ValueError("theme_id must be unique")

    nodes: list[dict[str, Any]] = []
    relations: list[dict[str, Any]] = []
    for theme in themes:
        _validate_theme(theme)
        theme_id = theme["theme_id"]
        source_ref = theme["source_ref"]
        stages = theme["stages"]
        for index, stage in enumerate(stages):
            node_id = f"{theme_id}:stage:{index + 1}"
            nodes.append(
                {
                    "node_id": node_id,
                    "theme_id": theme_id,
                    "name": stage,
                    "kind": "industry_stage",
                    "source_ref": source_ref,
                }
            )
            if index:
                relations.append(
                    {
                        "relation_id": f"{theme_id}:structural:{index}",
                        "from_entity_id": f"{theme_id}:stage:{index}",
                        "to_entity_id": node_id,
                        "relation_type": "flows_to",
                        "direction": "downstream",
                        "kind": "structural",
                        "review_status": "curated",
                        "source_ref": source_ref,
                    }
                )

    company_mappings = payload.get("company_mappings", [])
    disclosed_relations = payload.get("disclosed_relations", [])
    for relation in disclosed_relations:
        if relation.get("kind") not in VALID_RELATION_KINDS:
            raise ValueError("unknown relation kind")
        relations.append(relation)

    confirmed = [relation for relation in relations if relation_is_confirmed(relation)]
    kinds = Counter(relation["kind"] for relation in relations)
    output = {
        "schema_version": 1,
        "taxonomy_version": payload.get("taxonomy_version"),
        "nodes": sorted(nodes, key=lambda item: item["node_id"]),
        "relations": sorted(relations, key=lambda item: item["relation_id"]),
        "company_mappings": sorted(company_mappings, key=lambda item: item["company_id"]),
        "coverage": {
            "theme_count": len(themes),
            "node_count": len(nodes),
            "structural_relation_count": kinds["structural"],
            "disclosed_relation_count": kinds["disclosed"],
            "candidate_relation_count": kinds["candidate"],
            "confirmed_company_relation_count": len(confirmed),
            "company_mapping_count": len(company_mappings),
        },
    }
    output["replay_hash"] = replay_hash(output)
    return output


def decide(factory_output: dict[str, Any], probe: dict[str, Any]) -> dict[str, Any]:
    """Keep factory adoption separate from live-provider verification."""
    coverage = factory_output["coverage"]
    offline_pass = coverage["theme_count"] >= 12 and coverage["structural_relation_count"] >= 84
    probe_statuses = {item["dataset"]: item["status"] for item in probe["runs"]}
    live_pass = bool(probe_statuses) and all(status == "passed" for status in probe_statuses.values())
    if not offline_pass:
        status = "defer"
    elif live_pass:
        status = "adopt"
    else:
        status = "adopt_with_live_probe_pending"
    return {
        "status": status,
        "offline_pass": offline_pass,
        "live_pass": live_pass,
        "probe_statuses": probe_statuses,
        "reason": "Factory fixture passes breadth and semantic gates; live Tushare status remains independent.",
    }
