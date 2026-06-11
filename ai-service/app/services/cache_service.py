import json
import os
import time
from typing import Any

TTL_SECONDS = 24 * 60 * 60

_memory: dict[str, tuple[float, Any]] = {}

_redis = None


def _get_redis():
    global _redis
    if _redis is not None:
        return _redis
    url = os.getenv("REDIS_URL")
    if not url:
        return None
    try:
        import redis

        _redis = redis.from_url(url, decode_responses=True)
        _redis.ping()
        return _redis
    except Exception:
        return None


def cache_key(user_id: str, level: str | int) -> str:
    return f"challenge:{user_id}:{level}"


def get(key: str) -> dict | None:
    r = _get_redis()
    if r:
        raw = r.get(key)
        return json.loads(raw) if raw else None

    entry = _memory.get(key)
    if not entry:
        return None
    expires, value = entry
    if time.time() > expires:
        del _memory[key]
        return None
    return value


def set(key: str, value: dict, ttl: int = TTL_SECONDS) -> None:
    r = _get_redis()
    if r:
        r.setex(key, ttl, json.dumps(value))
        return
    _memory[key] = (time.time() + ttl, value)


def delete(key: str) -> None:
    r = _get_redis()
    if r:
        r.delete(key)
    _memory.pop(key, None)
