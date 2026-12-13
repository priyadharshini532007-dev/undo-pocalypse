"""HTTP API. Every route that changes state needs the operator token."""
from __future__ import annotations

import os
import secrets
import uuid

from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select

from . import ledger
from .db import LedgerEntry, Payment, make_sessions
from .graph import approve, build_graph
from .world import Breaker, seed


class Approval(BaseModel):
    plan_hash: str = Field(pattern="^[0-9a-f]{64}$")


def create_app(database_url: str | None = None, token: str | None = None) -> FastAPI:
    token = token or os.getenv("OPERATOR_TOKEN", "")
    if len(token) < 16:
        raise RuntimeError("set OPERATOR_TOKEN to at least 16 characters")
    sessions = make_sessions(database_url or os.getenv("DATABASE_URL", "sqlite:///undo.db"))
    with sessions() as s:
        empty = s.scalars(select(Payment).limit(1)).first() is None
    if empty:
        seed(sessions)
    graph = build_graph(sessions, Breaker())
    runs: set[str] = set()
    app = FastAPI(title="UNDO-POCALYPSE")

    def operator(authorization: str = Header(default="")) -> str:
        if not secrets.compare_digest(authorization.encode(), f"Bearer {token}".encode()):
            raise HTTPException(401, "operator token required")
        return "operator"

    def config(run_id: str) -> dict:
        if run_id not in runs:
            raise HTTPException(404, "unknown run")
        return {"configurable": {"thread_id": run_id}}

    def view(run_id: str, state: dict) -> dict:
        return {"run_id": run_id, **{k: v for k, v in state.items() if k != "__interrupt__"}}

    @app.post("/incidents")
    def start(_: str = Depends(operator)) -> dict:
        run_id = uuid.uuid4().hex
        runs.add(run_id)
        return view(run_id, graph.invoke({}, config(run_id)))

    @app.get("/incidents/{run_id}")
    def get(run_id: str, _: str = Depends(operator)) -> dict:
        return view(run_id, graph.get_state(config(run_id)).values)

    @app.post("/incidents/{run_id}/approve")
    def approve_run(run_id: str, body: Approval, who: str = Depends(operator)) -> dict:
        cfg = config(run_id)
        if not graph.get_state(cfg).next:
            raise HTTPException(409, "run is not waiting for approval")
        if body.plan_hash != graph.get_state(cfg).values["plan_hash"]:
            raise HTTPException(409, "plan hash does not match the proposed plan")
        return view(run_id, approve(graph, cfg, body.plan_hash, who))

    @app.get("/audit")
    def audit(_: str = Depends(operator)) -> dict:
        with sessions() as s:
            rows = s.scalars(select(LedgerEntry).order_by(LedgerEntry.seq)).all()
            return {"valid": ledger.verify(s),
                    "entries": [{"seq": r.seq, "actor": r.actor, "action": r.action,
                                 "detail": r.detail, "hash": r.hash} for r in rows]}

    return app
