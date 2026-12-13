"""Hash-chained decision ledger. It detects edits; it cannot prevent them."""
from __future__ import annotations

import hashlib
import json

from sqlalchemy import select
from sqlalchemy.orm import Session

from .db import LedgerEntry

GENESIS = "0" * 64


def canonical_hash(value: object) -> str:
    raw = json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=False)
    return hashlib.sha256(raw.encode()).hexdigest()


def _digest(seq: int, actor: str, action: str, detail: dict, prev: str) -> str:
    return canonical_hash([seq, actor, action, detail, prev])


def append(session: Session, actor: str, action: str, detail: dict) -> str:
    """Add one entry. Two concurrent writers collide on `seq` and one fails loudly."""
    last = session.scalars(select(LedgerEntry).order_by(LedgerEntry.seq.desc()).limit(1)).first()
    seq, prev = (last.seq + 1, last.hash) if last else (1, GENESIS)
    entry_hash = _digest(seq, actor, action, detail, prev)
    session.add(LedgerEntry(seq=seq, actor=actor, action=action, detail=detail,
                            prev_hash=prev, hash=entry_hash))
    session.flush()
    return entry_hash


def verify(session: Session, expected_head: str | None = None) -> bool:
    """Recompute the chain. Pass a head saved elsewhere to also catch truncation or rewrite."""
    prev, seq = GENESIS, 0
    for row in session.scalars(select(LedgerEntry).order_by(LedgerEntry.seq)):
        seq += 1
        if (row.seq != seq or row.prev_hash != prev
                or row.hash != _digest(row.seq, row.actor, row.action, row.detail, row.prev_hash)):
            return False
        prev = row.hash
    return expected_head is None or prev == expected_head
