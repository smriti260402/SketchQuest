import argparse
import urllib.request
from pathlib import Path

import numpy as np

from training.classes import MVP_CLASSES, QUICKDRAW_URL


def download_category(category: str, out_dir: Path, max_samples: int) -> np.ndarray:
    out_dir.mkdir(parents=True, exist_ok=True)
    cache = out_dir / f"{category}.npy"
    if cache.exists():
        data = np.load(cache)
        return data[:max_samples]

    url = QUICKDRAW_URL.format(category=category)
    print(f"Downloading {category}...")
    urllib.request.urlretrieve(url, cache)
    data = np.load(cache)
    return data[:max_samples]


def load_dataset(classes: list[str], samples_per_class: int, data_dir: Path):
    x_list, y_list = [], []
    for idx, cat in enumerate(classes):
        bitmaps = download_category(cat, data_dir, samples_per_class)
        x_list.append(bitmaps)
        y_list.append(np.full(len(bitmaps), idx, dtype=np.int32))
    x = np.concatenate(x_list).astype(np.float32) / 255.0
    y = np.concatenate(y_list)
    x = x.reshape(-1, 28, 28, 1)
    return x, y, classes
