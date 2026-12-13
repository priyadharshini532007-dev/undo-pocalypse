"""Seven roles as a LangGraph state machine. Two use a model; five are plain code.

sentinel -> containment -> investigator -> repairer -> validator -> planner
         -> [pause for human approval of one exact plan hash] -> executor
"""
from __future__ import annotations

from typing import TypedDict

from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt
from sqlalchemy.orm import Session, sessionmaker

from . import ledger, llm, recovery, sandbox
from .world import Breaker

KNOWN_FIX = """def on_payment(event, db, ack):
    db.upsert(event["payment_id"], event["email"])
    ack()
"""

BUGGY_CONSUMER = """def on_payment(event, db, ack):
    try:
        db.upsert(event["payment_id"], event["email"])
    except Timeout:
        pass
    ack()
"""


class State(TypedDict, total=False):
    missing: int
    breaker_open: bool
    root_cause: dict
    patch: dict
    validation: dict
    plan: dict
    plan_hash: str
    status: str
    inserted: int


def build_graph(sessions: sessionmaker[Session], breaker: Breaker, completion=None,
                checkpointer=None):
    def record(actor: str, action: str, detail: dict) -> None:
        with sessions.begin() as s:
            ledger.append(s, actor, action, detail)

    def sentinel(state: State) -> State:
        with sessions() as s:
            count = len(recovery.violations(s))
        record("sentinel", "invariant.checked", {"missing": count})
        return {"missing": count, "status": "healthy" if not count else "incident"}

    def containment(state: State) -> State:
        for _ in range(breaker.threshold):
            breaker.record(False)
        record("containment", "breaker.opened", {"reason": "invariant violated"})
        return {"breaker_open": breaker.open}

    def investigator(state: State) -> State:
        cause = llm.ask_json(
            "You diagnose production bugs. Reply as JSON with a string field root_cause.",
            f"{state['missing']} captured payments have no registration.\n"
            f"Consumer:\n{BUGGY_CONSUMER}",
            "root_cause",
            {"root_cause": "the event is acknowledged even when the write times out"},
            completion)
        record("investigator", "root_cause.proposed", cause)
        return {"root_cause": cause}

    def repairer(state: State) -> State:
        patch = llm.ask_json(
            "Fix the consumer. Reply as JSON with a string field code containing only "
            "def on_payment(event, db, ack). No imports. ack() only after a successful write.",
            f"Root cause: {state['root_cause']['root_cause']}\n{BUGGY_CONSUMER}",
            "code", {"code": KNOWN_FIX}, completion)
        record("repairer", "patch.proposed",
               {"source": patch["source"], "sha256": ledger.canonical_hash(patch["code"])})
        return {"patch": patch}

    def validator(state: State) -> State:
        result = sandbox.validate_patch(state["patch"]["code"])
        record("validator", "patch.validated", result)
        return {"validation": result, "status": "incident" if result["passed"] else "fix_rejected"}

    def planner(state: State) -> State:
        with sessions() as s:
            plan = recovery.build_plan(s)
        digest = recovery.plan_hash(plan)
        record("planner", "plan.proposed",
               {"plan_hash": digest, "insert": len(plan["insert"]), "held": len(plan["hold"])})
        return {"plan": plan, "plan_hash": digest, "status": "awaiting_approval"}

    def executor(state: State) -> State:
        decision = interrupt({"plan_hash": state["plan_hash"]})
        if decision.get("plan_hash") != state["plan_hash"]:
            record(decision.get("approver", "unknown"), "approval.rejected", {})
            return {"status": "approval_rejected"}
        try:
            with sessions.begin() as s:
                inserted = recovery.execute(s, state["plan_hash"], decision["approver"])
        except recovery.StalePlan:
            record("executor", "plan.stale", {"plan_hash": state["plan_hash"]})
            return {"status": "stale_plan"}
        breaker.reset()
        return {"status": "recovered", "inserted": inserted}

    graph = StateGraph(State)
    for node in (sentinel, containment, investigator, repairer, validator, planner, executor):
        graph.add_node(node.__name__, node)
    graph.add_edge(START, "sentinel")
    graph.add_conditional_edges("sentinel", lambda s: "containment" if s["missing"] else END)
    graph.add_edge("containment", "investigator")
    graph.add_edge("investigator", "repairer")
    graph.add_edge("repairer", "validator")
    graph.add_conditional_edges(
        "validator", lambda s: "planner" if s["validation"]["passed"] else END)
    graph.add_edge("planner", "executor")
    graph.add_edge("executor", END)
    return graph.compile(checkpointer=checkpointer or InMemorySaver())


def approve(graph, config: dict, plan_hash: str, approver: str) -> State:
    return graph.invoke(Command(resume={"plan_hash": plan_hash, "approver": approver}), config)
