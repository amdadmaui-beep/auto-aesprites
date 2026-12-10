# Reframes a 16:9 clip to 9:16 (1080x1920) from hand-set crop keyframes, for clips where
# reframe_916.py's face detector misses (close-ups, profiles, soft focus).
# keys.json: [{"t0": 0, "t1": 2.04, "keys": [[t, x], ...]}, ...]  one entry per shot,
# x = crop centre in source pixels. One key = a locked crop; between keys the crop eases
# (smoothstep), so a pan is slow and smooth, and it never moves across a shot cut.
# Optional per shot: "zoom" (e.g. 2 = crop half the height, for wide shots) and "cy" (crop
# centre y in source pixels, default the frame centre).
# Usage: python -I reframe_keys.py <in.mp4> <out.mp4> <keys.json> [--end SECONDS]
#   uv run --with "opencv-python-headless==4.10.0.84" --with "numpy<2.1" python -I reframe_keys.py ...
import json, subprocess, sys
import cv2, numpy as np

src, dst, keys_path = sys.argv[1:4]
end = float(sys.argv[sys.argv.index("--end") + 1]) if "--end" in sys.argv else None
shots = json.load(open(keys_path))

cap = cv2.VideoCapture(src)
W, H = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
FPS = cap.get(cv2.CAP_PROP_FPS)
CW = int(round(H * 9 / 16)) // 2 * 2


def centre(t):
    shot = next((s for s in shots if s["t0"] <= t < s["t1"]), shots[-1])
    k = shot["keys"]
    if t <= k[0][0]:
        return k[0][1]
    for (ta, xa), (tb, xb) in zip(k, k[1:]):
        if t <= tb:
            u = (t - ta) / (tb - ta)
            return xa + (xb - xa) * u * u * (3 - 2 * u)
    return k[-1][1]


enc = subprocess.Popen(
    ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "1080x1920",
     "-r", str(FPS), "-i", "-", "-i", src, "-map", "0:v", "-map", "1:a", "-c:v", "libx264",
     "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k",
     "-movflags", "+faststart", "-shortest", dst],
    stdin=subprocess.PIPE)
j = 0
while True:
    ok, fr = cap.read()
    t = j / FPS
    if not ok or (end is not None and t >= end):
        break
    shot = next((s for s in shots if s["t0"] <= t < s["t1"]), shots[-1])
    z = shot.get("zoom", 1.0)
    ch = int(round(H / z)) // 2 * 2
    cw = int(round(ch * 9 / 16)) // 2 * 2
    left = int(np.clip(round(centre(t) - cw / 2), 0, W - cw))
    top = int(np.clip(round(shot.get("cy", H / 2) - ch / 2), 0, H - ch))
    crop = fr[top:top + ch, left:left + cw]
    interp = cv2.INTER_AREA if cw >= 1080 else cv2.INTER_LANCZOS4
    enc.stdin.write(cv2.resize(crop, (1080, 1920), interpolation=interp).tobytes())
    j += 1
enc.stdin.close()
enc.wait()
print(f"frames={j} crop={CW}x{H} -> {dst}")
