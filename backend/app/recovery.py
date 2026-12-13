"""Deterministic invariants, planning and execution. No model output is used here."""
from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from . import ledger
from .db import Event, Payment, Registration


def violations(s: Session) -> list[str]:
    """Invariant: every captured payment has exactly one registration."""
    stmt = (select(Payment.id)
            .outerjoin(Registration, Registration.payment_id == Payment.id)
            .where(Payment.status == "captured", Registration.payment_id.is_(None))
            .order_by(Payment.id))
    return list(s.scalars(stmt))


def build_plan(s: Session) -> dict:
    """Rebuild missing rows from the journal; hold anything the evidence does not settle."""
    missing = (select(Payment)
               .outerjoin(Registration, Registration.payment_id == Payment.id)
               .where(Registration.payment_id.is_(None))
               .order_by(Payment.id))
    insert, hold = [], []
    for p in s.scalars(missing):
        events = list(s.scalars(select(Event).where(Event.payment_id == p.id)))
        if p.status != "captured":
            hold.append({"payment_id": p.id, "reason": f"payment is {p.status}"})
        elif not events:
            hold.append({"payment_id": p.id, "reason": "no journal event"})
        elif {e.payload.get("email") for e in events} != {p.email}:
            hold.append({"payment_id": p.id, "reason": "journal and payment disagree"})
        else:
            insert.append({"payment_id": p.id, "email": p.email})
    return {"insert": insert, "hold": hold}


def plan_hash(plan: dict) -> str:
    return ledger.canonical_hash(plan)


class StalePlan(Exception):
    """The data changed after approval, so the approved plan no longer applies."""


def execute(s: Session, approved_hash: str, approver: str) -> int:
    """Apply the plan only if a fresh rebuild hashes to exactly what was approved.

    Runs inside the caller's transaction: any failure rolls back every insert.
    """
    plan = build_plan(s)
    if plan_hash(plan) != approved_hash:
        raise StalePlan("data changed since approval; review the new plan")
    for row in plan["insert"]:
        s.add(Registration(source="recovery", **row))
    s.flush()
    remaining = violations(s)
    if remaining and set(remaining) - {h["payment_id"] for h in plan["hold"]}:
        raise RuntimeError("invariant still violated after recovery; rolling back")
    ledger.append(s, approver, "recovery.executed",
                  {"plan_hash": approved_hash, "inserted": len(plan["insert"]),
                   "held": len(plan["hold"])})
    return len(plan["insert"])
