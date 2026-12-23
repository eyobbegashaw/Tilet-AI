"""Central settings. Every value can be overridden with an environment variable."""
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MODELS_DIR = Path(os.environ.get("TILET_MODELS", ROOT / "models"))
CNN_DIR = MODELS_DIR / "cnn"                                   # *_best.pth files from the CNN notebook
GEN_PATH = MODELS_DIR / "cgan" / "generator_ema_final.pth"     # file from the cGAN notebook
UNET_PATH = MODELS_DIR / "u-net" / "unet_best.pth"             # file from the U-Net notebook
CATALOGUE_DIR = Path(os.environ.get("TILET_CATALOGUE", ROOT / "data" / "catalogue"))  # master.csv + images/

UNCERTAIN_THRESHOLD = float(os.environ.get("TILET_UNCERTAIN", "0.70"))
# comma-separated checkpoint names to use (e.g. "mobilenet_v3_large_seed42_best"); empty = use every file in CNN_DIR
CNN_ONLY = [s.strip() for s in os.environ.get("TILET_CNN_ONLY", "").split(",") if s.strip()]

MAX_UPLOAD_BYTES = 5 * 1024 * 1024
_default_origins = ["http://localhost:5173", "http://127.0.0.1:5173"]
_extra_origins = [s.strip().rstrip("/") for s in os.environ.get("TILET_ORIGINS", "").split(",") if s.strip()]
ALLOWED_ORIGINS = _default_origins + _extra_origins
