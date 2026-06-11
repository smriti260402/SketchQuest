from app.services.difficulty_engine import recommend_difficulty, tier_from_player_level


def test_tier_from_level():
    assert tier_from_player_level(10) == "beginner"
    assert tier_from_player_level(50) == "intermediate"
    assert tier_from_player_level(100) == "advanced"
    assert tier_from_player_level(200) == "expert"


def test_recommend_increases_for_skilled_player():
    d = recommend_difficulty(30, accuracy=0.95, win_rate=0.9, hint_usage=0.1)
    assert d in ("intermediate", "advanced", "expert")


def test_recommend_decreases_for_struggling_player():
    d = recommend_difficulty(50, accuracy=0.5, win_rate=0.4, hint_usage=0.7)
    assert d in ("beginner", "intermediate")


def test_fallback_pool_size():
    from app.services.fallback_library import pool_size

    assert pool_size() >= 500
