# Person cutout for reel effects that put graphics BEHIND the speaker (see .claude/skills/reel-effects).
# Runs MediaPipe's selfie multiclass segmenter on every frame, smooths the matte over time, and writes
# the speaker on a transparent background as VP9 WebM with alpha (Remotion: <OffthreadVideo transparent>).
# Usage: python -I person_matte.py <in.mp4> <model.tflite> <out.webm> [--frames N]
import subprocess, sys
import cv2, numpy as np
import mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision

src, model, out = sys.argv[1:4]
limit = int(sys.argv[sys.argv.index("--frames") + 1]) if "--frames" in sys.argv else None
cap = cv2.VideoCapture(src)
fps = cap.get(cv2.CAP_PROP_FPS); W = int(cap.get(3)); H = int(cap.get(4))
seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
    base_options=mpt.BaseOptions(model_asset_path=model), running_mode=vision.RunningMode.VIDEO,
    output_confidence_masks=True))
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(fps),
                        "-i", "-", "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "6M", "-deadline", "realtime",
                        "-cpu-used", "8", "-row-mt", "1", "-auto-alt-ref", "0", out], stdin=subprocess.PIPE)
prev, i = None, 0
while True:
    ok, frame = cap.read()
    if not ok or (limit and i >= limit):
        break
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    res = seg.segment_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb), int(i * 1000 / fps))
    a = 1.0 - res.confidence_masks[0].numpy_view().astype(np.float32)  # 0 = background class
    a = cv2.resize(a, (W, H), interpolation=cv2.INTER_LINEAR)
    prev = a if prev is None else 0.55 * a + 0.45 * prev  # temporal smoothing against flicker
    m = np.clip((prev - 0.35) / 0.3, 0, 1)                # firm edge
    m = cv2.GaussianBlur(m, (0, 0), 1.6)                   # soft 1-2 px feather
    bgra = cv2.cvtColor(frame, cv2.COLOR_BGR2BGRA); bgra[:, :, 3] = (m * 255).astype(np.uint8)
    enc.stdin.write(bgra.tobytes()); i += 1
    if i % 300 == 0:
        print(f"{i} frames", flush=True)
enc.stdin.close(); enc.wait(); print(f"done: {i} frames -> {out}")
