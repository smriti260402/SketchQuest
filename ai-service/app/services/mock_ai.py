import random

MOCK_CHALLENGES = [
    {"word": "bicycle", "clue": "I have two circles but I am not a snowman."},    
    {"word": "umbrella", "clue": "I open when skies weep, yet I never cry."},
    {"word": "castle", "clue": "Knights dream of my towers, dragons of my moat."},
    {"word": "dragon", "clue": "I breathe fire but crave riddles, not gold."},
    {"word": "compass", "clue": "I always point the way but never walk it."},
]


def generate_challenge(difficulty: str | None = None, category: str | None = None):
    return random.choice(MOCK_CHALLENGES)


def evaluate_drawing(word: str, image_data: str | None = None):
    confidence = round(random.uniform(0.65, 0.98), 2)
    correct = confidence > 0.75
    return {
        "recognized": word if correct else "unknown sketch",
        "confidence": confidence,
        "correct": correct,
        "feedback": (
            "Magnificent! The AI is convinced!"
            if correct
            else "Hmm... try bolder strokes, adventurer!"
        ),
    }
