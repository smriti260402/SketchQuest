import random

import numpy as np

from app.services.model_loader import get_model
from app.utils.image_preprocess import has_drawable_content, preprocess_for_model

_inference_count = 0


def _fallback_predict(expected_word: str | None, image: str) -> dict:
    """Heuristic fallback when CNN checkpoint is not available."""
    if not has_drawable_content(image):
        labels = ["tree", "house", "car", "star", "fish"]
        pred = random.choice([l for l in labels if l != expected_word] or labels)
        conf = round(random.uniform(0.15, 0.45), 2)
    elif expected_word:
        pred = expected_word
        conf = round(random.uniform(0.62, 0.78), 2)
    else:
        pred = "unknown"
        conf = 0.5

    tops = [
        {"label": pred, "confidence": conf},
        {"label": "tree", "confidence": round(max(0.01, (1 - conf) * 0.5), 2)},
        {"label": "house", "confidence": round(max(0.01, (1 - conf) * 0.3), 2)},
        {"label": "car", "confidence": round(max(0.01, (1 - conf) * 0.15), 2)},
        {"label": "star", "confidence": round(max(0.01, (1 - conf) * 0.05), 2)},
    ]
    tops = sorted(tops, key=lambda x: x["confidence"], reverse=True)[:5]
    return {
        "prediction": pred,
        "confidence": conf,
        "topPredictions": tops,
        "source": "fallback",
    }


def predict(image: str, expected_word: str | None = None) -> dict:
    global _inference_count
    _inference_count += 1

    model, labels = get_model()
    if model is None or not labels:
        return _fallback_predict(expected_word, image)

    tensor = preprocess_for_model(image)
    probs = model.predict(tensor, verbose=0)[0]
    top_idx = np.argsort(probs)[::-1][:5]

    top_predictions = [
        {"label": labels[i], "confidence": round(float(probs[i]), 4)}
        for i in top_idx
    ]
    best = top_predictions[0]
    return {
        "prediction": best["label"],
        "confidence": best["confidence"],
        "topPredictions": top_predictions,
        "source": "cnn",
    }


def get_inference_stats() -> dict:
    return {"inference_count": _inference_count}
