"""Model routing through LiteLLM: Gemini first, Groq as fallback.

Without a key, or when every provider fails, a fixed rule-based answer is used and
labelled "rule-fallback" so it is never mistaken for model output.
"""
from __future__ import annotations

import json
import logging
import os
from collections.abc import Callable

log = logging.getLogger(__name__)

ROUTES = (
    ("GEMINI_API_KEY", "gemini/gemini-2.5-flash"),
    ("GROQ_API_KEY", "groq/llama-3.3-70b-versatile"),
)

Completion = Callable[..., object]


def ask_json(system: str, user: str, required: str, fallback: dict,
             completion: Completion | None = None) -> dict:
    """Return the first reply that is JSON holding a string field `required`."""
    for key, model in ROUTES:
        if not os.getenv(key):
            continue
        try:
            if completion is None:
                from litellm import completion  # imported lazily: it is slow to load
            reply = completion(
                model=model, timeout=20, num_retries=1, temperature=0,
                response_format={"type": "json_object"},
                messages=[{"role": "system", "content": system},
                          {"role": "user", "content": user}])
            data = json.loads(reply.choices[0].message.content)
            if isinstance(data.get(required), str):
                return {**data, "source": model}
            log.warning("%s reply lacked %r", model, required)
        except Exception as exc:  # any provider failure moves to the next route
            log.warning("%s failed: %s", model, type(exc).__name__)
    return {**fallback, "source": "rule-fallback"}
