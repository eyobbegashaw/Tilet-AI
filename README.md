# TILET (ጥለት) AI — System Overview

TILET AI is an academic prototype for **Ethiopian traditional clothing recognition** and **experimental design generation**, built with a **React + TypeScript (Vite)** frontend and a **FastAPI + PyTorch (CPU)** backend.

```
Browser (React + Vite, :5173)
   ── /api/* ──▶ FastAPI (:8000)
                    ├── Classifier (from-scratch CNN ensemble)
                    ├── CondGenerator (EMA cGAN generator)
                    └── Catalogue (CSV metadata + images, optional)
```

---

## 1. How the System Works

### Startup & Model Loading
- All models and optional catalogue data are loaded **once at server startup** via the FastAPI `lifespan` handler (`backend/app/main.py`).
- Every component is optional: if a model or dataset is missing, `/api/health` reports `false` for that component and the corresponding UI tab is disabled.
- `TILET_CNN_ONLY` can be set to a comma-separated list of checkpoint stems (e.g., `efficientnet_b0_seed42_best,mobilenet_v3_large_seed42_best`) to load a subset of CNN models.

### Garment Recognition Pipeline (`POST /api/classify`)
1. **Validation & Preprocessing (`backend/app/preprocess.py`)**:
   - Uploaded images are read **in memory only** and never written to disk.
   - Only `JPEG`, `PNG`, and `WEBP` files up to **5 MB** (and within `40,000,000` pixels) are accepted.
   - Images undergo EXIF orientation correction, alpha/transparency flattening onto white `(255, 255, 255)`, aspect-ratio-preserving square letterboxing (`letterbox`), and channel normalization (`normalize_array`).
2. **From-Scratch CNN Ensemble (`backend/app/classifier.py`)**:
   - Loads `*_best.pth` checkpoints from `backend/models/cnn/` (`efficientnet_b0`, `mobilenet_v3_large`, `resnet50`) built with `weights=None` and verified to carry `"init": "random"`.
   - Computes softmax probabilities for each model (`per_model`) and averages them across all loaded models to produce the **ensemble prediction**.
   - If the top ensemble confidence is below `TILET_UNCERTAIN` (default `0.70`), the decision is flagged as `"uncertain"`.
3. **UI Display**:
   - Shows the uploaded garment preview, ensemble prediction with confidence percentage, per-class probability bars, and an expandable **Individual Model Outputs** breakdown for each loaded CNN.

### Experimental Design Generation (`POST /api/generate`)
- Uses a conditional GAN EMA generator (`Generator` in `backend/app/generator.py`) loaded from `backend/models/cgan/generator_ema_final.pth`.
- Takes user-selected conditions (`garment`, `base_color`, `embroidery_color`, `motif`, `occasion`) and samples latent vectors `z` to generate 1–8 PNG concepts returned as base64 data URLs with an experimental disclaimer.

### Reference Catalogue & Family Matching (`GET /api/catalogue`, `GET /api/family`)
- When `backend/data/catalogue/master.csv` and `images/*.jpg` are present, `Catalogue` (`backend/app/catalogue.py`) indexes verified rows and supports filtering by garment class, colour, and occasion, as well as a mother (`kemis`) / father (`men`) filter with step-by-step filter relaxation.

---

## 2. Project Structure

- `backend/app/` — FastAPI app (`main.py`), settings (`config.py`), preprocessing (`preprocess.py`), CNN ensemble (`classifier.py`), cGAN generator (`generator.py`), catalogue (`catalogue.py`), checkpoint loader (`checkpoint.py`).
- `backend/tests/test_basic.py` — Unit tests for preprocessing and catalogue filtering (no model files required).
- `backend/tools/parity_check.py` — Compares backend ensemble probabilities against Colab notebook outputs.
- `frontend/src/` — React + TypeScript UI (`App.tsx`, `api.ts`, `styles.css`, `components/`, `pages/`).
- `render.yaml` — Deployment blueprint for Render (backend web service + frontend static site).

---

## 3. Running Locally

### Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate        Mac/Linux: source .venv/bin/activate
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
pip install -r requirements.txt
python tests/test_basic.py
uvicorn app.main:app --reload --port 8000
```
API docs are available at `http://localhost:8000/docs` and health status at `http://localhost:8000/api/health`.

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api` and `/catalogue-images` to `http://localhost:8000`.

---

## 4. API Endpoints
- `GET /api/health` — Availability of `classifier`, `generator`, and `catalogue`.
- `GET /api/options` — Available condition options for the generator and catalogue.
- `POST /api/classify` — Multipart `file` upload returning ensemble and per-model predictions.
- `POST /api/generate` — JSON request returning generated PNG data URLs and experimental disclaimer.
- `GET /api/catalogue?cls=&color=&occasion=` — Filtered catalogue sample.
- `GET /api/family?color=&occasion=` — Filtered adult reference pairs (`mother` / `father`).

---

## 5. Configuration & Safeguards
- **Environment variables**: `TILET_MODELS`, `TILET_CATALOGUE`, `TILET_UNCERTAIN` (`0.70`), `TILET_CNN_ONLY`, `TILET_ORIGINS` (backend CORS), and `VITE_API_URL` (frontend API base URL).
- **Privacy & scope**: Uploads are processed in memory and never stored; generated outputs are experimental concepts rather than sewing patterns or culturally authoritative designs.
