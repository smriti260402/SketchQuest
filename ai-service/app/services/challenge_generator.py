import uuid

from app.services.difficulty_engine import recommend_difficulty, tier_from_player_level
from app.services.fallback_library import get_fallback_challenge
from app.services.openai_client import generate_challenge_openai
from app.services.token_monitor import record_request


def _validate_challenge(data: dict) -> bool:
    required = ["word", "clue", "hint1", "hint2", "hint3"]
    if not all(data.get(k) for k in required):
        return False
    word = data["word"].strip().lower()
    if len(word) < 2 or len(word) > 30:
        return False
    clue_lower = data["clue"].lower()
    if word in clue_lower:
        return False
    return True


def generate_challenge(
    player_level: int = 1,
    difficulty: str | None = None,
    player_history: dict | None = None,
) -> dict:
    history = player_history or {}
    completed = [w.lower() for w in history.get("completedWords", [])]
    failed = [w.lower() for w in history.get("failedWords", [])]
    exclude = list(set(completed + failed + history.get("excludeWords", [])))

    if not difficulty:
        difficulty = recommend_difficulty(
            player_level,
            accuracy=history.get("accuracy", 0.75),
            win_rate=history.get("winRate", 0.75),
            hint_usage=history.get("hintUsageRate", 0.3),
        )
    elif difficulty in ("easy", "medium", "hard"):
        difficulty = {"easy": "beginner", "medium": "intermediate", "hard": "advanced"}.get(
            difficulty, difficulty
        )
    else:
        difficulty = tier_from_player_level(player_level)

    data, usage = generate_challenge_openai(difficulty, player_level, exclude)

    if data and _validate_challenge(data) and data["word"].lower() not in exclude:
        result = {
            "challengeId": str(uuid.uuid4()),
            "word": data["word"].strip().lower(),
            "clue": data["clue"].strip(),
            "hint1": data["hint1"].strip(),
            "hint2": data["hint2"].strip(),
            "hint3": data["hint3"].strip(),
            "difficulty": data.get("difficulty", difficulty),
            "source": "ai",
        }
        record_request("generate", "ai", usage, difficulty=difficulty)
        return result

    result = get_fallback_challenge(difficulty, exclude)
    record_request("generate", "fallback", error="openai_unavailable", difficulty=difficulty)
    return result
