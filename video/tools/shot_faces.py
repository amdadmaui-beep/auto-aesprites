# Finds camera cuts and the speaker's face in each shot, for steady 9:16 crops (tools/shot_crop.py).
# Built for multi-camera stand-up specials whose angles look alike (reframe_916.py's histogram cut
# test misses those cuts, and its face-chasing crop is shaky; see the steady-crop preference).
# Cuts: frame-difference spikes on small grey frames. Faces: Haar frontal + profile at full
# resolution every 4th frame (finds small faces in wide shots), largest face per frame.
# Each shot gets ONE crop: centred on the median face x, nudged so most face boxes fit inside.
# Usage: python -I shot_faces.py <in.mp4> [--min-shot 0.6] [--faces out.json]
#   --faces: face boxes per shot for tools/smooth_crop.py ({"T0-T1": [[t, x0, x1], ...]}).
#   prints a ready shot_crop.py argument list ("T0-T1=LEFT ...") and a per-shot report.
import json, sys
import cv2
import numpy as np

src = sys.argv[1]
MIN_SHOT = float(sys.argv[sys.argv.index("--min-shot") + 1]) if "--min-shot" in sys.argv else 0.6
cap = cv2.VideoCapture(src)
FPS = cap.get(cv2.CAP_PROP_FPS)
W, H = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
CW = int(round(H * 9 / 16)) // 2 * 2
front = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
prof = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_profileface.xml")

diffs, faces, prev, i = [], {}, None, 0
while True:
    ok, fr = cap.read()
    if not ok:
        break
    g = cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY)
    small = cv2.resize(g, (96, 54), interpolation=cv2.INTER_AREA).astype(np.float32)
    diffs.append(0.0 if prev is None else float(np.mean(np.abs(small - prev))))
    prev = small
    if i % 4 == 0:
        det = list(front.detectMultiScale(g, 1.1, 6, minSize=(28, 28)))
        det += list(prof.detectMultiScale(g, 1.1, 6, minSize=(28, 28)))
        fl = cv2.flip(g, 1)
        det += [(W - x - w, y, w, h) for x, y, w, h in prof.detectMultiScale(fl, 1.1, 6, minSize=(28, 28))]
        # ignore detections in the bottom third (audience heads)
        det = [d for d in det if d[1] + d[3] / 2 < H * 0.66]
        if det:
            x, y, w, h = max(det, key=lambda r: r[2] * r[3])
            faces[i] = (x, x + w, w)
    i += 1
N = len(diffs)
d = np.array(diffs)
# a cut: a spike well above the local level
cuts = [0]
for k in range(1, N):
    local = np.median(d[max(0, k - 8):k + 8]) + 1e-3
    if d[k] > 12 and d[k] > 3.5 * local and (k - cuts[-1]) / FPS >= MIN_SHOT:
        cuts.append(k)
cuts.append(N)

args, report = [], []
for a, b in zip(cuts, cuts[1:]):
    fs = [faces[k] for k in range(a, b) if k in faces]
    t0, t1 = a / FPS, b / FPS
    if len(fs) >= max(2, 0.2 * (b - a) / 4):
        cx = float(np.median([(f[0] + f[1]) / 2 for f in fs]))
        fw = float(np.median([f[2] for f in fs]))
        left = cx - CW / 2
        # keep most face boxes inside: shift toward the 10th/90th percentile edges if needed
        lo = float(np.percentile([f[0] for f in fs], 10)) - 0.08 * CW
        hi = float(np.percentile([f[1] for f in fs], 90)) + 0.08 * CW
        if hi - lo <= CW:
            left = min(max(left, hi - CW), lo)
        kind = f"face w{fw:.0f} n{len(fs)}"
    else:
        left, kind = None, f"no face n{len(fs)}"
    report.append([t0, t1, left, kind])
# shots without a face: borrow the nearest shot's crop with a similar look (wide shots: whole-clip median)
known = [r for r in report if r[2] is not None]
for r in report:
    if r[2] is None:
        r[2] = float(np.median([k[2] for k in known])) if known else (W - CW) / 2
for t0, t1, left, kind in report:
    left = int(max(0, min(W - CW, left)))
    print(f"  {t0:7.2f}-{t1:7.2f}  left {left:5d}  {kind}", file=sys.stderr)
    args.append(f"{t0:.3f}-{t1:.3f}={left}")
print(" ".join(args))
if "--faces" in sys.argv:
    out = {}
    for t0, t1, _, _ in report:
        a, b = float(f"{t0:.3f}"), float(f"{t1:.3f}")
        out[f"{a:g}-{b:g}"] = [[round(k / FPS, 3), int(faces[k][0]), int(faces[k][1])] for k in sorted(faces) if t0 <= k / FPS < t1]
    json.dump(out, open(sys.argv[sys.argv.index("--faces") + 1], "w"))
