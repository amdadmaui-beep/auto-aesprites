# Reframes a 16:9 clip to 9:16 (1080x1920) by following the speaker's face.
# Splits the clip into shots, tracks the face in each shot, smooths the path,
# and crops the full frame height around it. Audio is copied through.
# Usage: python -I reframe_916.py <in.mp4> <out.mp4> [--debug path.json]
# Needs opencv-python-headless 4.x (OpenCV 5 dropped the Haar cascades), e.g.
#   uv run --with "opencv-python-headless==4.10.0.84" --with "numpy<2.1" python -I reframe_916.py ...
import json, subprocess, sys
import cv2, numpy as np

src, dst = sys.argv[1], sys.argv[2]
debug = sys.argv[sys.argv.index("--debug") + 1] if "--debug" in sys.argv else None

cap = cv2.VideoCapture(src)
W, H = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
FPS = cap.get(cv2.CAP_PROP_FPS)
CW = int(round(H * 9 / 16)) // 2 * 2  # crop width at full height
SCALE = 640 / W  # analysis size

face = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
prof = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_profileface.xml")

# Pass 1: cut score and face x per frame, on small frames.
xs, dist, prev, prevg = [], [], None, None
i = 0
while True:
    ok, fr = cap.read()
    if not ok:
        break
    small = cv2.resize(fr, None, fx=SCALE, fy=SCALE)
    hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)
    hist = cv2.calcHist([hsv], [0, 1], None, [32, 32], [0, 180, 0, 256])
    cv2.normalize(hist, hist)
    gray = cv2.cvtColor(cv2.resize(small, (64, 36)), cv2.COLOR_BGR2GRAY).astype(np.float32)
    # Same-stage camera changes barely move the colour histogram, so add pixel difference.
    dist.append(0.0 if prev is None else cv2.compareHist(prev, hist, cv2.HISTCMP_BHATTACHARYYA) + np.mean(np.abs(gray - prevg)) / 40)
    prev, prevg = hist, gray
    g = cv2.equalizeHist(cv2.cvtColor(small, cv2.COLOR_BGR2GRAY))
    found = list(face.detectMultiScale(g, 1.1, 5, minSize=(14, 14)))
    if not found:
        found = list(prof.detectMultiScale(g, 1.1, 5, minSize=(14, 14)))
        found += [(g.shape[1] - x - w, y, w, h) for x, y, w, h in prof.detectMultiScale(cv2.flip(g, 1), 1.1, 5, minSize=(14, 14))]
    xs.append([(x + w / 2) / SCALE for x, y, w, h in found])  # all candidates; picked per shot below
    i += 1
N = i
# A cut is a clear spike over the local level of change.
dist = np.array(dist)
base = np.array([np.median(dist[max(0, j - 12):j + 13]) for j in range(N)])
cuts = [0] + [j for j in range(1, N) if dist[j] > max(0.25, 5 * base[j]) and dist[j] == dist[max(0, j - 3):j + 4].max()]
cuts.append(N)

# Pass 2: per shot, drop stray detections against a rolling median, fill gaps, smooth over
# about half a second, then make sure the face itself never leaves the middle 60 % of the crop.
def rolling(a, k, fn):
    return np.array([fn(a[max(0, j - k):j + k + 1]) for j in range(len(a))])

centers = np.zeros(N)
picked = []
for a, b in zip(cuts[:-1], cuts[1:]):
    # The speaker is the face position that recurs most in the shot (false hits on the jacket
    # or crowd are sporadic). Then follow the candidate nearest the running estimate.
    allc = [x for fr in xs[a:b] for x in fr]
    if allc:
        bins = np.histogram(allc, bins=np.arange(0, W + 120, 120))
        est = bins[1][np.argmax(bins[0])] + 60
    raw = []
    for fr in xs[a:b]:
        near = [x for x in fr if abs(x - est) < W * 0.08] if allc else []
        if near:
            est = min(near, key=lambda x: abs(x - est))
            raw.append(est)
        else:
            raw.append(np.nan)
    picked += raw
    raw = np.array(raw, float)
    ok = ~np.isnan(raw)
    if ok.sum() == 0:
        centers[a:b] = W / 2
        continue
    seg = np.interp(np.arange(len(raw)), np.flatnonzero(ok), raw[ok])
    med = rolling(seg, int(FPS * 0.5), np.median)
    good = ok & (np.abs(seg - med) < W * 0.06)
    if good.sum():
        seg = np.interp(np.arange(len(raw)), np.flatnonzero(good), seg[good])
    k = max(1, int(FPS * 0.25))
    smooth = rolling(seg, k, np.mean)
    margin = CW * 0.3
    smooth = np.clip(smooth, seg - margin, seg + margin)
    centers[a:b] = rolling(smooth, 2, np.mean)
lefts = np.clip(np.round(centers - CW / 2), 0, W - CW).astype(int)

if debug:
    json.dump({"fps": FPS, "cuts": cuts, "xs": [None if np.isnan(x) else round(x) for x in picked], "lefts": lefts.tolist()}, open(debug, "w"))

# Pass 3: crop, scale to 1080x1920, encode with the original audio.
cap = cv2.VideoCapture(src)
enc = subprocess.Popen(
    ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "1080x1920",
     "-r", str(FPS), "-i", "-", "-i", src, "-map", "0:v", "-map", "1:a", "-c:v", "libx264",
     "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "copy",
     "-movflags", "+faststart", "-shortest", dst],
    stdin=subprocess.PIPE)
for j in range(N):
    ok, fr = cap.read()
    if not ok:
        break
    crop = fr[:, lefts[j]:lefts[j] + CW]
    enc.stdin.write(cv2.resize(crop, (1080, 1920), interpolation=cv2.INTER_AREA).tobytes())
enc.stdin.close()
enc.wait()
print(f"frames={N} shots={len(cuts) - 1} crop={CW}x{H} -> {dst}")
