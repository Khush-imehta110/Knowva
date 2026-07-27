"""
Cache - Capa de cacheo con Redis.
Diseñado para "fail open": si Redis no está disponible, la app sigue
funcionando con normalidad (simplemente sin cache), en lugar de romperse.
"""
import json
import redis
from typing import Any, Optional
from app.core.environment import settings

_client: Optional[redis.Redis] = None


def _get_client() -> Optional[redis.Redis]:
    global _client
    if _client is None:
        try:
            _client = redis.Redis.from_url(
                settings.REDIS_URL,
                decode_responses=True,
                socket_connect_timeout=2,
                socket_timeout=2,
            )
            _client.ping()
        except Exception as e:
            print(f"Warning: Redis not available, running without cache: {e}")
            _client = False  # sentinel: don't retry every call
    return _client or None


def cache_get(key: str) -> Optional[Any]:
    client = _get_client()
    if not client:
        return None
    try:
        raw = client.get(key)
        return json.loads(raw) if raw is not None else None
    except Exception as e:
        print(f"Warning: cache_get failed for {key}: {e}")
        return None


def cache_set(key: str, value: Any, ttl_seconds: int = 3600) -> None:
    client = _get_client()
    if not client:
        return
    try:
        client.setex(key, ttl_seconds, json.dumps(value))
    except Exception as e:
        print(f"Warning: cache_set failed for {key}: {e}")


def cache_delete_pattern(pattern: str) -> None:
    """Invalida todas las claves que coincidan con un patrón, ej: 'documents:list:5:*'"""
    client = _get_client()
    if not client:
        return
    try:
        keys = list(client.scan_iter(match=pattern))
        if keys:
            client.delete(*keys)
    except Exception as e:
        print(f"Warning: cache_delete_pattern failed for {pattern}: {e}")
