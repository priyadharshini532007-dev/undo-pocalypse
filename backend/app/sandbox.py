"""Validate a proposed consumer patch before anyone trusts it.

The patch is model-written code, so it is (1) parsed against a small allow-list,
then (2) run in a separate isolated Python process with a timeout and an empty
environment. This is process isolation, not an OS security boundary; run the
service inside a locked-down container for that.
"""
from __future__ import annotations

import ast
import json
import os
import subprocess
import sys

_ALLOWED = (
    ast.Module, ast.FunctionDef, ast.arguments, ast.arg, ast.Expr, ast.Call, ast.Name,
    ast.Attribute, ast.Constant, ast.Load, ast.Store, ast.Assign, ast.If, ast.Return,
    ast.Try, ast.ExceptHandler, ast.Raise, ast.Subscript, ast.Compare, ast.UnaryOp,
    ast.Not, ast.In, ast.NotIn, ast.Is, ast.IsNot, ast.Eq, ast.NotEq, ast.Pass,
)
_NAMES = {"event", "db", "ack", "Timeout", "Exception"}

HARNESS = '''
import json, sys
src = sys.stdin.read()
class Timeout(Exception): pass
class DB:
    def __init__(self, fail): self.rows, self.fail = {}, fail
    def upsert(self, key, value):
        if self.fail:
            self.fail -= 1
            raise Timeout()
        self.rows[key] = value
def run(fail, deliveries):
    scope = {"__builtins__": {"Exception": Exception}, "Timeout": Timeout}
    exec(src, scope)
    db, acked = DB(fail), []
    for _ in range(deliveries):
        try:
            scope["on_payment"]({"payment_id": "p1", "email": "a@example.test"}, db,
                                lambda: acked.append(len(db.rows)))
        except Exception:
            pass
    return db, acked
results = {}
db, acked = run(0, 1); results["success_creates_and_acks"] = len(db.rows) == 1 and acked == [1]
db, acked = run(1, 1); results["timeout_is_not_acked"] = acked == []
db, acked = run(1, 2); results["retry_recovers"] = len(db.rows) == 1 and acked == [1]
db, acked = run(0, 3); results["duplicates_make_one_row"] = len(db.rows) == 1
print(json.dumps(results))
'''


def check_source(source: str) -> str | None:
    """Return why the patch is rejected, or None if it may be run."""
    if len(source) > 2000:
        return "patch too long"
    try:
        tree = ast.parse(source)
    except SyntaxError:
        return "syntax error"
    if [getattr(n, "name", None) for n in tree.body] != ["on_payment"]:
        return "patch must define only on_payment"
    for node in ast.walk(tree):
        if not isinstance(node, _ALLOWED):
            return f"disallowed syntax: {type(node).__name__}"
        if isinstance(node, ast.Name) and node.id not in _NAMES:
            return f"disallowed name: {node.id}"
        if isinstance(node, ast.Attribute) and node.attr != "upsert":
            return f"disallowed attribute: {node.attr}"
    return None


def validate_patch(source: str, timeout: float = 5.0) -> dict:
    reason = check_source(source)
    if reason:
        return {"passed": False, "reason": reason, "tests": {}}
    env = {k: v for k, v in os.environ.items() if k in ("SYSTEMROOT", "PATH")}
    try:
        proc = subprocess.run([sys.executable, "-I", "-c", HARNESS], input=source, env=env,
                              capture_output=True, text=True, timeout=timeout)
        tests = json.loads(proc.stdout)
    except (subprocess.TimeoutExpired, json.JSONDecodeError):
        return {"passed": False, "reason": "patch crashed or timed out", "tests": {}}
    return {"passed": all(tests.values()), "reason": None, "tests": tests}
