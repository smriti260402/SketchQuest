from app.services.predict_service import predict
from app.services.similarity_service import words_match

PASS_THRESHOLDS = {
    "beginner": 0.60,
    "easy": 0.60,
    "intermediate": 0.75,
    "medium": 0.75,
    "advanced": 0.85,
    "hard": 0.85,
    "expert": 0.90,
}


def get_pass_threshold(difficulty: str) -> float:
    return PASS_THRESHOLDS.get(difficulty.lower(), 0.75)


def evaluate(image: str, expected_word: str, difficulty: str = "medium") -> dict:
    result = predict(image, expected_word)
    threshold = get_pass_threshold(difficulty)
    match = words_match(expected_word, result["prediction"])
    passed = match and result["confidence"] >= threshold
    score = int(round(result["confidence"] * 1000))

    return {
        "prediction": result["prediction"],
        "confidence": result["confidence"],
        "topPredictions": result["topPredictions"],
        "passed": passed,
        "score": score,
        "threshold": threshold,
        "wordMatch": match,
        "source": result.get("source", "cnn"),
    }
