"""Garment segmentation U-Net. Architecture matches Tilet_AI_Model2_UNet_Colab_(1).ipynb."""
import numpy as np
import torch
import torch.nn as nn
from PIL import Image

from .checkpoint import load_checkpoint
from .generator import png_data_url
from .preprocess import load_rgb


class DoubleConv(nn.Module):
    def __init__(self, in_channels: int, out_channels: int):
        super().__init__()
        self.block = nn.Sequential(
            nn.Conv2d(in_channels, out_channels, 3, padding=1, bias=False),
            nn.BatchNorm2d(out_channels),
            nn.ReLU(inplace=True),
            nn.Conv2d(out_channels, out_channels, 3, padding=1, bias=False),
            nn.BatchNorm2d(out_channels),
            nn.ReLU(inplace=True),
        )

    def forward(self, x):
        return self.block(x)


class UNet(nn.Module):
    def __init__(self, out_channels: int = 1):
        super().__init__()
        self.pool = nn.MaxPool2d(2)

        self.enc1 = DoubleConv(3, 64)
        self.enc2 = DoubleConv(64, 128)
        self.enc3 = DoubleConv(128, 256)
        self.enc4 = DoubleConv(256, 512)

        self.bottleneck = DoubleConv(512, 1024)

        self.up4 = nn.ConvTranspose2d(1024, 512, 2, stride=2)
        self.dec4 = DoubleConv(1024, 512)

        self.up3 = nn.ConvTranspose2d(512, 256, 2, stride=2)
        self.dec3 = DoubleConv(512, 256)

        self.up2 = nn.ConvTranspose2d(256, 128, 2, stride=2)
        self.dec2 = DoubleConv(256, 128)

        self.up1 = nn.ConvTranspose2d(128, 64, 2, stride=2)
        self.dec1 = DoubleConv(128, 64)

        self.output = nn.Conv2d(64, out_channels, kernel_size=1)

    def forward(self, x):
        e1 = self.enc1(x)
        e2 = self.enc2(self.pool(e1))
        e3 = self.enc3(self.pool(e2))
        e4 = self.enc4(self.pool(e3))

        b = self.bottleneck(self.pool(e4))

        d4 = self.up4(b)
        d4 = self.dec4(torch.cat([e4, d4], dim=1))

        d3 = self.up3(d4)
        d3 = self.dec3(torch.cat([e3, d3], dim=1))

        d2 = self.up2(d3)
        d2 = self.dec2(torch.cat([e2, d2], dim=1))

        d1 = self.up1(d2)
        d1 = self.dec1(torch.cat([e1, d1], dim=1))

        return self.output(d1)


class GarmentSegmenter:
    def __init__(self, model: UNet, img_size: int):
        self.model = model
        self.img_size = img_size

    @classmethod
    def load(cls, path):
        path = str(path)
        try:
            ck = load_checkpoint(path)
        except FileNotFoundError:
            return None
        state_dict = ck.get("model_state_dict") or ck.get("state_dict") or ck
        img_size = int(ck.get("img_size", 256)) if isinstance(ck, dict) else 256
        model = UNet(out_channels=1)
        model.load_state_dict(state_dict)
        model.eval()
        return cls(model, img_size)

    @torch.inference_mode()
    def segment(self, data: bytes) -> dict:
        im = load_rgb(data)
        orig_w, orig_h = im.size
        resized = im.resize((self.img_size, self.img_size), Image.Resampling.BILINEAR)
        arr = np.asarray(resized, dtype=np.float32) / 255.0
        x = torch.from_numpy(np.ascontiguousarray(arr.transpose(2, 0, 1))).unsqueeze(0)

        logits = self.model(x)
        prob = torch.sigmoid(logits)[0, 0]
        mask_small = (prob > 0.5).to(torch.uint8).numpy() * 255

        mask_img = Image.fromarray(mask_small, mode="L").resize((orig_w, orig_h), Image.Resampling.NEAREST)
        mask_arr = np.asarray(mask_img)
        fg = mask_arr > 127

        orig_arr = np.asarray(im, dtype=np.uint8)
        overlay_arr = orig_arr.copy()
        overlay_arr[fg] = (0.5 * orig_arr[fg] + 0.5 * np.array([0, 255, 0])).astype(np.uint8)
        overlay_img = Image.fromarray(overlay_arr, mode="RGB")

        fg_pixels = int(fg.sum())
        total_pixels = int(fg.size)
        return {
            "mask": png_data_url(mask_img),
            "overlay": png_data_url(overlay_img),
            "foreground_pct": round((fg_pixels / max(total_pixels, 1)) * 100.0, 2),
            "foreground_pixels": fg_pixels,
            "total_pixels": total_pixels,
            "width": orig_w,
            "height": orig_h,
        }
