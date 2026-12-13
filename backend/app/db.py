"""Storage: payments, the event journal, registrations and the decision ledger."""
from __future__ import annotations

from sqlalchemy import JSON, Column, Integer, String, create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker
from sqlalchemy.pool import StaticPool


class Base(DeclarativeBase):
    pass


class Payment(Base):
    __tablename__ = "payments"
    id = Column(String, primary_key=True)
    email = Column(String, nullable=False)
    amount = Column(Integer, nullable=False)
    status = Column(String, nullable=False)  # captured | refunded


class Event(Base):
    """Journal of what happened. Rows are only ever inserted, except for `acked`."""

    __tablename__ = "journal"
    seq = Column(Integer, primary_key=True, autoincrement=True)
    event_id = Column(String, unique=True, nullable=False)
    payment_id = Column(String, nullable=False, index=True)
    payload = Column(JSON, nullable=False)
    acked = Column(Integer, nullable=False, default=0)


class Registration(Base):
    __tablename__ = "registrations"
    # The unique payment_id is what makes replay idempotent at the database level.
    payment_id = Column(String, primary_key=True)
    email = Column(String, nullable=False)
    source = Column(String, nullable=False)  # consumer | recovery


class LedgerEntry(Base):
    __tablename__ = "ledger"
    seq = Column(Integer, primary_key=True)
    actor = Column(String, nullable=False)
    action = Column(String, nullable=False)
    detail = Column(JSON, nullable=False)
    prev_hash = Column(String(64), nullable=False)
    hash = Column(String(64), nullable=False, unique=True)


def make_sessions(url: str = "sqlite://") -> sessionmaker[Session]:
    """Create tables and return a session factory. Accepts SQLite or PostgreSQL URLs."""
    options: dict = {}
    if url == "sqlite://":  # one shared in-memory database
        options = {"connect_args": {"check_same_thread": False}, "poolclass": StaticPool}
    engine = create_engine(url, **options)
    Base.metadata.create_all(engine)
    return sessionmaker(engine, expire_on_commit=False)
