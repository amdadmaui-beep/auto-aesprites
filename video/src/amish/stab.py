# Camera-shake measurement for public/amish/jobs_cut.mp4 (handheld camera).
# Phase correlation on the static background (projector screen + logo, left of him, above the audience),
# cumulative path, low-pass (Gaussian, sigma 0.45 s) per segment; jitter = path - low-pass.
# The composition shifts each crop by the jitter so the stage stays still while slow camera moves remain.
# Segments are split at the source cut (12.25 s) and the camera zoom (54.6-58.1 s, no correction there).
# Usage: uv run --with "opencv-python-headless==4.10.0.84" --with "numpy<2.1" python -I src/amish/stab.py
import cv2, json, numpy as np
cap = cv2.VideoCapture("public/amish/jobs_cut.mp4"); fps = cap.get(cv2.CAP_PROP_FPS)
prev = None; d = [(0.0, 0.0)]; win = None
while True:
    ok, fr = cap.read()
    if not ok: break
    g = cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY)[20:400, 120:640].astype(np.float32)
    if win is None: win = cv2.createHanningWindow(g.shape[::-1], cv2.CV_32F)
    if prev is not None:
        (dx, dy), r = cv2.phaseCorrelate(prev, g, win)
        d.append((dx, dy) if (r > 0.2 and abs(dx) < 12 and abs(dy) < 12) else (0.0, 0.0))
    prev = g
d = np.array(d); n = len(d); t = np.arange(n) / fps
jit = np.zeros((n, 2))
bounds = [0, int(round(12.25 * fps)), int(round(54.6 * fps)), int(round(58.1 * fps)), n]
sig = 0.45 * fps
k = np.arange(-int(4 * sig), int(4 * sig) + 1); ker = np.exp(-k ** 2 / (2 * sig ** 2)); ker /= ker.sum()
for a, b in zip(bounds[:-1], bounds[1:]):
    if a == int(round(54.6 * fps)): continue  # zoom: no correction
    seg = d[a:b].copy(); seg[0] = 0
    path = np.cumsum(seg, axis=0)
    pad = np.pad(path, ((len(k) // 2, len(k) // 2), (0, 0)), mode="edge")
    low = np.stack([np.convolve(pad[:, i], ker, mode="valid") for i in range(2)], 1)
    j = path - low
    # fade the correction in/out over 4 frames at segment edges so nothing jumps
    ramp = np.minimum(1, np.minimum(np.arange(len(j)), np.arange(len(j))[::-1]) / 4)[:, None]
    jit[a:b] = j * ramp
print(f"frames {n}, jitter |x| mean {np.abs(jit[:,0]).mean():.2f} max {np.abs(jit[:,0]).max():.2f}, |y| mean {np.abs(jit[:,1]).mean():.2f} max {np.abs(jit[:,1]).max():.2f} (source px)")
json.dump({"fps": fps, "x": [round(v, 2) for v in jit[:, 0]], "y": [round(v, 2) for v in jit[:, 1]]}, open("src/amish/stab.json", "w"))
