"""After chibi_prep.py: neutralise outline tint, measure head anchors, cut feathered FACE patches.

The body keeps its own drawn head, hair and neck; only the face (glasses, eyes, nose, mouth) is swapped
for lip sync and blinks, so there is no pasted-head seam.
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
L = ROOT / "public/jackie/toon/chibi/layers"
rig = json.loads((L / "rig.json").read_text())


def neutral_outlines(path):
    """Kill the purple/magenta fringe: tinted dark or edge pixels become warm ink."""
    im = Image.open(path).convert("RGBA")
    a = np.asarray(im).astype(np.float32)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    lum = (r + g + b) / 3
    purple = (b > g + 18) & (r > g + 10) & (lum < 175)
    edge = (al < 250) & (al > 0)
    ink = np.array([38, 24, 20], np.float32)
    w = np.where(purple | (edge & (b > g + 5)), 1.0, np.clip((95 - lum) / 45, 0, 1))[..., None]
    a[..., :3] = a[..., :3] * (1 - w) + ink * w
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA").save(path)


def reg(im):
    al = np.asarray(im.getchannel("A")) > 128
    ys, xs = np.nonzero(al)
    top = int(ys.min())
    H = al.shape[0]
    cols = np.nonzero(al[top:top + int(0.12 * H)].any(0))[0]
    return top, float((cols.min() + cols.max()) / 2), int(xs.min()), int(xs.max()), int(ys.max())


for k in list(rig):
    if not (k.startswith("pose") or k.startswith("head")) or "_" in k:
        continue
    p = L / f"{k}.png"
    neutral_outlines(p)
    im = Image.open(p)
    top, cx, x0, x1, y1 = reg(im)
    rig[k]["w"], rig[k]["h"] = im.size
    if k.startswith("pose"):
        rig[k]["reg"] = {"top": top, "cx": cx, "headW": 489 * im.size[1] / 1092}
    else:
        upper = np.asarray(im.getchannel("A"))[:top + int(0.7 * (y1 - top))] > 128
        ys, xs = np.nonzero(upper)
        rig[k]["reg"] = {"top": top, "cx": cx, "w": int(xs.max() - xs.min())}

# face patch: soft oval over glasses, eyes, nose and mouth (measured on head1: glasses ~ y 44-62%, mouth ~ 72-78%)
for i in range(1, 9):
    k = f"head{i}"
    im = Image.open(L / f"{k}.png").convert("RGBA")
    W, H = im.size
    m = Image.new("L", im.size, 0)
    d = ImageDraw.Draw(m)
    cx, cy = W * 0.60, H * 0.615
    rx, ry = W * 0.29, H * 0.2
    d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(10))
    al = np.asarray(im.getchannel("A")).astype(np.float32) * (np.asarray(m).astype(np.float32) / 255)
    face = im.copy()
    face.putalpha(Image.fromarray(al.astype(np.uint8)))
    face.save(L / f"{k}_face.png")

import cv2
h1 = np.asarray(Image.open(L / "head1.png").convert("RGBA")).astype(np.float32)
H1h, H1w = h1.shape[:2]
fy0, fy1, fx0, fx1 = int(H1h * 0.40), int(H1h * 0.80), int(H1w * 0.34), int(H1w * 0.86)   # glasses-to-mouth core
tmpl_full = cv2.cvtColor(h1[..., :3].astype(np.uint8), cv2.COLOR_RGB2GRAY)
for i in range(1, 7):
    k = f"pose{i}"
    P = np.asarray(Image.open(L / f"{k}.png").convert("RGBA"))
    pg = cv2.cvtColor(P[..., :3], cv2.COLOR_RGB2GRAY)
    r = rig[k]["reg"]
    base = r["headW"] / rig["head1"]["reg"]["w"]
    best = (-1, None)
    for sc in np.linspace(base * 0.85, base * 1.2, 36):
        t = cv2.resize(tmpl_full[fy0:fy1, fx0:fx1], None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA)
        y_lo = max(0, int(r["top"] + 0.2 * r["headW"] * 0.0))
        region = pg[0:int(P.shape[0] * 0.45), :]
        if t.shape[0] >= region.shape[0] or t.shape[1] >= region.shape[1]:
            continue
        res = cv2.matchTemplate(region, t, cv2.TM_CCOEFF_NORMED)
        _, mx, _, loc = cv2.minMaxLoc(res)
        if mx > best[0]:
            best = (mx, (float(sc), loc[0] - fx0 * sc, loc[1] - fy0 * sc))
    sc, x, y = best[1]
    rig[k]["face"] = {"k": sc, "x": x, "y": y, "score": round(best[0], 3)}
    print(k, "face match", rig[k]["face"])
(L / "rig.json").write_text(json.dumps(rig, indent=1))
print("rig ok:", ", ".join(f"{k} top {v['reg']['top']} cx {v['reg']['cx']:.0f}" for k, v in rig.items() if "reg" in v))
