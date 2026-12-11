"""Image validation and preprocessing.

The CNN preprocessing here MUST stay identical to the training pipeline:
EXIF rotation -> transparency flattened onto white -> letterbox to a square with white padding -> /255 -> (x - mean) / std
"""
import io

import numpy as np
from PIL import Image, ImageOps, UnidentifiedImageError

from .config import MAX_UPLOAD_BYTES

Image.MAX_IMAGE_PIXELS = 40_000_000        # refuse decompression bombs
ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}


class BadImage(ValueError):
    """The upload is not an acceptable image (message is safe to show to the user)."""


def load_rgb(data: bytes) -> Image.Image:
    if not data:
        raise BadImage("Empty file")
    if len(data) > MAX_UPLOAD_BYTES:
        raise BadImage(f"File is larger than {MAX_UPLOAD_BYTES // (1024 * 1024)} MB")
    try:
        with Image.open(io.BytesIO(data)) as im:
            if im.format not in ALLOWED_FORMATS:
                raise BadImage("Only JPEG, PNG or WEBP images are accepted")
            im.verify()
        with Image.open(io.BytesIO(data)) as im:
            im = ImageOps.exif_transpose(im)
            if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
                rgba = im.convert("RGBA")
                bg = Image.new("RGB", rgba.size, (255, 255, 255))
                bg.paste(rgba, mask=rgba.getchannel("A"))
                return bg
            return im.convert("RGB")
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError, SyntaxError) as e:
        raise BadImage("The file is not a valid image") from e


def letterbox(im: Image.Image, size: int, pad=(255, 255, 255)) -> Image.Image:
    w, h = im.size
    s = size / max(w, h)
    nw, nh = max(1, round(w * s)), max(1, round(h * s))
    canvas = Image.new("RGB", (size, size), tuple(pad))
    canvas.paste(im.resize((nw, nh), Image.LANCZOS), ((size - nw) // 2, (size - nh) // 2))
    return canvas


def normalize_array(im: Image.Image, mean, std) -> np.ndarray:
    """Returns a float32 array of shape (3, H, W) ready for torch.from_numpy(...)."""
    a = np.asarray(im, dtype=np.float32) / 255.0
    a = (a - np.asarray(mean, dtype=np.float32)) / np.asarray(std, dtype=np.float32)
    return np.ascontiguousarray(a.transpose(2, 0, 1))
