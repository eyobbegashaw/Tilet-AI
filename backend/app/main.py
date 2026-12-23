from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from . import config
from .catalogue import Catalogue
from .classifier import Classifier
from .generator import CondGenerator
from .preprocess import BadImage
from .segmenter import GarmentSegmenter

state = {"clf": None, "gen": None, "seg": None, "cat": None}


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Models are loaded ONCE at start-up (slow), never per request.
    state["clf"] = Classifier.load(config.CNN_DIR, config.UNCERTAIN_THRESHOLD, config.CNN_ONLY or None)
    state["gen"] = CondGenerator.load(config.GEN_PATH)
    state["seg"] = GarmentSegmenter.load(config.UNET_PATH)
    state["cat"] = Catalogue.load(config.CATALOGUE_DIR)
    print("classifier:", list(state["clf"].nets) if state["clf"] else "NOT INSTALLED",
          "| generator:", bool(state["gen"]), "| segmenter:", bool(state["seg"]),
          "| catalogue:", None if state["cat"] is None else len(state["cat"].df))
    yield


app = FastAPI(title="TILET AI", version="0.1", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=config.ALLOWED_ORIGINS, allow_methods=["*"], allow_headers=["*"])

_images = config.CATALOGUE_DIR / "images"
if _images.exists():
    app.mount("/catalogue-images", StaticFiles(directory=str(_images)), name="catalogue-images")


def _need(key: str, what: str):
    if state[key] is None:
        raise HTTPException(503, f"{what} is not installed on this server")
    return state[key]


@app.get("/api/health")
def health():
    return {
        "classifier": state["clf"] is not None,
        "generator": state["gen"] is not None,
        "segmenter": state["seg"] is not None,
        "catalogue": state["cat"] is not None,
    }


@app.get("/api/options")
def options():
    return {"generator": state["gen"].options() if state["gen"] else None,
            "catalogue": state["cat"].options() if state["cat"] else None}


@app.post("/api/classify")
def classify(file: UploadFile = File(...)):
    clf = _need("clf", "The classifier")
    data = file.file.read(config.MAX_UPLOAD_BYTES + 1)          # the upload is processed in memory and never stored
    try:
        res = clf.predict(data)
    except BadImage as e:
        raise HTTPException(400, str(e))
    cat = state["cat"]
    res["similar"] = cat.search(cls_=res["label"], limit=12) if cat is not None and not res["uncertain"] else []
    return res


@app.post("/api/segment")
def segment(file: UploadFile = File(...)):
    seg = _need("seg", "The garment segmenter")
    data = file.file.read(config.MAX_UPLOAD_BYTES + 1)          # the upload is processed in memory and never stored
    try:
        return seg.segment(data)
    except BadImage as e:
        raise HTTPException(400, str(e))


class GenerateRequest(BaseModel):
    garment: str
    base_color: Optional[str] = None
    embroidery_color: Optional[str] = None
    motif: Optional[str] = None
    occasion: Optional[str] = None
    n: int = Field(4, ge=1, le=8)


@app.post("/api/generate")
def generate(req: GenerateRequest):
    gen = _need("gen", "The design generator")
    choices = req.model_dump(exclude={"n"}) if hasattr(req, "model_dump") else req.dict(exclude={"n"})
    if choices["garment"] not in gen.options().get("garment", []):
        raise HTTPException(422, "unknown garment")
    return {"images": gen.generate(choices, req.n),
            "disclaimer": "Experimental AI-generated concepts. They are not culturally authoritative designs and not sewing patterns."}


@app.get("/api/catalogue")
def catalogue(cls: Optional[str] = None, color: Optional[str] = None, occasion: Optional[str] = None, limit: int = 24):
    return {"items": _need("cat", "The catalogue").search(cls, color, occasion, max(1, min(limit, 60)))}


@app.get("/api/family")
def family(color: Optional[str] = None, occasion: Optional[str] = None):
    return _need("cat", "The catalogue").family(color, occasion)
