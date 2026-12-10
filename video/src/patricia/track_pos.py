# Where is Patricia (horizontal centre, source px) every 0.2 s in a clip source.
#   rust  : Laughter Party set (rust dress). Dress-coloured pixels in rows 800-1160 (below the red wall painting).
#   panel : set-2 footage (black dress, left panel of a 1920x1080 frame). OpenCV HOG person detector inside x 0-980,
#           keeping the detection closest to the last one.
# Usage: python -I track_pos.py <src.mp4> <rust|panel> <out.json>
import json, subprocess, sys
import numpy as np

src, mode, out = sys.argv[1:4]
STEP = 0.2
if mode == "rust":
    w, h, SW = 640, 360, 2560
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", f"fps={1/STEP},scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    F = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3).astype(int)
    xs = []
    for fr in F:
        r, g, b = fr[..., 0], fr[..., 1], fr[..., 2]
        m = (r > 90) & (r > g * 1.6) & (r > b * 1.8) & (g < 110)
        m[:200] = False; m[290:] = False
        ys, xx = np.nonzero(m)
        xs.append(float(np.median(xx)) * SW / w if len(xx) > 25 else None)
else:
    import cv2
    hog = cv2.HOGDescriptor(); hog.setSVMDetector(cv2.HOGDescriptor_getDefaultPeopleDetector())
    w, h = 490, 540  # half-size panel (980x1080)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", f"fps={1/STEP},crop=980:1080:0:0,scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True).stdout
    F = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)
    xs, last = [], None
    for fr in F:
        rects, wts = hog.detectMultiScale(fr, winStride=(4, 4), padding=(8, 8), scale=1.05)
        cands = [(x + rw / 2) * 2 for (x, y, rw, rh), wt in zip(rects, np.ravel(wts)) if rh > 150 and y + rh < h * 0.98 and wt > 0.3]
        if cands:
            c = min(cands, key=lambda v: abs(v - last)) if last is not None else max(cands)
            last = c
            xs.append(float(c))
        else:
            xs.append(None)
json.dump({"step": STEP, "x": xs}, open(out, "w"))
ok = sum(v is not None for v in xs)
print(f"{len(xs)} samples, {ok} found")
for i in range(0, len(xs), 10):
    print(f"{i*STEP:6.1f} " + " ".join(f"{int(v):5d}" if v is not None else "    -" for v in xs[i:i + 10]))
