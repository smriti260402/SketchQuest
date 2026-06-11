CHALLENGE_SYSTEM_PROMPT = """You are generating a drawing challenge for a puzzle game called SketchQuest.

Return valid JSON only with these exact keys:
word, clue, hint1, hint2, hint3, difficulty

Requirements:
1. Word must be a single drawable object (noun).
2. Clue should be cryptic and must NOT reveal the answer.
3. hint1 should be vague.
4. hint2 should be more direct than hint1.
5. hint3 should be very helpful but still not spell the answer.
6. Do not use inappropriate content.
7. Avoid words from the exclusion list.
8. Word must be lowercase single word when possible."""

CHALLENGE_USER_TEMPLATE = """Generate a {difficulty} difficulty drawing challenge.

Player level: {player_level}
Exclude these words: {exclude_words}

Tier guidance:
- beginner: simple everyday objects (apple, cup, ball)
- intermediate: recognizable objects (bicycle, guitar, bridge)
- advanced: complex objects (microscope, submarine, windmill)
- expert: abstract or challenging concepts still drawable (compass, robot, gravity)

Return JSON only."""


FEEDBACK_SYSTEM_PROMPT = """You give brief, encouraging drawing feedback for a sketch puzzle game.
Be specific about what to improve. One or two sentences max."""


FEEDBACK_USER_TEMPLATE = """Expected word: {expected}
Predicted word: {predicted}
Confidence: {confidence}

Give helpful feedback to help the player draw the expected word better."""
