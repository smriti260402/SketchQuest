TIERS = {
    "beginner": (1, 25),
    "intermediate": (26, 75),
    "advanced": (76, 150),
    "expert": (151, 9999),
}

TIER_ORDER = ["beginner", "intermediate", "advanced", "expert"]


def tier_from_player_level(player_level: int) -> str:
    for tier, (lo, hi) in TIERS.items():
        if lo <= player_level <= hi:
            return tier
    return "expert"


def recommend_difficulty(
    player_level: int,
    accuracy: float = 0.75,
    win_rate: float = 0.75,
    hint_usage: float = 0.3,
) -> str:
    base = tier_from_player_level(player_level)
    idx = TIER_ORDER.index(base)

    if accuracy > 0.9 and win_rate > 0.85 and hint_usage < 0.25:
        idx = min(idx + 1, len(TIER_ORDER) - 1)
    elif accuracy < 0.6 or win_rate < 0.5:
        idx = max(idx - 1, 0)
    elif hint_usage > 0.6:
        idx = max(idx - 1, 0)

    return TIER_ORDER[idx]
