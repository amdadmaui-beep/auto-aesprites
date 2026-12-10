# Face centre (source px) every 0.2 s in the left panel (x 0-980) of the set-2 footage. Haar frontal + profile,
# top 2/3 of the frame only (audience heads are at the bottom); keeps the detection closest to the last one.
# Usage: uv run --with opencv-python-headless --with numpy python -I track_face.py <src.mp4> <out.json>
import json, subprocess, sys
import cv2
import numpy as np

src, out = sys.argv[1:3]
w, h = 980, 1080
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", "fps=5,crop=980:1080:0:0", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, h, w)
front = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
prof = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_profileface.xml")
xs, last = [], None
for fr in F:
    g = cv2.equalizeHist(fr[60:700])
    kw = dict(scaleFactor=1.08, minNeighbors=4, minSize=(24, 24), maxSize=(130, 130))
    d = list(front.detectMultiScale(g, **kw)) + list(prof.detectMultiScale(g, **kw))
    d += [(w - x - ww, y, ww, hh) for (x, y, ww, hh) in prof.detectMultiScale(cv2.flip(g, 1), **kw)]
    c = [float(x + ww / 2) for (x, y, ww, hh) in d]
    if c:
        v = min(c, key=lambda q: abs(q - last)) if last is not None else c[0]
        if last is None or abs(v - last) < 260:
            last = v
            xs.append(v)
            continue
    xs.append(None)
json.dump({"step": 0.2, "x": xs}, open(out, "w"))
print(sum(v is not None for v in xs), "of", len(xs))
for i in range(0, len(xs), 10):
    print(f"{i*0.2:5.1f} " + " ".join(f"{int(v):5d}" if v is not None else "    -" for v in xs[i:i + 10]))
