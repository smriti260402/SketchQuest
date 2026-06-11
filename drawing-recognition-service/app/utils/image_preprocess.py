import base64
import io
import re

import numpy as np
from PIL import Image


def decode_base64_image(image_data: str) -> Image.Image:
    if not image_data:
        raise ValueError("Empty image data")
    raw = image_data
    if "," in raw:
        raw = raw.split(",", 1)[1]
    raw = re.sub(r"\s", "", raw)
    try:
        data = base64.b64decode(raw)
    except Exception as e:
        raise ValueError("Invalid base64 image") from e
    img = Image.open(io.BytesIO(data))
    return img.convert("L")


def preprocess_for_model(image_data: str) -> np.ndarray:
    """Raw drawing -> 28x28 grayscale normalized tensor (1, 28, 28, 1)."""
    img = decode_base64_image(image_data)
    img = img.resize((28, 28), Image.Resampling.LANCZOS)
    arr = np.array(img, dtype=np.float32)
    # Invert if light background (canvas is typically white)
    if arr.mean() > 127:
        arr = 255.0 - arr
    arr = arr / 255.0
    arr = arr.reshape(1, 28, 28, 1)
    return arr


def has_drawable_content(image_data: str, min_ink_ratio: float = 0.02) -> bool:
    try:
        img = decode_base64_image(image_data)
        arr = np.array(img.convert("L"))
        if arr.mean() > 127:
            ink = 255 - arr
        else:
            ink = arr
        return (ink > 30).mean() >= min_ink_ratio
    except Exception:
        return False
