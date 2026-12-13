# UNDO-POCALYPSE backend

Recovers data lost to a software bug: detect, contain, diagnose, test a fix, plan the
repair, wait for a human to approve that exact plan, then apply it.

## Roles

| Role | Uses a model | Job |
|---|---|---|
| sentinel | no | checks "every captured payment has a registration" |
| containment | no | opens the circuit breaker |
| investigator | yes | proposes the root cause |
| repairer | yes | proposes a patch |
| validator | no | allow-list parse, then 4 behaviour tests in an isolated process |
| planner | no | rebuilds missing rows from the journal; holds unclear ones |
| executor | no | waits for approval of the plan hash, applies it in one transaction |

Models: Gemini, then Groq, through LiteLLM. With no key, a fixed answer is used and
labelled `rule-fallback`.

## Run

    python -m venv .venv
    .venv/Scripts/pip install -r requirements.txt   # Linux/macOS: .venv/bin/pip
    .venv/Scripts/python -m pytest

Set `OPERATOR_TOKEN` (16+ characters), then:

    uvicorn app.api:create_app --factory

`docker compose up --build` runs the same API on PostgreSQL. CI runs the tests on SQLite
and PostgreSQL and runs one recovery against the Docker setup.

Front end: `pnpm install`, `pnpm dev`, then open **Live Run** and paste the operator token.

## Limitations

- The failing system is a simulator with one injected bug. It is not connected to a real service.
- The failure, data and timings are synthetic.
- The patch sandbox is process isolation plus a syntax allow-list, not an OS security boundary.
- The breaker is in-process, and pausing a real consumer is not implemented.
- The circuit breaker state is not saved across restarts (pending approvals are).
- One shared operator token; there are no per-user identities or roles.
- The ledger is tamper-evident only. Catching a full rewrite needs the head hash stored elsewhere.
- In the front end only the "Live Run" page calls this API. The other pages are a scripted demo.
