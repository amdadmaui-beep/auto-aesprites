# Reframes a 16:9 clip to 9:16 (1080x1920) like a calm camera operator: in each shot the crop
# holds still while the face is near the middle and glides (eased, speed-limited) only when the
# face drifts toward an edge, so the face is never cut off and the frame never jitters.
# Shots without face data (wide shots, crowd cut-aways) keep one fixed crop.
# Usage: python -I smooth_crop.py <in.mp4> <out.mp4> <faces.json> T0-T1=LEFT [...]
#   faces.json: {"a-b": [[t, x0, x1], ...]} face boxes per shot (source px), e.g. from a Haar pass.
#   T0-T1=LEFT: every shot of the clip in order; LEFT is the fixed crop left edge for shots that
#   have no face data, and the starting guess for those that do.
# Needs opencv-python-headless and numpy (run under `uv run --with ...`).
import json, subprocess, sys
import cv2
import numpy as np

src, out, faces_path, *shot_args = sys.argv[1:]
faces = json.load(open(faces_path))
cap = cv2.VideoCapture(src)
FPS = cap.get(cv2.CAP_PROP_FPS)
W, H = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
N = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
CW = int(round(H * 9 / 16)) // 2 * 2
DEAD = 0.18 * CW      # face centre may wander this far from the crop centre before the camera moves
MARGIN = 0.06 * CW    # the face box keeps at least this much room inside the crop
VMAX = 5.0            # px per source frame, top glide speed
EASE = 0.12           # how fast the camera reaches its glide speed (velocity smoothing)

shots = []
for s in shot_args:
    span, left = s.split("=")
    a, b = (float(x) for x in span.split("-"))
    shots.append((a, b, int(left)))


def face_track(key, a, b):
    pts = sorted(faces.get(key, []))
    if len(pts) < 3:
        return None
    t = np.array([p[0] for p in pts]); x0 = np.array([p[1] for p in pts], float); x1 = np.array([p[2] for p in pts], float)
    # median filter (5) to drop single false detections
    med = lambda v: np.array([np.median(v[max(0, i - 2):i + 3]) for i in range(len(v))])
    x0, x1 = med(x0), med(x1)
    fr = np.arange(int(round(a * FPS)), int(round(b * FPS)))
    ts = fr / FPS
    return np.interp(ts, t, x0), np.interp(ts, t, x1)


lefts = np.zeros(N)
for a, b, guess in shots:
    f0, f1 = int(round(a * FPS)), min(N, int(round(b * FPS)))
    tr = face_track(f"{a:g}-{b:g}", a, b) if any(k == f"{a:g}-{b:g}" for k in faces) else None
    if tr is None:
        lefts[f0:f1] = max(0, min(W - CW, guess)); continue
    x0, x1 = tr
    centre = (x0 + x1) / 2
    c = float(np.median(centre[: max(1, int(FPS))]))  # start where the face is in the first second
    v = 0.0
    for i in range(f1 - f0):
        err = centre[i] - c
        want = 0.0 if abs(err) <= DEAD else np.sign(err) * min(VMAX, (abs(err) - DEAD) * 0.08)
        v += (want - v) * EASE
        c += v
        # hard guarantee: the face box stays inside the crop
        lo, hi = x1[i] + MARGIN - CW / 2, x0[i] - MARGIN + CW / 2
        if lo <= hi:
            c = min(max(c, lo), hi)
        lefts[f0 + i] = c - CW / 2
    lefts[f0:f1] = np.clip(lefts[f0:f1], 0, W - CW)

proc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "1080x1920", "-r", f"{FPS}",
                         "-i", "-", "-i", src, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "16",
                         "-pix_fmt", "yuv420p", "-c:a", "copy", "-shortest", out], stdin=subprocess.PIPE)
cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
for i in range(N):
    ok, fr = cap.read()
    if not ok:
        break
    l = int(round(lefts[i]))
    proc.stdin.write(cv2.resize(fr[:, l:l + CW], (1080, 1920), interpolation=cv2.INTER_LANCZOS4).tobytes())
proc.stdin.close(); proc.wait()
print(f"{len(shots)} shots -> {out}")
