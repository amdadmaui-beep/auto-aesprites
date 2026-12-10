# Subject masks as a PNG sequence (white + alpha), for text-behind-subject in Remotion.
# Unlike person_matte.py (alpha WebM), the picture itself is NOT stored: Remotion draws the subject from the
# same video through CSS mask-image, so the cut-out can never drift out of sync with the shot.
# Runs MediaPipe's selfie multiclass segmenter (people incl. hair, skin, clothes), smooths it over time.
# Usage: python -I mask_frames.py <in.mp4> <model.tflite> <out_dir> [--scale 0.5]
import os, sys
import cv2, numpy as np
import mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision

src, model, out = sys.argv[1:4]
scale = float(sys.argv[sys.argv.index("--scale") + 1]) if "--scale" in sys.argv else 0.5
os.makedirs(out, exist_ok=True)
cap = cv2.VideoCapture(src)
fps = cap.get(cv2.CAP_PROP_FPS); W = int(cap.get(3)); H = int(cap.get(4))
w, h = int(W * scale), int(H * scale)
seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
    base_options=mpt.BaseOptions(model_asset_path=model), running_mode=vision.RunningMode.VIDEO,
    output_confidence_masks=True))
prev, i = None, 0
while True:
    ok, frame = cap.read()
    if not ok:
        break
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    res = seg.segment_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb), int(i * 1000 / fps))
    a = 1.0 - res.confidence_masks[0].numpy_view().astype(np.float32)  # 0 = background
    a = cv2.resize(a, (w, h), interpolation=cv2.INTER_LINEAR)
    prev = a if prev is None else 0.6 * a + 0.4 * prev
    m = np.clip((prev - 0.5) / 0.2, 0, 1)           # firm edge, no half-transparent ghosts
    m = cv2.GaussianBlur(m, (0, 0), 1.2)
    rgba = np.zeros((h, w, 4), np.uint8); rgba[..., :3] = 255; rgba[..., 3] = (m * 255).astype(np.uint8)
    cv2.imwrite(os.path.join(out, f"{i:04d}.png"), rgba)
    i += 1
print(f"done: {i} masks at {fps:.3f} fps -> {out}")
