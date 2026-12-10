"""Chibi Jackie 2D test: key the magenta sheets into layers, measure head anchors, build the mouth track.

Outputs video/public/jackie/toon/chibi/layers/{pose1..6,head1..8}.png + rig.json
and video/public/jackie/toon/audio/corn.wav + corn_mouth.json (one mouth value per frame at 30 fps).
"""
import json, wave
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
CH = ROOT / "public/jackie/toon/chibi"
AU = ROOT / "public/jackie/toon/audio"
LAY = CH / "layers"
LAY.mkdir(exist_ok=True)
UP = 3  # upscale factor for the small Gemini drawings


def key_magenta(im):
    """Key against the sampled magenta and un-mix edge pixels so outlines stay dark and crisp (no pink halo)."""
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    corners = np.concatenate([a[:8, :8].reshape(-1, 3), a[:8, -8:].reshape(-1, 3), a[-8:, :8].reshape(-1, 3), a[-8:, -8:].reshape(-1, 3)])
    bg = np.median(corners, axis=0)
    d = np.sqrt(((a - bg) ** 2).sum(axis=2))
    alpha = np.clip((d - 40) / 90, 0, 1)
    al3 = np.maximum(alpha, 1e-3)[..., None]
    fg = (a - (1 - al3) * bg) / al3          # un-premultiply the magenta out of edge pixels
    fg = np.clip(fg, 0, 255)
    alpha = np.where(alpha < 0.06, 0, alpha)
    return Image.fromarray(np.dstack([fg, alpha * 255]).astype(np.uint8), "RGBA")


def components(im, rows, cols):
    """Grid cells, each trimmed to its own drawing (sheets are laid out on a regular grid)."""
    al = np.asarray(im.getchannel("A")) > 128
    H, W = al.shape
    boxes = []
    for r in range(rows):
        for c in range(cols):
            y0, y1, x0, x1 = r * H // rows, (r + 1) * H // rows, c * W // cols, (c + 1) * W // cols
            cell = al[y0:y1, x0:x1]
            lab, n = ndimage.label(cell)
            sizes = ndimage.sum(cell, lab, range(1, n + 1))
            keep = np.isin(lab, [i + 1 for i, v in enumerate(sizes) if v > 0.05 * sizes.max()])
            ys, xs = np.nonzero(keep)
            boxes.append((x0 + xs.min(), y0 + ys.min(), x0 + xs.max() + 1, y0 + ys.max() + 1))
    return boxes


def hair_box(im, top_frac=1.0):
    """bbox of the orange hair: largest orange blob in the top part of the layer."""
    a = np.asarray(im).astype(np.float32)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    m = (al > 128) & (r > 170) & (g > 70) & (g < 160) & (b < 80) & (r - g > 70)
    m[int(m.shape[0] * top_frac):] = False
    m = ndimage.binary_opening(m, iterations=2)
    lab, n = ndimage.label(m)
    sizes = ndimage.sum(m, lab, range(1, n + 1))
    big = lab == (int(np.argmax(sizes)) + 1)
    ys, xs = np.nonzero(big)
    return [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]


def save_parts(sheet, prefix, rows, cols, pad=14):
    k = key_magenta(Image.open(CH / sheet))
    parts = {}
    for i, (x0, y0, x1, y1) in enumerate(components(k, rows, cols), 1):
        crop = k.crop((max(0, x0 - pad), max(0, y0 - pad), x1 + pad, y1 + pad))
        crop = crop.resize((crop.width * UP, crop.height * UP), Image.LANCZOS)
        crop = crop.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
        name = f"{prefix}{i}"
        crop.save(LAY / f"{name}.png")
        parts[name] = {"w": crop.width, "h": crop.height, "hair": hair_box(crop, 0.42 if prefix == "pose" else 0.75)}
    return parts


rig = {}
rig.update(save_parts("poses_v1.jpg", "pose", 2, 3))
rig.update(save_parts("heads_v1.jpg", "head", 2, 4))
bg = Image.open(CH / "bg_stage_empty.jpg").convert("RGB").resize((1080, 1934), Image.LANCZOS).crop((0, 7, 1080, 1927))
bg.save(LAY / "bg.png")
(LAY / "rig.json").write_text(json.dumps(rig, indent=1))
print("layers:", ", ".join(f"{k} {v['w']}x{v['h']}" for k, v in rig.items()))

# ---------- audio: the corn bit + per-frame mouth openness ----------
T0, T1 = 50.6, 70.6
src = wave.open(str(AU / "video_games.wav"))
sr, ch = src.getframerate(), src.getnchannels()
src.setpos(int(T0 * sr))
raw = src.readframes(int((T1 - T0) * sr))
out = wave.open(str(AU / "corn.wav"), "wb")
out.setnchannels(ch); out.setsampwidth(src.getsampwidth()); out.setframerate(sr); out.writeframes(raw); out.close()
x = np.frombuffer(raw, dtype=np.int16).astype(np.float32).reshape(-1, ch).mean(axis=1) / 32768
fps = 30
hop = sr // fps
rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(len(x) // hop)])
# speech band only matters; normalise against the loud parts
lo, hi = np.percentile(rms, 30), np.percentile(rms, 95)
open_ = np.clip((rms - lo) / (hi - lo + 1e-9), 0, 1)
# words: mouth only moves inside spoken words (laughter stays closed)
words = [w for seg in json.load(open(AU / "video_games_words.json")) for w in seg["words"] if T0 <= w["s"] < T1]
speak = np.zeros_like(open_)
for w in words:
    a, b = int((w["s"] - T0) * fps), int((w["e"] - T0) * fps) + 1
    speak[max(0, a):b] = 1
mouth = np.round(open_ * speak, 2)
json.dump({"fps": fps, "t0": T0, "mouth": mouth.tolist(),
           "words": [{"w": w["w"], "s": round(w["s"] - T0, 2), "e": round(w["e"] - T0, 2)} for w in words]},
          open(AU / "corn_mouth.json", "w"))
print("audio", round(T1 - T0, 1), "s,", len(words), "words, frames", len(mouth))
print(" ".join(f"{w['w']}@{w['s'] - T0:.2f}" for w in words))
