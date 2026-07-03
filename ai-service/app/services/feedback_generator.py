from app.services.gemini_client import generate_feedback_gemini
from app.services.token_monitor import record_request


FALLBACK_FEEDBACK = [
    "Try bolder strokes and emphasize the defining features of the object.",
    "Focus on the overall silhouette — that helps the AI recognize your sketch.",
    "Add more detail to the key parts that make this object unique.",
    "Simplify your drawing and highlight the most recognizable shape.",
]


def generate_feedback(expected_word: str, predicted_word: str, confidence: float) -> dict:
    text, usage = generate_feedback_gemini(expected_word, predicted_word, confidence)
    if text:
        record_request("feedback", "ai", usage)
        return {"feedback": text, "source": "ai"}

    feedback = (
        f"Your sketch resembled {predicted_word}. "
        f"Try emphasizing features unique to {expected_word}."
    )
    record_request("feedback", "fallback")
    return {"feedback": feedback, "source": "fallback"}
