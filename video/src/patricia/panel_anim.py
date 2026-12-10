# Frame-by-frame map from the letterboxed panel to each catcall frame while the coach's view zooms (raw 41.75-42.40).
# For each composition frame in that window: x_frame = s * x_lb + tx (same for y). Registered with ORB on the stage
# background against raw 42.40 (fully zoomed), then chained with panel_map.json (letterboxed -> fully zoomed).
# Usage: uv run --with "opencv-python-headless<5" --with numpy python panel_anim.py
import json, subprocess
import cv2
import numpy as np

FPS = 30000 / 1001
RAW = "public/patricia/analysis15/catcall_raw.mp4"
pm = json.load(open("src/patricia/panel_map.json"))


def grab(t):
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.4f}", "-i", RAW, "-frames:v", "1", "-vf", "crop=980:1080:0:0", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
    return np.frombuffer(r, np.uint8).reshape(1080, 980)


orb = cv2.ORB_create(4000)
mk = np.full((1080, 980), 255, np.uint8); mk[:, 420:900] = 0; mk[950:] = 0
ref = grab(42.40)
kb, db = orb.detectAndCompute(ref, mk)
out = {}
# composition frames whose source is B (clip 11.92-17.32) and raw time >= 41.70
for fr in range(int(16.4 * FPS), int(17.4 * FPS) + 1):
    t = fr / FPS
    raw = t + 25.23
    if raw < 41.70 or raw > 42.55:
        continue
    a = grab(raw)
    ka, da = orb.detectAndCompute(a, mk)
    m = sorted(cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(da, db), key=lambda x: x.distance)[:300]
    M, inl = cv2.estimateAffinePartial2D(np.float32([ka[x.queryIdx].pt for x in m]), np.float32([kb[x.trainIdx].pt for x in m]), method=cv2.RANSAC, ransacReprojThreshold=3)
    st = float(np.hypot(M[0, 0], M[1, 0])); tx, ty = float(M[0, 2]), float(M[1, 2])  # frame -> final zoomed
    # letterbox -> final zoomed (pm), then final zoomed -> this frame (inverse of M)
    s = pm["s"] / st
    out[fr] = [round(s, 5), round((pm["tx"] - tx) / st, 2), round((pm["ty"] - ty) / st, 2)]
    print(f"{t:.3f} raw {raw:.3f} s {s:.4f} tx {out[fr][1]:7.1f} ty {out[fr][2]:7.1f} inl {int(inl.sum())}")
json.dump(out, open("src/patricia/panel_anim.json", "w"))
