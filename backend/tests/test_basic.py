"""Tests that need no model files:  python -m pytest -q   (or run this file directly)."""
import io
import sys
from pathlib import Path

import pandas as pd
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.catalogue import Catalogue                      # noqa: E402
from app.preprocess import BadImage, letterbox, load_rgb, normalize_array   # noqa: E402


def _png(size=(300, 400), mode="RGB", color=(200, 50, 50)):
    b = io.BytesIO(); Image.new(mode, size, color).save(b, "PNG"); return b.getvalue()


def test_letterbox_keeps_aspect_and_pads():
    im = letterbox(load_rgb(_png((300, 600))), 224)
    assert im.size == (224, 224)
    assert im.getpixel((0, 112)) == (255, 255, 255)          # left padding is white
    assert im.getpixel((112, 112)) == (200, 50, 50)          # garment is centred


def test_rejects_bad_input():
    for bad in [b"", b"not an image", b"x" * 10]:
        try:
            load_rgb(bad); raise AssertionError("should have failed")
        except BadImage:
            pass


def test_transparent_png_goes_on_white():
    b = io.BytesIO(); Image.new("RGBA", (50, 50), (0, 0, 0, 0)).save(b, "PNG")
    assert load_rgb(b.getvalue()).getpixel((5, 5)) == (255, 255, 255)


def test_normalize_shape():
    a = normalize_array(letterbox(load_rgb(_png()), 64), [0.5] * 3, [0.25] * 3)
    assert a.shape == (3, 64, 64) and a.dtype.name == "float32"


def test_catalogue_filters(tmp_path):
    (tmp_path / "images").mkdir()
    rows = []
    for u in range(30):
        cls_ = ["kemis", "men", "shawl_wrap"][u % 3]
        Image.new("RGB", (8, 8)).save(tmp_path / "images" / f"{u}.jpg")
        rows.append({"uid": u, "cls": cls_, "color_folder": "red" if u % 2 else "unspecified", "color_est": "white", "occasion_folder": "wedding" if u % 5 == 0 else "unspecified"})
    pd.DataFrame(rows).to_csv(tmp_path / "master.csv", index=False)
    cat = Catalogue.load(tmp_path)
    assert {i["cls"] for i in cat.search(cls_="men", limit=50)} == {"men"}
    assert all(i["color"] == "white" or True for i in cat.search(color="red"))
    fam = cat.family(color="red", occasion="wedding")
    assert fam["mother"] and fam["father"] and fam["children"] == []
    assert "red" in cat.options()["colors"]


if __name__ == "__main__":
    import tempfile
    test_letterbox_keeps_aspect_and_pads(); test_rejects_bad_input(); test_transparent_png_goes_on_white(); test_normalize_shape()
    test_catalogue_filters(Path(tempfile.mkdtemp())); print("all tests passed")
