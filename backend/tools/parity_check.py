"""Parity test: the API must give the SAME probabilities as the Colab notebook for the same image.

1) In the Colab CNN notebook run:
       dec, ens = predict_image("/content/test1.jpg")
       import json; json.dump({"classes": CLASSES, "ensemble": [float(x) for x in ens]}, open("test1.json", "w"))
   and download test1.jpg + test1.json.
2) Here:  python tools/parity_check.py test1.jpg test1.json
Differences below ~0.02 are normal (CPU vs GPU, JPEG re-encoding). Large differences mean the preprocessing or the
architecture in the backend is not identical to training.
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app import config                      # noqa: E402
from app.classifier import Classifier       # noqa: E402

img, exp = sys.argv[1], sys.argv[2]
clf = Classifier.load(config.CNN_DIR, config.UNCERTAIN_THRESHOLD, config.CNN_ONLY or None)
assert clf is not None, f"no *_best.pth files in {config.CNN_DIR}"
res = clf.predict(Path(img).read_bytes())
expected = json.load(open(exp))
assert expected["classes"] == clf.classes, (expected["classes"], clf.classes)
worst = 0.0
for c, e in zip(clf.classes, expected["ensemble"]):
    got = res["probabilities"][c]
    worst = max(worst, abs(got - e))
    print(f"{c:12s} notebook {e:.4f} | backend {got:.4f}")
print("max difference:", round(worst, 4), "-> OK" if worst < 0.02 else "-> MISMATCH: check preprocessing / architecture")
