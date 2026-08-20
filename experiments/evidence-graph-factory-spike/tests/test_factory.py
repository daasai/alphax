import json
from pathlib import Path

from evidence_graph_factory.core import build_factory_output, decide, relation_is_confirmed, replay_hash
from evidence_graph_factory.live_probe import run_live_probe


FIXTURE = Path(__file__).parent / "fixtures" / "skeletons.json"


def load_fixture():
    return json.loads(FIXTURE.read_text(encoding="utf-8"))


def test_builds_twelve_versioned_skeletons():
    output = build_factory_output(load_fixture())
    assert output["coverage"]["theme_count"] == 12
    assert output["coverage"]["node_count"] >= 96
    assert output["coverage"]["structural_relation_count"] >= 84


def test_candidate_never_becomes_confirmed_company_fact():
    output = build_factory_output(load_fixture())
    candidate = next(item for item in output["relations"] if item["kind"] == "candidate")
    assert not relation_is_confirmed(candidate)
    assert output["coverage"]["confirmed_company_relation_count"] == 1


def test_replay_hash_is_deterministic():
    first = build_factory_output(load_fixture())
    second = build_factory_output(load_fixture())
    assert first["replay_hash"] == second["replay_hash"]
    assert first["replay_hash"] == replay_hash({key: value for key, value in first.items() if key != "replay_hash"})


def test_rejects_unversioned_or_short_skeletons():
    payload = load_fixture()
    payload["themes"][0]["stages"] = ["only", "two"]
    try:
        build_factory_output(payload)
    except ValueError as exc:
        assert "stage count" in str(exc)
    else:
        raise AssertionError("short skeleton should fail")


def test_offline_factory_adopts_with_live_probe_pending():
    output = build_factory_output(load_fixture())
    probe = {"runs": [{"dataset": "stock_company", "status": "unverified"}]}
    assert decide(output, probe)["status"] == "adopt_with_live_probe_pending"


def test_live_probe_without_client_fails_closed():
    result = run_live_probe(client_factory=lambda: (_ for _ in ()).throw(RuntimeError("no network")))
    assert {item["status"] for item in result["runs"]} == {"unverified"}


def test_live_probe_classifies_permission_without_retaining_message():
    class NoAnnouncementPermission:
        def stock_company(self, **_kwargs):
            raise Exception("您没有接口(anns_d)访问权限")

    result = run_live_probe(client_factory=lambda: NoAnnouncementPermission())
    assert result["runs"][0]["reason"] == "PermissionDenied"
