"""The system under recovery: payments that should each create one registration.

The injected bug matches the prototype's story: on a database timeout the consumer
logs the error and still acknowledges the event, so it is never retried.
"""
from __future__ import annotations

from sqlalchemy.orm import Session, sessionmaker

from .db import Event, Payment, Registration


class Breaker:
    """Opens after `threshold` consecutive failures, so later events stay unacknowledged."""

    def __init__(self, threshold: int = 5) -> None:
        self.threshold = threshold
        self.failures = 0

    @property
    def open(self) -> bool:
        return self.failures >= self.threshold

    def record(self, ok: bool) -> None:
        if not self.open:
            self.failures = 0 if ok else self.failures + 1

    def reset(self) -> None:
        self.failures = 0


def seed(sessions: sessionmaker[Session], total: int = 1000, lost: int = 40,
         refunded_among_lost: int = 5) -> None:
    """Run `total` payments through the buggy consumer; `lost` of them hit a timeout.

    Timeouts are spread out so this scenario does not trip the breaker. Some lost
    payments are refunded afterwards: those must never be replayed automatically.
    """
    if lost and (lost > total or refunded_among_lost > lost):
        raise ValueError("need refunded_among_lost <= lost <= total")
    stride = total // lost if lost else 0
    lost_ids = [i * stride for i in range(lost)]
    with sessions.begin() as s:
        for n in range(total):
            pid, email = f"PAY-{n:05d}", f"customer{n}@example.test"
            s.add(Payment(id=pid, email=email, amount=[49, 129, 79, 249][n % 4], status="captured"))
            s.add(Event(event_id=f"evt-{n:05d}", payment_id=pid, payload={"email": email}, acked=1))
            if n not in lost_ids:
                s.add(Registration(payment_id=pid, email=email, source="consumer"))
        s.flush()
        for n in lost_ids[len(lost_ids) - refunded_among_lost:]:
            s.get(Payment, f"PAY-{n:05d}").status = "refunded"
