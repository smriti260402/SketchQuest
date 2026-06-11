from dataclasses import dataclass, field
from datetime import datetime

# In-memory usage log (production would use DB)
_usage_log: list[dict] = []
_stats = {
    "total_requests": 0,
    "ai_requests": 0,
    "fallback_requests": 0,
    "errors": 0,
    "prompt_tokens": 0,
    "completion_tokens": 0,
    "estimated_cost_usd": 0.0,
}


@dataclass
class TokenUsage:
    prompt_tokens: int = 0
    completion_tokens: int = 0
    model: str = "gpt-4o-mini"

    @property
    def estimated_cost(self) -> float:
        # gpt-4o-mini approximate pricing per 1M tokens
        return (self.prompt_tokens * 0.15 + self.completion_tokens * 0.6) / 1_000_000


def record_request(
    endpoint: str,
    source: str,
    usage: TokenUsage | None = None,
    error: str | None = None,
    difficulty: str | None = None,
):
    _stats["total_requests"] += 1
    if source == "ai":
        _stats["ai_requests"] += 1
    else:
        _stats["fallback_requests"] += 1
    if error:
        _stats["errors"] += 1
    if usage:
        _stats["prompt_tokens"] += usage.prompt_tokens
        _stats["completion_tokens"] += usage.completion_tokens
        _stats["estimated_cost_usd"] += usage.estimated_cost

    _usage_log.append(
        {
            "endpoint": endpoint,
            "source": source,
            "difficulty": difficulty,
            "prompt_tokens": usage.prompt_tokens if usage else 0,
            "completion_tokens": usage.completion_tokens if usage else 0,
            "error": error,
            "timestamp": datetime.utcnow().isoformat(),
        }
    )
    if len(_usage_log) > 500:
        _usage_log.pop(0)


def get_stats() -> dict:
    difficulties: dict[str, int] = {}
    for entry in _usage_log[-200:]:
        d = entry.get("difficulty") or "unknown"
        difficulties[d] = difficulties.get(d, 0) + 1
    return {
        **_stats,
        "difficulty_distribution": difficulties,
        "recent_logs": _usage_log[-50:],
        "estimated_cost_usd": round(_stats["estimated_cost_usd"], 4),
    }
