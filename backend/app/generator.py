"""Conditional generator (cGAN). The classes below are copied UNCHANGED from the training notebook (cell B2);
parameter names must match the checkpoint exactly, otherwise load_state_dict fails."""
import base64
import io
import math

import torch
import torch.nn as nn
import torch.nn.functional as F
from PIL import Image

from .checkpoint import load_checkpoint


class CondEmbed(nn.Module):
    def __init__(self, sizes, dim):
        super().__init__()
        self.embs = nn.ModuleList([nn.Embedding(n, dim) for n in sizes])

    def forward(self, c):
        return torch.cat([e(c[:, i]) for i, e in enumerate(self.embs)], 1)


class GBlock(nn.Module):
    def __init__(self, i, o):
        super().__init__()
        self.b1, self.c1 = nn.BatchNorm2d(i), nn.Conv2d(i, o, 3, 1, 1)
        self.b2, self.c2 = nn.BatchNorm2d(o), nn.Conv2d(o, o, 3, 1, 1)
        self.sk = nn.Conv2d(i, o, 1)

    def forward(self, x):
        h = F.interpolate(F.relu(self.b1(x)), scale_factor=2, mode="nearest")
        h = self.c2(F.relu(self.b2(self.c1(h))))
        return h + self.sk(F.interpolate(x, scale_factor=2, mode="nearest"))


class Generator(nn.Module):
    def __init__(self, sizes, z, emb, ch, img):
        super().__init__()
        n_blocks = int(math.log2(img // 4))
        ch = ch[: n_blocks + 1]
        self.cond = CondEmbed(sizes, emb)
        self.ch0 = ch[0]
        self.fc = nn.Linear(z + emb * len(sizes), ch[0] * 16)
        self.blocks = nn.ModuleList([GBlock(ch[i], ch[i + 1]) for i in range(n_blocks)])
        self.out = nn.Sequential(nn.BatchNorm2d(ch[-1]), nn.ReLU(True), nn.Conv2d(ch[-1], 3, 3, 1, 1), nn.Tanh())

    def forward(self, z, c):
        h = self.fc(torch.cat([z, self.cond(c)], 1)).view(z.size(0), self.ch0, 4, 4)
        for b in self.blocks:
            h = b(h)
        return self.out(h)


def png_data_url(im: Image.Image) -> str:
    buf = io.BytesIO()
    im.save(buf, "PNG")
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()


class CondGenerator:
    def __init__(self, G, maps, conditions, z_dim):
        self.G, self.maps, self.conditions, self.z_dim = G, maps, conditions, z_dim

    @classmethod
    def load(cls, path):
        path = str(path)
        try:
            ck = load_checkpoint(path)
        except FileNotFoundError:
            return None
        maps, conds = ck["maps"], ck["conditions"]
        # generator_ema_epoch_XXXX.pth files do not store these three values; the defaults are the notebook's settings
        z_dim, emb = ck.get("z_dim", 128), ck.get("emb_dim", 32)
        g_ch = tuple(ck.get("g_ch", (512, 384, 256, 128, 64, 32, 16)))
        G = Generator([len(maps[c]) for c in conds], z_dim, emb, g_ch, ck["img"])
        G.load_state_dict(ck["ema_G"])
        G.eval()
        return cls(G, maps, conds, z_dim)

    def options(self) -> dict:
        return {c: [k for k in self.maps[c] if k != "other"] for c in self.conditions}

    @torch.inference_mode()
    def generate(self, choices: dict, n: int = 4):
        row = []
        for col in self.conditions:
            m, v = self.maps[col], choices.get(col)
            row.append(m[v] if v in m else m.get("other", 0))        # not specified -> the 'other' class
        c = torch.tensor([row] * n, dtype=torch.long)
        x = self.G(torch.randn(n, self.z_dim), c)
        arr = ((x.clamp(-1, 1) + 1) * 127.5).round().byte().permute(0, 2, 3, 1).numpy()
        return [png_data_url(Image.fromarray(a)) for a in arr]
