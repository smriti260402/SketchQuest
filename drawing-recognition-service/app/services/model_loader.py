import os
import pickle
from pathlib import Path

from tensorflow import keras

CHECKPOINT_DIR = Path(__file__).resolve().parents[2] / "checkpoints"
MODEL_PATH = CHECKPOINT_DIR / "model.keras"
LABEL_ENCODER_PATH = CHECKPOINT_DIR / "label_encoder.pkl"

_model = None
_label_classes: list[str] | None = None


def get_model():
    global _model, _label_classes
    if _model is not None:
        return _model, _label_classes

    if not MODEL_PATH.exists() or not LABEL_ENCODER_PATH.exists():
        return None, None

    _model = keras.models.load_model(MODEL_PATH)
    with open(LABEL_ENCODER_PATH, "rb") as f:
        _label_classes = pickle.load(f)
    return _model, _label_classes


def is_model_loaded() -> bool:
    model, labels = get_model()
    return model is not None and labels is not None
