"""Where paused runs are saved, so a restart does not lose a pending approval."""
from __future__ import annotations

import sqlite3

from langgraph.checkpoint.memory import InMemorySaver


def make_checkpointer(url: str):
    if url.startswith("postgresql"):
        from langgraph.checkpoint.postgres import PostgresSaver
        from psycopg.rows import dict_row
        from psycopg_pool import ConnectionPool

        pool = ConnectionPool(url.replace("+psycopg", ""), open=True,
                              kwargs={"autocommit": True, "prepare_threshold": 0,
                                      "row_factory": dict_row})
        saver = PostgresSaver(pool)
    elif url.startswith("sqlite:///"):
        from langgraph.checkpoint.sqlite import SqliteSaver

        path = url.removeprefix("sqlite:///") + ".checkpoints"
        saver = SqliteSaver(sqlite3.connect(path, check_same_thread=False))
    else:
        return InMemorySaver()
    saver.setup()
    return saver
