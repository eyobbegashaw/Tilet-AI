from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from torchvision import models

from .checkpoint import load_checkpoint
from .preprocess import letterbox, load_rgb, normalize_array


def build_model(name: str, num_classes: int) -> nn.Module:
    """Architectures exactly as in the training notebook (random init; weights come from the checkpoint)."""
    if name == "resnet50":
        m = models.resnet50(weights=None)
        m.fc = nn.Sequential(nn.Dropout(0.3), nn.Linear(m.fc.in_features, num_classes))
    elif name == "efficientnet_b0":
        m = models.efficientnet_b0(weights=None)
        m.classifier[1] = nn.Linear(m.classifier[1].in_features, num_classes)
    elif name == "mobilenet_v3_large":
        m = models.mobilenet_v3_large(weights=None)
        m.classifier[3] = nn.Linear(m.classifier[3].in_features, num_classes)
    else:
        raise ValueError(f"unknown architecture: {name}")
    return m


class Classifier:
    def __init__(self, nets, classes, size, mean, std, pad, threshold):
        self.nets, self.classes, self.size = nets, classes, size
        self.mean, self.std, self.pad, self.threshold = mean, std, pad, threshold

    @classmethod
    def load(cls, directory, threshold=0.70, only=None):
        files = sorted(Path(directory).glob("*_best.pth"))
        if only:
            files = [f for f in files if f.stem in only]
        if not files:
            return None
        nets, meta = {}, None
        for f in files:
            ck = load_checkpoint(f)
            if "random" not in str(ck.get("init", "")):
                raise RuntimeError(f"{f.name} has no 'init: random' marker. Use the *_best.pth files written by the "
                                   "from-scratch CNN notebook (the proposal forbids pretrained weights).")
            net = build_model(ck["model_name"], len(ck["classes"]))
            net.load_state_dict(ck["state_dict"])           # raises if the architecture does not match
            net.eval()
            nets[f.stem] = net
            m = (ck["classes"], ck["image_size"], ck["mean"], ck["std"], ck["pad_color"])
            if meta is not None and meta[0] != m[0]:
                raise RuntimeError("checkpoints disagree about the class list")
            meta = m
        classes, size, mean, std, pad = meta
        return cls(nets, classes, size, mean, std, tuple(pad), threshold)

    @torch.inference_mode()
    def predict(self, data: bytes) -> dict:
        im = letterbox(load_rgb(data), self.size, self.pad)
        x = torch.from_numpy(normalize_array(im, self.mean, self.std)).unsqueeze(0)
        per = {n: F.softmax(net(x), dim=1)[0].numpy() for n, net in self.nets.items()}
        ens = np.mean(list(per.values()), axis=0)
        top = int(ens.argmax())
        conf = float(ens[top])
        uncertain = conf < self.threshold
        as_dict = lambda p: {c: float(v) for c, v in zip(self.classes, p)}
        return {"label": self.classes[top], "confidence": conf, "uncertain": uncertain,
                "decision": "uncertain" if uncertain else self.classes[top],
                "probabilities": as_dict(ens), "per_model": {n: as_dict(p) for n, p in per.items()},
                "models_used": list(self.nets), "threshold": self.threshold}
