# How the set-2 panel maps from its letterboxed layout (before the coach zooms the view at raw 41.75) to the zoomed
# layout: x_zoom = s * x_lb + tx, y_zoom = s * y_lb + ty. Estimated with ORB features on the stage background
# (the brick wall, pillar and painting do not move) between raw 41.68 (letterboxed) and 42.40 (zoomed).
# Usage: uv run --with "opencv-python-headless<5" --with numpy python track... panel_map.py <catcall_raw.mp4>
import json, subprocess, sys
import cv2
import numpy as np


def grab(src, t):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t), "-i", src, "-frames:v", "1", "-vf", "crop=980:1080:0:0", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(1080, 980)


src = sys.argv[1]
a, b = grab(src, 41.68), grab(src, 42.40)
orb = cv2.ORB_create(4000)
mask = np.full(a.shape, 255, np.uint8); mask[:, 380:820] = 0; mask[900:] = 0  # skip her and the audience heads
ka, da = orb.detectAndCompute(a, mask)
mb = np.full(b.shape, 255, np.uint8); mb[:, 420:900] = 0; mb[950:] = 0
kb, db = orb.detectAndCompute(b, mb)
m = sorted(cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(da, db), key=lambda x: x.distance)[:400]
pa = np.float32([ka[x.queryIdx].pt for x in m]); pb = np.float32([kb[x.trainIdx].pt for x in m])
M, inl = cv2.estimateAffinePartial2D(pa, pb, method=cv2.RANSAC, ransacReprojThreshold=3)
s = float(np.hypot(M[0, 0], M[1, 0])); tx, ty = float(M[0, 2]), float(M[1, 2])
print(f"scale {s:.4f} tx {tx:.1f} ty {ty:.1f} rot {np.degrees(np.arctan2(M[1,0], M[0,0])):.2f} inliers {int(inl.sum())}/{len(m)}")
json.dump({"s": s, "tx": tx, "ty": ty}, open("src/patricia/panel_map.json", "w"))
