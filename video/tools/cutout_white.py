"""Cut a product shot off its plain light background.

Default (--mode flood): flood-fill from the edges, feathered alpha; keeps light areas inside the object.
--mode multiply: for B&W shots on paper: a black layer whose alpha is the darkness (exact multiply blend),
so shadows and soft edges come out right on any light background. Usage: python -I cutout_white.py in.png [in2.png ...] --out DIR
"""
import argparse
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ap = argparse.ArgumentParser()
ap.add_argument("files", nargs="+")
ap.add_argument("--out", required=True)
ap.add_argument("--mode", choices=["flood", "multiply"], default="flood")
ap.add_argument("--tol", type=float, default=22, help="max distance from the background colour")
a = ap.parse_args()
Path(a.out).mkdir(parents=True, exist_ok=True)

for p in a.files:
    im = np.asarray(Image.open(p).convert("RGB")).astype(np.float32)
    h, w, _ = im.shape
    border = np.concatenate([im[0], im[-1], im[:, 0], im[:, -1]])
    bg = np.median(border, axis=0)
    if a.mode == "multiply":
        dark = np.clip(1 - im.mean(-1) / bg.mean(), 0, 1)
        dark = np.where(dark < 0.025, 0, dark)  # drop paper grain
        out = np.dstack([np.zeros((h, w, 3)), dark * 255]).astype(np.uint8)
        dst = Path(a.out) / (Path(p).stem + ".png")
        Image.fromarray(out, "RGBA").save(dst)
        print(f"{dst}  bg={bg.round()}  multiply alpha")
        continue
    dist = np.sqrt(((im - bg) ** 2).sum(-1))
    near = dist < a.tol
    lab, _ = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bgmask = np.isin(lab, list(edge))
    # Shadows: background pixels darker than bg keep a little alpha, as pure darkness.
    lum = im.mean(-1)
    shadow = np.clip((bg.mean() - lum) / 60, 0, 0.55) * bgmask
    alpha = np.where(bgmask, 0, 1).astype(np.float32)
    alpha = np.asarray(Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))) / 255
    rgb = im.copy()
    rgb[bgmask] = 0
    out_a = np.maximum(alpha, shadow)
    out = np.dstack([rgb, out_a * 255]).astype(np.uint8)
    dst = Path(a.out) / (Path(p).stem + ".png")
    Image.fromarray(out, "RGBA").save(dst)
    print(f"{dst}  bg={bg.round()}  kept {100 * (1 - bgmask.mean()):.1f}% as object")
