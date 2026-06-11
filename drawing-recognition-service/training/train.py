"""
Train QuickDraw CNN.

Usage:
  python -m training.train --samples 2000 --epochs 8
  python -m training.train --quick   # 800 samples, 5 epochs (faster bootstrap)
"""

import argparse
import pickle
import sys
from pathlib import Path

import numpy as np
from sklearn.model_selection import train_test_split
from tensorflow import keras

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from app.models.cnn import build_cnn  # noqa: E402
from training.classes import EXTENDED_CLASSES, MVP_CLASSES  # noqa: E402
from training.download_data import load_dataset  # noqa: E402

CHECKPOINT_DIR = ROOT / "checkpoints"
DATA_DIR = ROOT / "datasets" / "quickdraw"


def train(
    classes: list[str],
    samples_per_class: int = 2000,
    epochs: int = 8,
    batch_size: int = 128,
):
    print(f"Loading {len(classes)} classes, {samples_per_class} samples each...")
    x, y, labels = load_dataset(classes, samples_per_class, DATA_DIR)

    x_train, x_val, y_train, y_val = train_test_split(
        x, y, test_size=0.15, random_state=42, stratify=y
    )

    model = build_cnn(len(labels))
    callbacks = [
        keras.callbacks.EarlyStopping(patience=3, restore_best_weights=True),
        keras.callbacks.ReduceLROnPlateau(patience=2, factor=0.5),
    ]

    history = model.fit(
        x_train,
        y_train,
        validation_data=(x_val, y_val),
        epochs=epochs,
        batch_size=batch_size,
        callbacks=callbacks,
        verbose=1,
    )

    val_acc = max(history.history.get("val_accuracy", [0]))
    print(f"Best validation accuracy: {val_acc:.4f}")

    CHECKPOINT_DIR.mkdir(parents=True, exist_ok=True)
    model.save(CHECKPOINT_DIR / "model.keras")
    with open(CHECKPOINT_DIR / "label_encoder.pkl", "wb") as f:
        pickle.dump(labels, f)

    print(f"Saved model to {CHECKPOINT_DIR / 'model.keras'}")
    return val_acc


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--samples", type=int, default=2000)
    parser.add_argument("--epochs", type=int, default=8)
    parser.add_argument("--classes", type=int, default=20, choices=[20, 50])
    parser.add_argument("--quick", action="store_true")
    args = parser.parse_args()

    classes = MVP_CLASSES if args.classes == 20 else EXTENDED_CLASSES
    samples = 800 if args.quick else args.samples
    epochs = 5 if args.quick else args.epochs

    acc = train(classes, samples_per_class=samples, epochs=epochs)
    if acc < 0.85:
        print("Warning: validation accuracy below 85% target. Try more samples/epochs.")
    else:
        print("Training target met (>= 85% validation accuracy).")
