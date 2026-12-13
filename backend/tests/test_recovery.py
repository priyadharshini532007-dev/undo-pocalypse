import json
import os
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select

from app import llm, recovery, sandbox
from app.api import create_app
from app.db import Base, Event, LedgerEntry, Payment, Registration, make_sessions
from app.graph import BUGGY_CONSUMER, KNOWN_FIX, approve, build_graph
from app.ledger import append, verify
from app.world import Breaker, seed

TOKEN = "test-operator-token-1234"


@pytest.fixture(autouse=True)
def no_keys(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.delenv("GROQ_API_KEY", raising=False)


@pytest.fixture
def sessions():
    made = make_sessions(os.getenv("TEST_DATABASE_URL", "sqlite://"))
    engine = made.kw["bind"]
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    seed(made)
    return made


def run(sessions, **kw):
    graph, cfg = build_graph(sessions, Breaker(), **kw), {"configurable": {"thread_id": "t"}}
    return graph, cfg, graph.invoke({}, cfg)


def test_seed_loses_exactly_the_timed_out_captured_payments(sessions):
    with sessions() as s:
        assert len(recovery.violations(s)) == 35


def test_plan_replays_35_and_holds_5_refunds(sessions):
    with sessions() as s:
        plan = recovery.build_plan(s)
    assert (len(plan["insert"]), len(plan["hold"])) == (35, 5)


def test_plan_holds_conflicting_and_missing_evidence(sessions):
    with sessions.begin() as s:
        first, second = recovery.violations(s)[:2]
        s.scalars(select(Event).where(Event.payment_id == first)).one().payload = {"email": "x@y.test"}
        s.delete(s.scalars(select(Event).where(Event.payment_id == second)).one())
        reasons = {h["payment_id"]: h["reason"] for h in recovery.build_plan(s)["hold"]}
    assert reasons[first] == "journal and payment disagree"
    assert reasons[second] == "no journal event"


def test_nothing_is_written_before_approval(sessions):
    _, _, state = run(sessions)
    assert state["status"] == "awaiting_approval"
    with sessions() as s:
        assert len(recovery.violations(s)) == 35


def test_approved_plan_restores_data(sessions):
    graph, cfg, state = run(sessions)
    done = approve(graph, cfg, state["plan_hash"], "tester")
    assert (done["status"], done["inserted"]) == ("recovered", 35)
    with sessions() as s:
        assert recovery.violations(s) == []
        assert verify(s)


def test_wrong_hash_writes_nothing(sessions):
    graph, cfg, _ = run(sessions)
    assert approve(graph, cfg, "0" * 64, "tester")["status"] == "approval_rejected"
    with sessions() as s:
        assert len(recovery.violations(s)) == 35


def test_data_change_after_approval_blocks_execution(sessions):
    graph, cfg, state = run(sessions)
    with sessions.begin() as s:
        s.get(Payment, recovery.violations(s)[0]).status = "refunded"
    assert approve(graph, cfg, state["plan_hash"], "tester")["status"] == "stale_plan"
    with sessions() as s:
        assert s.scalars(select(Registration).where(Registration.source == "recovery")).first() is None


def test_healthy_system_stops_at_sentinel():
    made = make_sessions()
    seed(made, total=10, lost=0, refunded_among_lost=0)
    assert run(made)[2]["status"] == "healthy"


def test_known_fix_passes_and_original_bug_fails():
    assert sandbox.validate_patch(KNOWN_FIX)["passed"]
    result = sandbox.validate_patch(BUGGY_CONSUMER)
    assert not result["passed"]
    assert result["tests"]["timeout_is_not_acked"] is False


@pytest.mark.parametrize("source", [
    "import os\ndef on_payment(event, db, ack):\n    ack()\n",
    "def on_payment(event, db, ack):\n    open('x')\n",
    "def on_payment(event, db, ack):\n    db.__class__\n",
    "def on_payment(event, db, ack):\n    while True:\n        pass\n",
    "def other():\n    pass\n",
    "def on_payment(",
])
def test_hostile_or_invalid_patches_are_rejected_before_running(source):
    assert sandbox.check_source(source) is not None


def test_bad_model_patch_stops_the_run(sessions, monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "fake")

    def fake(**_):
        body = json.dumps({"root_cause": "r", "code": BUGGY_CONSUMER})
        return SimpleNamespace(choices=[SimpleNamespace(message=SimpleNamespace(content=body))])

    assert run(sessions, completion=fake)[2]["status"] == "fix_rejected"


def test_router_falls_back_to_second_provider_then_rules(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "fake")
    monkeypatch.setenv("GROQ_API_KEY", "fake")
    seen = []

    def fake(model, **_):
        seen.append(model)
        if model.startswith("gemini"):
            raise TimeoutError
        return SimpleNamespace(choices=[SimpleNamespace(message=SimpleNamespace(content="not json"))])

    assert llm.ask_json("s", "u", "x", {"x": "y"}, fake)["source"] == "rule-fallback"
    assert [m.split("/")[0] for m in seen] == ["gemini", "groq"]


def test_breaker_opens_and_stays_open():
    breaker = Breaker(threshold=2)
    breaker.record(False)
    breaker.record(False)
    breaker.record(True)
    assert breaker.open


def test_ledger_detects_edit_and_truncation(sessions):
    with sessions.begin() as s:
        append(s, "a", "one", {})
        head = append(s, "a", "two", {})
    with sessions.begin() as s:
        assert verify(s, head)
        s.delete(s.get(LedgerEntry, 2))
    with sessions.begin() as s:
        assert verify(s) and not verify(s, head)
        s.get(LedgerEntry, 1).actor = "mallory"
    with sessions() as s:
        assert not verify(s)


def test_api_requires_token_and_recovers_end_to_end(tmp_path):
    client = TestClient(create_app(f"sqlite:///{tmp_path / 'a.db'}", TOKEN))
    assert client.post("/incidents").status_code == 401
    auth = {"Authorization": f"Bearer {TOKEN}"}
    started = client.post("/incidents", headers=auth).json()
    url = f"/incidents/{started['run_id']}/approve"
    assert client.post(url, headers=auth, json={"plan_hash": "0" * 64}).status_code == 409
    good = {"plan_hash": started["plan_hash"]}
    assert client.post(url, headers=auth, json=good).json()["status"] == "recovered"
    assert client.post(url, headers=auth, json=good).status_code == 409
    assert client.get("/audit", headers=auth).json()["valid"]


def test_api_refuses_weak_token():
    with pytest.raises(RuntimeError):
        create_app("sqlite://", "short")


def test_pending_approval_survives_restart(tmp_path):
    url, auth = f"sqlite:///{tmp_path / 'r.db'}", {"Authorization": f"Bearer {TOKEN}"}
    started = TestClient(create_app(url, TOKEN)).post("/incidents", headers=auth).json()
    restarted = TestClient(create_app(url, TOKEN))
    done = restarted.post(f"/incidents/{started['run_id']}/approve", headers=auth,
                          json={"plan_hash": started["plan_hash"]})
    assert (done.json()["status"], done.json()["inserted"]) == ("recovered", 35)
    assert restarted.get("/incidents/nope", headers=auth).status_code == 404


def test_reset_reinjects_the_bug_and_keeps_the_ledger(tmp_path):
    client = TestClient(create_app(f"sqlite:///{tmp_path / 'z.db'}", TOKEN))
    auth = {"Authorization": f"Bearer {TOKEN}"}
    first = client.post("/incidents", headers=auth).json()
    client.post(f"/incidents/{first['run_id']}/approve", headers=auth,
                json={"plan_hash": first["plan_hash"]})
    assert client.post("/demo/reset", headers=auth).status_code == 200
    assert client.post("/incidents", headers=auth).json()["missing"] == 35
    audit = client.get("/audit", headers=auth).json()
    assert audit["valid"] and any(e["action"] == "recovery.executed" for e in audit["entries"])
