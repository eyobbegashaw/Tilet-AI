# TILET AI - local prototype (backend + frontend)

```
Browser (React, :5173) --/api/*--> FastAPI (:8000) --> PyTorch models (CPU)  +  catalogue (CSV + images)
                         Vite proxy                    loaded once at start-up
```
Model files are **not** inside the code. You copy them from Google Drive into `backend/models/`.

## 1. Files to download from Google Drive
| What | Drive location | Put it in |
|---|---|---|
| CNN checkpoints (1-3 files) | `imageProcessing/model1_cnn_scratch/checkpoints/*_seed42_best.pth` | `backend/models/cnn/` |
| cGAN generator (optional) | `imageProcessing/model3_cgan_scratch/checkpoints/generator_ema_final.pth` | `backend/models/cgan/` |
| Catalogue table (optional) | `imageProcessing/tilet_prep_v2/master.csv` | `backend/data/catalogue/master.csv` |
| Catalogue images (optional) | `imageProcessing/tilet_prep_v2/model_datasets/model1_cnn/images/*.jpg` | `backend/data/catalogue/images/` |

Download single files (right click > Download) or use Google Drive for Desktop. Every model is optional: a missing
one simply disables its tab in the web page.

## 2. Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate        Mac/Linux: source .venv/bin/activate
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
pip install -r requirements.txt
python tests/test_basic.py                 # no model files needed
uvicorn app.main:app --reload --port 8000
```
Open http://localhost:8000/docs to try every endpoint. The start-up log lists what was loaded.

### Parity test (do this once!)
The most common bug is "works in the notebook, wrong in the app" because preprocessing or architecture differ.
`python tools/parity_check.py test1.jpg test1.json` compares the backend with the notebook on the same image
(instructions at the top of that file).

## 3. Frontend
```bash
npm create vite@latest frontend-app -- --template react-ts
cd frontend-app && npm install
# copy ../frontend/src/*  over  frontend-app/src/   (replace App.tsx, main.tsx; add api.ts, styles.css, pages/)
# replace vite.config.ts with ../frontend/vite.config.snippet.ts
npm run dev                                # http://localhost:5173
```

## 4. API
`GET /api/health` | `GET /api/options` | `POST /api/classify` (multipart `file`) | `POST /api/generate` (JSON) |
`GET /api/catalogue?cls=&color=&occasion=` | `GET /api/family?color=&occasion=`

## 5. Troubleshooting
* `Missing key(s) / size mismatch in state_dict` - the architecture in `classifier.py` / `generator.py` differs from training.
* Confident but wrong predictions - preprocessing differs; run the parity test.
* `UnpicklingError` while loading - the file is not one of our checkpoints.
* Blank tabs/disabled buttons - open `/api/health`; the model or catalogue file is missing.
* CORS error - use the Vite proxy (`npm run dev`) or add your origin in `app/config.py`.

## 6. Proposal requirements built in
Uploads are processed in memory and never stored; only JPEG/PNG/WEBP up to 5 MB; low-confidence predictions are shown as
"uncertain" (threshold 0.70, `TILET_UNCERTAIN`); generated images are labelled experimental; the catalogue contains web-collected
images with unverified licences - **keep the app local / educational, do not deploy publicly**.
Family matching is a catalogue filter (mother -> kemis, father -> men); there is no child-garment class yet.
