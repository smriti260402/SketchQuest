import random
import uuid

BEGINNER = [
    "apple", "fish", "star", "tree", "cup", "ball", "car", "cat", "dog", "sun",
    "moon", "book", "hat", "shoe", "key", "door", "egg", "cake", "bird", "boat",
    "house", "cloud", "rain", "snow", "leaf", "rose", "bell", "coin", "fork", "spoon",
]

INTERMEDIATE = [
    "bicycle", "camera", "guitar", "bridge", "clock", "ladder", "piano", "rocket",
    "helmet", "wallet", "basket", "candle", "mirror", "pillow", "window", "garden",
    "hammer", "jacket", "kettle", "lantern", "magnet", "needle", "orange", "pencil",
    "quilt", "ribbon", "saddle", "trophy", "violin", "whistle",
]

ADVANCED = [
    "microscope", "satellite", "submarine", "astronaut", "windmill", "telescope",
    "parachute", "skyscraper", "typewriter", "accordion", "calculator", "chandelier",
    "dinosaur", "elevator", "fireplace", "grapevine", "hourglass", "igloo", "jellyfish",
    "kangaroo", "lighthouse", "mushroom", "narwhal", "octopus", "penguin", "quokka",
    "rainbow", "scorpion", "tornado", "umbrella",
]

EXPERT = [
    "compass", "innovation", "robot", "gravity", "algorithm", "molecule", "paradox",
    "quantum", "symmetry", "velocity", "catalyst", "entropy", "fractal", "galaxy",
    "horizon", "infinity", "journey", "kinetic", "labyrinth", "momentum", "nebula",
    "oracle", "prism", "resonance", "spectrum", "theorem", "universe", "vortex",
    "wavelength", "zenith",
]

CLUE_TEMPLATES = [
    "I am related to {hint} but artists sketch me differently.",
    "Riddle me this: {hint}, yet I stand alone.",
    "Think of something where {hint} — that's my secret.",
    "I hide in plain sight when you think about {hint}.",
]

HINT1_TEMPLATES = [
    "People encounter me in daily life.",
    "I am a common sight in many places.",
    "Children often learn to draw me early.",
    "You might own one or see one often.",
]

HINT2_TEMPLATES = [
    "I am often associated with {assoc}.",
    "My shape is fairly recognizable.",
    "Think about where you would find me.",
    "I have a distinctive silhouette.",
]

HINT3_TEMPLATES = [
    "The answer is a {word_category} object.",
    "My name rhymes with nothing obvious — it's {first_letter}...",
    "I am literally a {word}.",
    "Search your vocabulary for {word}.",
]


def _build_challenge(word: str, difficulty: str) -> dict:
    assoc = random.choice(["nature", "home", "travel", "music", "food", "sports"])
    clue = random.choice(CLUE_TEMPLATES).format(hint=assoc)
    h1 = random.choice(HINT1_TEMPLATES)
    h2 = random.choice(HINT2_TEMPLATES).format(assoc=assoc)
    h3 = random.choice(HINT3_TEMPLATES).format(
        word_category=difficulty, first_letter=word[0].upper(), word=word
    )
    return {
        "challengeId": str(uuid.uuid4()),
        "word": word,
        "clue": clue,
        "hint1": h1,
        "hint2": h2,
        "hint3": h3,
        "difficulty": difficulty,
        "source": "fallback",
    }


def _generate_pool() -> list[dict]:
    pool = []
    for word in BEGINNER:
        pool.append(_build_challenge(word, "beginner"))
    for word in INTERMEDIATE:
        pool.append(_build_challenge(word, "intermediate"))
    for word in ADVANCED:
        pool.append(_build_challenge(word, "advanced"))
    for word in EXPERT:
        pool.append(_build_challenge(word, "expert"))

    # Expand to 500+ with variant clues
    extra = []
    all_words = (
        [(w, "beginner") for w in BEGINNER]
        + [(w, "intermediate") for w in INTERMEDIATE]
        + [(w, "advanced") for w in ADVANCED]
        + [(w, "expert") for w in EXPERT]
    )
    for word, tier in all_words:
        for _ in range(4):
            c = _build_challenge(word, tier)
            c["challengeId"] = str(uuid.uuid4())
            extra.append(c)

    pool.extend(extra)
    return pool


FALLBACK_POOL: list[dict] = _generate_pool()


def get_fallback_challenge(
    difficulty: str = "intermediate",
    exclude_words: list[str] | None = None,
) -> dict:
    exclude = {w.lower() for w in (exclude_words or [])}
    tier_map = {
        "beginner": BEGINNER,
        "intermediate": INTERMEDIATE,
        "advanced": ADVANCED,
        "expert": EXPERT,
        "easy": BEGINNER,
        "medium": INTERMEDIATE,
        "hard": ADVANCED,
    }
    words = tier_map.get(difficulty, INTERMEDIATE)
    available = [w for w in words if w.lower() not in exclude]
    if not available:
        available = [w for w in INTERMEDIATE if w.lower() not in exclude]
    if not available:
        available = INTERMEDIATE[:]
    word = random.choice(available)
    return _build_challenge(word, difficulty if difficulty in tier_map else "intermediate")


def pool_size() -> int:
    return len(FALLBACK_POOL)
