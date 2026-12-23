<div align="center">

# TILET (ጥለት) AI

**Ethiopian Traditional Clothing Recognition, Segmentation & Experimental Design Support**

![FastAPI](https://img.shields.io/badge/Backend-FastAPI%20%2B%20PyTorch-092D5C?style=flat-square)
![React](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript%20%2B%20Vite-D6A52A?style=flat-square)
![Models](https://img.shields.io/badge/Models-CNN%20Ensemble%20%7C%20U--Net%20%7C%20cGAN-079455?style=flat-square)
![Privacy](https://img.shields.io/badge/Uploads-In--Memory%20Only-102747?style=flat-square)

</div>

---

## Core Idea

**TILET AI** is an academic AI platform dedicated to Ethiopian traditional attire — **Habesha Kemis (የሀበሻ ቀሚስ)**, **Men's Traditional Clothing**, and **Netela / Gabi (ነጠላ / ጋቢ)**. It unifies three from-scratch deep learning pipelines into a modern, responsive web interface:

| Capability | Model / Engine | What It Does |
|---|---|---|
| **Garment Recognition** | 3-Model CNN Ensemble (`EfficientNet-B0`, `MobileNetV3 Large`, `ResNet-50`) | Classifies uploaded garments, averages softmax probabilities, flags low-confidence predictions (`< 0.70`), and shows per-model breakdowns. |
| **Garment Segmentation** | From-Scratch **U-Net** (`256×256`) | Extracts binary foreground garment masks, generates a 50% green segmentation overlay, and reports foreground pixel coverage. |
| **Design Ideas (Experimental)** | Conditional GAN (**cGAN EMA**) | Generates exploratory garment concept images conditioned on garment type, base colour, embroidery colour, motif, and occasion. |
| **Reference Catalogue** *(Optional)* | CSV + Image Index (`master.csv`) | Filters reference garments by class, colour, occasion, and adult family pairings (`kemis` / `men`). |

---

## System Architecture

```mermaid
flowchart LR
    U["Browser (React + TypeScript + Vite :5173)"] -->|/api/*| API["FastAPI Server (:8000)"]
    API --> CLF["CNN Ensemble (classifier.py)"]
    API --> SEG["U-Net Segmenter (segmenter.py)"]
    API --> GEN["cGAN Generator (generator.py)"]
    API -.->|optional| CAT["Catalogue Filter (catalogue.py)"]
```

- **Single Startup Load**: All available models are loaded **once at server startup** (`lifespan` in `backend/app/main.py`). Missing checkpoints disable only their corresponding UI tab via `GET /api/health`.
- **In-Memory Privacy**: Uploaded images (`JPEG`, `PNG`, `WEBP` up to `5 MB`) are validated and processed strictly in memory and never stored on disk.
- **Training-Inference Parity**: Classification uses EXIF correction, alpha-to-white flattening, square letterboxing, and checkpoint normalization (`preprocess.py`); U-Net uses `[0, 1]` RGB resizing and `sigmoid > 0.5` thresholding (`segmenter.py`).

---

## UI/UX & Frontend Design

Built with **React 18**, **TypeScript**, **Vite**, and **Lucide** icons in `frontend/src/`:

- **Design System**: Navy Blue (`#092D5C`), Ethiopian Gold (`#D6A52A`), Soft White (`#F4F7FC`), and Dark Mode (`[data-theme="dark"]` persisted in `localStorage`).
- **Two-Column Workspaces**: Drag-and-drop image upload + undistorted preview (`GarmentUpload`, `ImagePreview`) paired with live prediction cards (`RecognitionResult`, `PredictionBar`, `ModelDetails`) and segmentation views (`SegmentPage`).
- **Responsive Layout**: Adapts cleanly across desktop, tablet, and mobile screens with accessible contrast and keyboard focus states.

---

## Quick Start

### 1. Backend (`FastAPI + PyTorch CPU`)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe tests\test_basic.py
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```
> API Docs: `http://localhost:8000/docs` · Health: `http://localhost:8000/api/health`

### 2. Frontend (`React + Vite`)
```powershell
cd frontend
npm install
npm run dev
```
> Web App: `http://localhost:5173` (Vite proxies `/api` and `/catalogue-images` to port `8000`)

---

## API & Configuration

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/health` | `GET` | Reports loaded status of `classifier`, `generator`, `segmenter`, and `catalogue` |
| `/api/options` | `GET` | Returns available generator and catalogue filter options |
| `/api/classify` | `POST` | Multipart image upload → ensemble & per-model probabilities |
| `/api/segment` | `POST` | Multipart image upload → U-Net mask, overlay, and foreground % |
| `/api/generate` | `POST` | JSON conditions → experimental cGAN PNG concepts |
| `/api/catalogue` & `/api/family` | `GET` | Optional reference catalogue and family-matching queries |

**Environment Variables**:
- `TILET_MODELS` — Models root directory (default `backend/models`)
- `TILET_CNN_ONLY` — Comma-separated CNN checkpoint stems to load (e.g. `efficientnet_b0_seed42_best,mobilenet_v3_large_seed42_best`)
- `TILET_UNCERTAIN` — Confidence threshold (default `0.70`)
- `TILET_ORIGINS` — Additional comma-separated CORS origins for production
- `VITE_API_URL` — Backend base URL for production frontend builds

---

## Scope & Ethical Notes

- This is an **academic prototype**. Predictions do not determine regional or cultural origin, and cGAN outputs are experimental concepts rather than authoritative designs or sewing patterns.
- All user uploads are processed in memory and discarded immediately after inference.
